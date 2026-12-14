import * as vscode from 'vscode';
import { isWellFormedAgentKey } from './agentKey';
import { COMMAND_REMOVE_KEY, COMMAND_SET_KEY, COMMAND_SHOW_MENU, HELP_URL, SECRET_NAME, WEB_URL } from './constants';

/**
 * The "Jobchain" item in the status bar, and the menu it opens.
 *
 * Contract:
 * - It shows only whether a well-formed agent key is stored. It does NOT claim the server is
 *   connected: VS Code exposes no connection state for MCP servers to extensions.
 * - It never reads the key into the UI: text and tooltip depend only on "stored / not stored".
 * - It follows SecretStorage changes, including those made from another VS Code window.
 * - Refreshes may overlap (several change events in a row); only the latest one is applied.
 */
export class JobchainStatusBar implements vscode.Disposable {
  private readonly item: vscode.StatusBarItem;
  private readonly subscriptions: vscode.Disposable[] = [];
  private refreshSeq = 0;

  constructor(private readonly secrets: vscode.SecretStorage) {
    this.item = vscode.window.createStatusBarItem('jobchain.status', vscode.StatusBarAlignment.Right, 100);
    this.item.name = 'Jobchain';
    this.item.command = COMMAND_SHOW_MENU;
    this.subscriptions.push(
      this.item,
      secrets.onDidChange((e) => {
        if (e.key === SECRET_NAME) void this.refresh();
      }),
    );
  }

  /** Reads SecretStorage and updates the item. Resolves to whether a key is stored. */
  async refresh(): Promise<boolean> {
    const seq = ++this.refreshSeq;
    let hasKey = false;
    try {
      hasKey = isWellFormedAgentKey(await this.secrets.get(SECRET_NAME));
    } catch {
      hasKey = false; // no OS keychain: behave as "no key"
    }
    if (seq !== this.refreshSeq) return hasKey; // a newer refresh wins
    this.render(hasKey);
    this.item.show();
    return hasKey;
  }

  /** Command "Jobchain: Show menu" (also what clicking the item does). */
  async showMenu(): Promise<void> {
    const hasKey = await this.refresh();
    type Entry = vscode.QuickPickItem & { run: () => unknown };
    const entries: Entry[] = [
      {
        label: hasKey ? '$(key) Replace agent key' : '$(key) Set agent key',
        description: hasKey ? undefined : 'needed to use Jobchain from your AI assistant',
        run: () => vscode.commands.executeCommand(COMMAND_SET_KEY),
      },
    ];
    if (hasKey) {
      entries.push({ label: '$(trash) Remove agent key', run: () => vscode.commands.executeCommand(COMMAND_REMOVE_KEY) });
    }
    entries.push(
      { label: '$(link-external) Open Jobchain', run: () => vscode.env.openExternal(vscode.Uri.parse(WEB_URL)) },
      { label: '$(question) Help', run: () => vscode.env.openExternal(vscode.Uri.parse(HELP_URL)) },
    );
    const choice = await vscode.window.showQuickPick(entries, { title: 'Jobchain', placeHolder: 'Choose an action' });
    await choice?.run();
  }

  dispose(): void {
    for (const s of this.subscriptions.splice(0)) s.dispose();
  }

  private render(hasKey: boolean): void {
    if (hasKey) {
      this.item.text = '$(briefcase) Jobchain';
      this.item.tooltip =
        'Jobchain: agent key set. Your AI assistant can use the Jobchain tools; changes stay drafts until a person approves them with their PIN in the Jobchain app.';
      this.item.accessibilityInformation = { label: 'Jobchain, agent key set. Open Jobchain menu.' };
    } else {
      this.item.text = '$(key) Jobchain: set key';
      this.item.tooltip = 'Jobchain: no agent key yet. Click to set the key an owner or admin created in the Jobchain app (Wallet → Robots).';
      this.item.accessibilityInformation = { label: 'Jobchain, no agent key. Open Jobchain menu to set it.' };
    }
  }
}
