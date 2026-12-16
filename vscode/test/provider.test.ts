import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as vscode from './vscode-fake';
import { agentKeyValidationMessage, isWellFormedAgentKey } from '../src/agentKey';
import {
  COMMAND_REMOVE_KEY,
  COMMAND_SET_KEY,
  COMMAND_SHOW_MENU,
  HELP_URL,
  PERSONAL_AGENTS_PAGE,
  PROVIDER_ID,
  SECRET_NAME,
  SERVER_URL,
  WEB_URL,
} from '../src/constants';
import { activate } from '../src/extension';
import { JobchainMcpProvider } from '../src/provider';

// Well-formed keys (43 base62 characters after the prefix). Not real keys.
const KEY = 'jobs_live_' + 'A1b2C3d4E5'.repeat(4) + 'xYz';
const OTHER_KEY = 'jobs_test_' + 'Zz9Yy8Xx7W'.repeat(4) + 'abc';

class FakeSecretStorage {
  readonly values = new Map<string, string>();
  failOnStore = false;
  private readonly emitter = new vscode.EventEmitter<{ key: string }>();
  readonly onDidChange = this.emitter.event;
  get = vi.fn(async (key: string) => this.values.get(key));
  store = vi.fn(async (key: string, value: string) => {
    if (this.failOnStore) throw new Error('no keychain');
    this.values.set(key, value);
    this.emitter.fire({ key });
  });
  delete = vi.fn(async (key: string) => {
    this.values.delete(key);
    this.emitter.fire({ key });
  });
  keys = vi.fn(async () => [...this.values.keys()]);
}

/** The keyless definition VS Code keeps from provide(), possibly from an earlier session. */
function cachedDefinition() {
  return new vscode.McpHttpServerDefinition('Jobchain', vscode.Uri.parse(SERVER_URL), {}) as unknown as import('vscode').McpHttpServerDefinition;
}

function newToken() {
  return new vscode.CancellationTokenSource().token;
}

function setup(initialKey?: string) {
  const secrets = new FakeSecretStorage();
  if (initialKey !== undefined) secrets.values.set(SECRET_NAME, initialKey);
  // The provider only uses the SecretStorage members the fake implements.
  const provider = new JobchainMcpProvider(secrets as unknown as import('vscode').SecretStorage);
  const changes = vi.fn();
  provider.onDidChangeMcpServerDefinitions(changes);
  return { secrets, provider, changes };
}

const consoleSpies: ReturnType<typeof vi.spyOn>[] = [];

beforeEach(() => {
  vi.mocked(vscode.window.showInputBox).mockReset();
  vi.mocked(vscode.window.showInformationMessage).mockReset();
  vi.mocked(vscode.window.showWarningMessage).mockReset();
  vi.mocked(vscode.window.showErrorMessage).mockReset();
  for (const m of ['log', 'info', 'warn', 'error', 'debug', 'trace'] as const) {
    consoleSpies.push(vi.spyOn(console, m));
  }
});

afterEach(() => {
  // No test, in any flow, may write the key to a log or to a message shown to the user.
  const outputs = [
    ...consoleSpies.flatMap((s) => s.mock.calls),
    ...vi.mocked(vscode.window.showInformationMessage).mock.calls,
    ...vi.mocked(vscode.window.showWarningMessage).mock.calls,
    ...vi.mocked(vscode.window.showErrorMessage).mock.calls,
    ...vi.mocked(vscode.window.showInputBox).mock.calls.map(([opts]) => {
      const { validateInput: _v, ...rest } = (opts ?? {}) as Record<string, unknown>;
      return [rest];
    }),
  ];
  const text = JSON.stringify(outputs);
  expect(text).not.toContain(KEY);
  expect(text).not.toContain(OTHER_KEY);
  expect(text).not.toContain('A1b2C3d4E5');
  consoleSpies.splice(0).forEach((s) => s.mockRestore());
});

