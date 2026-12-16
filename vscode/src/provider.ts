import * as vscode from 'vscode';
import { agentKeyValidationMessage, isWellFormedAgentKey, normalizeAgentKey } from './agentKey';
import { PERSONAL_AGENTS_PAGE, SECRET_NAME, SERVER_LABEL, SERVER_URL } from './constants';

/**
 * Offers the Jobchain MCP server to VS Code.
 *
 * Contract:
 * - `provideMcpServerDefinitions` never asks the user anything. It offers the server only while a
 *   well-formed key is stored (otherwise `[]`: a server that could only get a 401 is not listed),
 *   and never includes the key. VS Code persists these definitions in plain text in the workspace
 *   state (`mcp.extCachedServers` in state.vscdb), so a header set here would end up on disk.
 * - `resolveMcpServerDefinition` runs when VS Code's own MCP client starts the server (the Local
 *   harness). It reads the key from SecretStorage (asking only as a fallback, if it was removed in
 *   the meantime) and returns a new definition with `Authorization: Bearer <key>`. Without a key
 *   it returns `undefined` and VS Code does not connect.
 * - The Copilot harness does not call the resolver and does not receive SecretStorage values, so
 *   there the server starts without the key (401). This is documented in the README; the way out is
 *   OAuth on the Jobchain MCP server, not putting the key in `provideMcpServerDefinitions`.
 * - The URL is always `SERVER_URL`, whatever definition VS Code hands back.
 * - The key only ever goes to SecretStorage and to the Authorization header of a resolved
 *   definition. It is never logged, shown, written to settings or returned by `provide`.
 * - Setting or removing the key fires `onDidChangeMcpServerDefinitions` and bumps `version`.
 */
export class JobchainMcpProvider
  implements vscode.McpServerDefinitionProvider<vscode.McpHttpServerDefinition>, vscode.Disposable
{
  private readonly changed = new vscode.EventEmitter<void>();
  readonly onDidChangeMcpServerDefinitions: vscode.Event<void> = this.changed.event;

  /**
   * Bumped every time the key changes. VS Code treats a new `version` as "the tools may have
   * changed", which is true: another key can be another agent with other permissions.
   */
  private keyGeneration = 0;

  /** One input box at a time, even if VS Code resolves the server twice in a row. */
  private pendingPrompt: Promise<string | undefined> | undefined;

  constructor(private readonly secrets: vscode.SecretStorage) {}

  async provideMcpServerDefinitions(): Promise<vscode.McpHttpServerDefinition[]> {
    // Never the key here: VS Code writes what this returns to its state database.
    return (await this.storedKey()) === undefined ? [] : [this.definition({})];
  }

  async resolveMcpServerDefinition(
    _server: vscode.McpHttpServerDefinition,
    token: vscode.CancellationToken,
  ): Promise<vscode.McpHttpServerDefinition | undefined> {
    const key = (await this.storedKey()) ?? (await this.promptOnce(token));
    if (key === undefined || token.isCancellationRequested) {
      return undefined;
    }
    // A new object with the fixed URL: nothing in the definition VS Code passed in is trusted.
    return this.definition({ Authorization: `Bearer ${key}` });
  }

  /** Command "Jobchain: Set agent key". Returns true if a key was saved. */
  async setKeyInteractively(): Promise<boolean> {
    const key = await this.askForKey();
    if (key === undefined) {
      return false;
    }
    if (!(await this.store(key))) {
      return false;
    }
    this.notifyChanged();
    void vscode.window.showInformationMessage(
      'Jobchain agent key saved in VS Code secret storage. If the Jobchain MCP server is running, restart it from "MCP: List Servers". If VS Code asks you to sign in to Jobchain, cancel: Jobchain has no sign-in.',
    );
    return true;
  }

  /** Command "Jobchain: Remove agent key". Returns true if a key was removed. */
  async removeKey(): Promise<boolean> {
    if ((await this.secrets.get(SECRET_NAME)) === undefined) {
      void vscode.window.showInformationMessage('No Jobchain agent key is stored in VS Code.');
      return false;
    }
    const choice = await vscode.window.showWarningMessage(
      'Remove the Jobchain agent key from VS Code?',
      {
        modal: true,
        detail: `The Jobchain MCP server disappears from VS Code until you set a key again. The key itself stays valid until it expires or the agent is stopped: a personal agent, at ${PERSONAL_AGENTS_PAGE}; a company agent, through the Jobchain API.`,
      },
      'Remove',
    );
    if (choice !== 'Remove') {
      return false;
    }
    await this.secrets.delete(SECRET_NAME);
    this.notifyChanged();
    void vscode.window.showInformationMessage(
      'Jobchain agent key removed. If the Jobchain MCP server is running, stop it from "MCP: List Servers".',
    );
    return true;
  }

  dispose(): void {
    this.changed.dispose();
  }

  private definition(headers: Record<string, string>): vscode.McpHttpServerDefinition {
    return new vscode.McpHttpServerDefinition(
      SERVER_LABEL,
      vscode.Uri.parse(SERVER_URL),
      headers,
      this.keyGeneration === 0 ? undefined : String(this.keyGeneration),
    );
  }

  private notifyChanged(): void {
    this.keyGeneration += 1;
    this.changed.fire();
  }

  /** The stored key, or undefined if there is none or it is not a well-formed key. */
  private async storedKey(): Promise<string | undefined> {
    const value = await this.secrets.get(SECRET_NAME);
    return isWellFormedAgentKey(value) ? value : undefined;
  }

  private promptOnce(token: vscode.CancellationToken): Promise<string | undefined> {
    if (!this.pendingPrompt) {
      this.pendingPrompt = this.promptAndStore(token).finally(() => {
        this.pendingPrompt = undefined;
      });
    }
    return this.pendingPrompt;
  }

  private async promptAndStore(token: vscode.CancellationToken): Promise<string | undefined> {
    const key = await this.askForKey(token);
    if (key === undefined) {
      return undefined;
    }
    // Even if saving fails (no OS keychain), the key is used for this start only.
    await this.store(key);
    return key;
  }

  private async askForKey(token?: vscode.CancellationToken): Promise<string | undefined> {
    const input = await vscode.window.showInputBox(
      {
        title: 'Jobchain agent key',
        prompt: `Paste the key Jobchain showed once when the agent was created. This version uses the test environment, so the key starts with jobs_test_. Create a personal agent at ${PERSONAL_AGENTS_PAGE}. The key is stored in VS Code secret storage.`,
        placeHolder: 'jobs_test_…',
        password: true,
        ignoreFocusOut: true,
        validateInput: agentKeyValidationMessage,
      },
      token,
    );
    if (input === undefined) {
      return undefined; // cancelled
    }
    const key = normalizeAgentKey(input);
    return isWellFormedAgentKey(key) ? key : undefined;
  }

  private async store(key: string): Promise<boolean> {
    try {
      await this.secrets.store(SECRET_NAME, key);
      return true;
    } catch {
      // The error is not shown: it could, in theory, echo what was being stored.
      void vscode.window.showErrorMessage(
        'Could not save the Jobchain agent key: VS Code secret storage is not available on this system.',
      );
      return false;
    }
  }
}