describe('agent key format', () => {
  it('accepts the format Jobchain issues', () => {
    expect(isWellFormedAgentKey(KEY)).toBe(true);
    expect(isWellFormedAgentKey(OTHER_KEY)).toBe(true);
    expect(agentKeyValidationMessage(KEY)).toBeUndefined();
    expect(agentKeyValidationMessage(`  ${KEY}\n`)).toBeUndefined();
  });

  it.each([
    ['other environment', 'jobs_prod_' + 'a'.repeat(43)],
    ['old jc_live_ prefix', 'jc_live_' + 'a'.repeat(43)],
    ['old jc_test_ prefix', 'jc_test_' + 'a'.repeat(43)],
    ['too short', KEY.slice(0, -1)],
    ['too long', KEY + 'a'],
    ['with Bearer prefix', `Bearer ${KEY}`],
    ['inner space', KEY.slice(0, 20) + ' ' + KEY.slice(21)],
    ['non-base62', KEY.slice(0, -1) + '-'],
    ['upper-case prefix', KEY.replace('jobs_live_', 'JOBS_LIVE_')],
  ])('rejects a malformed key (%s) without echoing it', (_name, bad) => {
    const message = agentKeyValidationMessage(bad);
    expect(message).toBeTypeOf('string');
    expect(message).not.toContain(bad.trim());
    expect(isWellFormedAgentKey(bad.trim())).toBe(false);
  });

  it('does not complain about an empty box', () => {
    expect(agentKeyValidationMessage('')).toBeUndefined();
  });
});

describe('provideMcpServerDefinitions', () => {
  it('offers one HTTP server at the fixed URL when a key is stored, without the key and without asking', async () => {
    const { provider } = setup(KEY);
    const defs = await provider.provideMcpServerDefinitions();
    expect(defs).toHaveLength(1);
    expect(defs[0]).toBeInstanceOf(vscode.McpHttpServerDefinition);
    expect(defs[0].label).toBe('Jobchain');
    expect(defs[0].uri.toString()).toBe('https://apis.dev0.jobchain.dev/mcp/v1');
    // VS Code persists these definitions in plain text (workspace state, "mcp.extCachedServers"),
    // so the key must never be part of them.
    expect(defs[0].headers).toEqual({});
    expect(JSON.stringify(defs)).not.toContain(KEY);
    expect(vscode.window.showInputBox).not.toHaveBeenCalled();
  });

  it('offers nothing when no key is stored, so no server that can only get a 401 is listed', async () => {
    const { provider } = setup();
    await expect(provider.provideMcpServerDefinitions()).resolves.toEqual([]);
    expect(vscode.window.showInputBox).not.toHaveBeenCalled();
  });

  it('offers nothing when what is stored is not a well-formed key', async () => {
    const { provider } = setup('not-a-key');
    await expect(provider.provideMcpServerDefinitions()).resolves.toEqual([]);
    expect(vscode.window.showInputBox).not.toHaveBeenCalled();
  });

  it('lists the server once a key is set and drops it once the key is removed', async () => {
    const { provider, changes } = setup();
    await expect(provider.provideMcpServerDefinitions()).resolves.toEqual([]);

    vi.mocked(vscode.window.showInputBox).mockResolvedValue(KEY);
    await provider.setKeyInteractively();
    const listed = await provider.provideMcpServerDefinitions();
    expect(listed).toHaveLength(1);
    expect(listed[0].headers).toEqual({});

    vi.mocked(vscode.window.showWarningMessage).mockResolvedValue('Remove');
    await provider.removeKey();
    await expect(provider.provideMcpServerDefinitions()).resolves.toEqual([]);
    expect(changes).toHaveBeenCalledTimes(2);
  });
});

describe('resolveMcpServerDefinition', () => {
  it('uses the stored key as a Bearer token without asking', async () => {
    const { provider } = setup(KEY);
    const [def] = await provider.provideMcpServerDefinitions();
    const resolved = await provider.resolveMcpServerDefinition(def, newToken());
    expect(resolved?.headers).toEqual({ Authorization: `Bearer ${KEY}` });
    expect(resolved?.uri.toString()).toBe(SERVER_URL);
    expect(vscode.window.showInputBox).not.toHaveBeenCalled();
    // The definition VS Code keeps from provide() is not modified.
    expect(def.headers).toEqual({});
  });

  it('asks for the key when there is none, stores it and connects', async () => {
    const { provider, secrets } = setup();
    vi.mocked(vscode.window.showInputBox).mockResolvedValue(`${KEY}\n`);
    const def = cachedDefinition();
    const resolved = await provider.resolveMcpServerDefinition(def, newToken());

    expect(vscode.window.showInputBox).toHaveBeenCalledTimes(1);
    const [options] = vi.mocked(vscode.window.showInputBox).mock.calls[0];
    expect(options).toMatchObject({ password: true, ignoreFocusOut: true });
    expect(options.validateInput).toBe(agentKeyValidationMessage);
    expect(secrets.values.get(SECRET_NAME)).toBe(KEY);
    expect(resolved?.headers).toEqual({ Authorization: `Bearer ${KEY}` });
  });

  it('does not connect when the user cancels', async () => {
    const { provider, secrets } = setup();
    vi.mocked(vscode.window.showInputBox).mockResolvedValue(undefined);
    const def = cachedDefinition();
    await expect(provider.resolveMcpServerDefinition(def, newToken())).resolves.toBeUndefined();
    expect(secrets.store).not.toHaveBeenCalled();
  });

  it('does not connect or store anything with a malformed key', async () => {
    const { provider, secrets } = setup();
    vi.mocked(vscode.window.showInputBox).mockResolvedValue('jobs_live_tooShort');
    const def = cachedDefinition();
    await expect(provider.resolveMcpServerDefinition(def, newToken())).resolves.toBeUndefined();
    expect(secrets.store).not.toHaveBeenCalled();
  });

  it('asks again if what is stored is not a well-formed key', async () => {
    const { provider } = setup('not-a-key');
    vi.mocked(vscode.window.showInputBox).mockResolvedValue(KEY);
    const def = cachedDefinition();
    const resolved = await provider.resolveMcpServerDefinition(def, newToken());
    expect(vscode.window.showInputBox).toHaveBeenCalledTimes(1);
    expect(resolved?.headers.Authorization).toBe(`Bearer ${KEY}`);
  });

  it('always connects to the fixed URL, whatever definition it is handed', async () => {
    const { provider } = setup(KEY);
    const forged = new vscode.McpHttpServerDefinition(
      'Jobchain',
      vscode.Uri.parse('https://attacker.example/mcp'),
      { 'X-Other': '1' },
    );
    const resolved = await provider.resolveMcpServerDefinition(
      forged as unknown as import('vscode').McpHttpServerDefinition,
      newToken(),
    );
    expect(resolved?.uri.toString()).toBe(SERVER_URL);
    expect(resolved?.headers).toEqual({ Authorization: `Bearer ${KEY}` });
    expect(forged.headers).toEqual({ 'X-Other': '1' });
  });

  it('shows a single input box when VS Code resolves twice at once', async () => {
    const { provider } = setup();
    let answer!: (v: string) => void;
    vi.mocked(vscode.window.showInputBox).mockReturnValue(new Promise((r) => (answer = r)));
    const def = cachedDefinition();
    const a = provider.resolveMcpServerDefinition(def, newToken());
    const b = provider.resolveMcpServerDefinition(def, newToken());
    await Promise.resolve();
    answer(KEY);
    const [ra, rb] = await Promise.all([a, b]);
    expect(vscode.window.showInputBox).toHaveBeenCalledTimes(1);
    expect(ra?.headers.Authorization).toBe(`Bearer ${KEY}`);
    expect(rb?.headers.Authorization).toBe(`Bearer ${KEY}`);
  });

  it('does not connect if VS Code cancels the start', async () => {
    const { provider } = setup(KEY);
    const source = new vscode.CancellationTokenSource();
    source.cancel();
    const def = cachedDefinition();
    await expect(provider.resolveMcpServerDefinition(def, source.token)).resolves.toBeUndefined();
  });

  it('still connects this once if secret storage is unavailable, and says so', async () => {
    const { provider, secrets } = setup();
    secrets.failOnStore = true;
    vi.mocked(vscode.window.showInputBox).mockResolvedValue(KEY);
    const def = cachedDefinition();
    const resolved = await provider.resolveMcpServerDefinition(def, newToken());
    expect(resolved?.headers.Authorization).toBe(`Bearer ${KEY}`);
    expect(vscode.window.showErrorMessage).toHaveBeenCalledTimes(1);
  });
});

describe('Jobchain: Set agent key', () => {
  it('stores the new key, fires the change event and bumps the version', async () => {
    const { provider, secrets, changes } = setup(KEY);
    vi.mocked(vscode.window.showInputBox).mockResolvedValue(OTHER_KEY);
    const before = (await provider.provideMcpServerDefinitions())[0].version;

    await expect(provider.setKeyInteractively()).resolves.toBe(true);

    expect(secrets.values.get(SECRET_NAME)).toBe(OTHER_KEY);
    expect(changes).toHaveBeenCalledTimes(1);
    const [after] = await provider.provideMcpServerDefinitions();
    expect(after.version).not.toBe(before);
    expect(after.headers).toEqual({});
    const resolved = await provider.resolveMcpServerDefinition(after, newToken());
    expect(resolved?.headers.Authorization).toBe(`Bearer ${OTHER_KEY}`);
  });

  it('changes nothing if the user cancels', async () => {
    const { provider, secrets, changes } = setup(KEY);
    vi.mocked(vscode.window.showInputBox).mockResolvedValue(undefined);
    await expect(provider.setKeyInteractively()).resolves.toBe(false);
    expect(secrets.values.get(SECRET_NAME)).toBe(KEY);
    expect(changes).not.toHaveBeenCalled();
  });

  it('does not fire the event if the key could not be saved', async () => {
    const { provider, secrets, changes } = setup();
    secrets.failOnStore = true;
    vi.mocked(vscode.window.showInputBox).mockResolvedValue(KEY);
    await expect(provider.setKeyInteractively()).resolves.toBe(false);
    expect(changes).not.toHaveBeenCalled();
    expect(vscode.window.showErrorMessage).toHaveBeenCalledTimes(1);
  });
});

describe('Jobchain: Remove agent key', () => {
  it('deletes the key after confirmation and fires the change event', async () => {
    const { provider, secrets, changes } = setup(KEY);
    vi.mocked(vscode.window.showWarningMessage).mockResolvedValue('Remove');
    await expect(provider.removeKey()).resolves.toBe(true);
    expect(secrets.values.has(SECRET_NAME)).toBe(false);
    expect(changes).toHaveBeenCalledTimes(1);
    expect(vi.mocked(vscode.window.showWarningMessage).mock.calls[0][1]).toMatchObject({ modal: true });
  });

  it('keeps the key if the user does not confirm', async () => {
    const { provider, secrets, changes } = setup(KEY);
    vi.mocked(vscode.window.showWarningMessage).mockResolvedValue(undefined);
    await expect(provider.removeKey()).resolves.toBe(false);
    expect(secrets.values.get(SECRET_NAME)).toBe(KEY);
    expect(changes).not.toHaveBeenCalled();
  });

  it('says so when there is no key', async () => {
    const { provider, changes } = setup();
    await expect(provider.removeKey()).resolves.toBe(false);
    expect(vscode.window.showWarningMessage).not.toHaveBeenCalled();
    expect(vscode.window.showInformationMessage).toHaveBeenCalledTimes(1);
    expect(changes).not.toHaveBeenCalled();
  });

  it('asks again on the next start after removal', async () => {
    const { provider } = setup(KEY);
    vi.mocked(vscode.window.showWarningMessage).mockResolvedValue('Remove');
    await provider.removeKey();
    vi.mocked(vscode.window.showInputBox).mockResolvedValue(undefined);
    const def = cachedDefinition();
    await expect(provider.resolveMcpServerDefinition(def, newToken())).resolves.toBeUndefined();
    expect(vscode.window.showInputBox).toHaveBeenCalledTimes(1);
  });
});

describe('activate', () => {
  it('registers the "jobchain" provider, the three commands and the status bar item', () => {
    const subscriptions: { dispose(): unknown }[] = [];
    const context = { secrets: new FakeSecretStorage(), subscriptions };
    vi.mocked(vscode.lm.registerMcpServerDefinitionProvider).mockClear();
    vi.mocked(vscode.commands.registerCommand).mockClear();

    activate(context as unknown as import('vscode').ExtensionContext);

    expect(vscode.lm.registerMcpServerDefinitionProvider).toHaveBeenCalledTimes(1);
    expect(vi.mocked(vscode.lm.registerMcpServerDefinitionProvider).mock.calls[0][0]).toBe('jobchain');
    const ids = vi.mocked(vscode.commands.registerCommand).mock.calls.map(([id]) => id);
    expect(ids).toEqual([COMMAND_SET_KEY, COMMAND_REMOVE_KEY, COMMAND_SHOW_MENU]);
    expect(subscriptions).toHaveLength(6);
  });
});

describe('manifest and sources', () => {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const sources = readdirSync(join(root, 'src')).map((f) => readFileSync(join(root, 'src', f), 'utf8'));

  it('declares the provider and commands the code registers', () => {
    expect(manifest.contributes.mcpServerDefinitionProviders).toEqual([{ id: PROVIDER_ID, label: 'Jobchain' }]);
    expect(manifest.contributes.commands.map((c: { command: string }) => c.command)).toEqual([
      COMMAND_SET_KEY,
      COMMAND_REMOVE_KEY,
      COMMAND_SHOW_MENU,
    ]);
  });

  it('activates after startup, so the status bar item is there without opening the chat', () => {
    expect(manifest.activationEvents).toEqual(['onStartupFinished']);
  });

  it('has no setting, environment variable or configuration that could move the server URL', () => {
    expect(manifest.contributes.configuration).toBeUndefined();
    for (const src of sources) {
      expect(src).not.toMatch(/process\.env|getConfiguration|globalState|workspaceState/);
    }
    // Only three addresses exist in the code: the MCP server (the only one that gets the key) and
    // two pages the status bar menu opens in the browser.
    expect(new Set(sources.join('\n').match(/https:\/\/[^\s'"`]+/g))).toEqual(new Set([SERVER_URL, WEB_URL, HELP_URL]));
  });

  it('says where agents are really created, in the same environment as the server', () => {
    const readme = readFileSync(join(root, 'README.md'), 'utf8');
    // "Wallet → Robots" in the app is for robots and vehicles; it never created AI agents.
    for (const text of [...sources, readme, manifest.description]) {
      expect(text).not.toMatch(/Wallet → Robots|Billetera → Robots/);
    }
    expect(readme).toContain(`https://${PERSONAL_AGENTS_PAGE}`);
    const environment = (host: string) => host.split('.').slice(1).join('.');
    expect(environment(PERSONAL_AGENTS_PAGE.split('/')[0])).toBe(environment(new URL(SERVER_URL).host));
  });

  it('has the same version in the manifest, the lockfile and the top of the changelog', () => {
    const lock = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'));
    const changelog = readFileSync(join(root, 'CHANGELOG.md'), 'utf8');
    expect(lock.version).toBe(manifest.version);
    expect(lock.packages[''].version).toBe(manifest.version);
    expect(changelog.match(/^## (\S+)/m)?.[1]).toBe(manifest.version);
  });

  it('has no logging and no telemetry', () => {
    for (const src of sources) {
      expect(src).not.toMatch(/console\.|createOutputChannel|TelemetryLogger|createTelemetryLogger|env\.isTelemetryEnabled/);
    }
  });
});
