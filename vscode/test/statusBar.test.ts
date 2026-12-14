import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as vscode from './vscode-fake';
import { COMMAND_REMOVE_KEY, COMMAND_SET_KEY, COMMAND_SHOW_MENU, HELP_URL, SECRET_NAME, WEB_URL } from '../src/constants';
import { JobchainStatusBar } from '../src/statusBar';

// Well-formed key (43 base62 characters after the prefix). Not a real key.
const KEY = 'jobs_live_' + 'A1b2C3d4E5'.repeat(4) + 'xYz';

class FakeSecretStorage {
  readonly values = new Map<string, string>();
  failOnGet = false;
  private readonly emitter = new vscode.EventEmitter<{ key: string }>();
  readonly onDidChange = this.emitter.event;
  get = vi.fn(async (key: string) => {
    if (this.failOnGet) throw new Error('no keychain');
    return this.values.get(key);
  });
  /** As if another VS Code window (or the provider) changed the secret. */
  set(key: string, value: string | undefined): void {
    if (value === undefined) this.values.delete(key);
    else this.values.set(key, value);
    this.emitter.fire({ key });
  }
}

function setup(initial?: string) {
  const secrets = new FakeSecretStorage();
  if (initial !== undefined) secrets.values.set(SECRET_NAME, initial);
  const bar = new JobchainStatusBar(secrets as unknown as import('vscode').SecretStorage);
  const item = vi.mocked(vscode.window.createStatusBarItem).mock.results.at(-1)!.value as vscode.FakeStatusBarItem;
  return { secrets, bar, item };
}

/** Lets pending promise callbacks (SecretStorage reads triggered by events) run. */
const settle = () => new Promise((r) => setTimeout(r, 0));

type Entry = { label: string; run: () => unknown };
function lastMenu(): Entry[] {
  return vi.mocked(vscode.window.showQuickPick).mock.calls.at(-1)![0] as Entry[];
}

beforeEach(() => {
  vi.mocked(vscode.window.createStatusBarItem).mockClear();
  vi.mocked(vscode.window.showQuickPick).mockReset();
  vi.mocked(vscode.commands.executeCommand).mockClear();
  vi.mocked(vscode.env.openExternal).mockClear();
});

describe('status bar item', () => {
  it('is a right-aligned item named "Jobchain" that opens the menu', () => {
    const { item } = setup();
    expect(item.id).toBe('jobchain.status');
    expect(item.alignment).toBe(vscode.StatusBarAlignment.Right);
    expect(item.name).toBe('Jobchain');
    expect(item.command).toBe(COMMAND_SHOW_MENU);
  });

  it('without a key: asks to set one, and is shown', async () => {
    const { bar, item } = setup();
    expect(await bar.refresh()).toBe(false);
    expect(item.visible).toBe(true);
    expect(item.text).toBe('$(key) Jobchain: set key');
    expect(item.accessibilityInformation?.label).toMatch(/no agent key/);
  });

  it('with a key: says only that a key is set, never the key and never "connected"', async () => {
    const { bar, item } = setup(KEY);
    expect(await bar.refresh()).toBe(true);
    expect(item.text).toBe('$(briefcase) Jobchain');
    const shown = [item.text, item.tooltip, item.accessibilityInformation?.label].join(' ');
    expect(shown).toMatch(/key set/);
    expect(shown).not.toContain(KEY);
    expect(shown).not.toContain(KEY.slice(0, 12));
    expect(shown.toLowerCase()).not.toMatch(/connected|online/);
  });

  it('treats a malformed stored value as "no key"', async () => {
    const { bar, item } = setup('jobs_live_short');
    expect(await bar.refresh()).toBe(false);
    expect(item.text).toBe('$(key) Jobchain: set key');
  });

  it('treats an unavailable OS keychain as "no key" instead of failing', async () => {
    const { bar, secrets, item } = setup(KEY);
    secrets.failOnGet = true;
    expect(await bar.refresh()).toBe(false);
    expect(item.text).toBe('$(key) Jobchain: set key');
  });

  it('follows changes to the key, also from another window, and ignores other secrets', async () => {
    const { secrets, bar, item } = setup();
    await bar.refresh();
    secrets.set(SECRET_NAME, KEY);
    await settle();
    expect(item.text).toBe('$(briefcase) Jobchain');

    secrets.get.mockClear();
    secrets.set('someone.else', 'x');
    await settle();
    expect(secrets.get).not.toHaveBeenCalled();

    secrets.set(SECRET_NAME, undefined);
    await settle();
    expect(item.text).toBe('$(key) Jobchain: set key');
  });

  it('when refreshes overlap, the latest one wins', async () => {
    const { secrets, bar, item } = setup();
    let releaseFirst!: (v: string | undefined) => void;
    secrets.get.mockImplementationOnce(() => new Promise((r) => (releaseFirst = r))); // slow, stale read
    const first = bar.refresh();
    secrets.values.set(SECRET_NAME, KEY);
    await bar.refresh(); // newer read: key set
    releaseFirst(undefined); // the stale read finishes last with "no key"
    await first;
    expect(item.text).toBe('$(briefcase) Jobchain');
  });

  it('disposes the item and stops listening', async () => {
    const { secrets, bar, item } = setup();
    bar.dispose();
    expect(item.disposed).toBe(true);
    secrets.get.mockClear();
    secrets.set(SECRET_NAME, KEY);
    await settle();
    expect(secrets.get).not.toHaveBeenCalled();
  });
});

describe('menu', () => {
  it('without a key: Set, Open Jobchain, Help (no Remove)', async () => {
    const { bar } = setup();
    await bar.showMenu();
    expect(lastMenu().map((e) => e.label)).toEqual(['$(key) Set agent key', '$(link-external) Open Jobchain', '$(question) Help']);
  });

  it('with a key: Replace, Remove, Open Jobchain, Help', async () => {
    const { bar } = setup(KEY);
    await bar.showMenu();
    expect(lastMenu().map((e) => e.label)).toEqual([
      '$(key) Replace agent key',
      '$(trash) Remove agent key',
      '$(link-external) Open Jobchain',
      '$(question) Help',
    ]);
  });

  it('each entry runs its command or opens its page', async () => {
    const { bar } = setup(KEY);
    const pick = async (index: number) => {
      vi.mocked(vscode.window.showQuickPick).mockImplementationOnce(async (items: unknown) => (items as Entry[])[index]);
      await bar.showMenu();
    };
    await pick(0);
    await pick(1);
    expect(vi.mocked(vscode.commands.executeCommand).mock.calls.map(([id]) => id)).toEqual([COMMAND_SET_KEY, COMMAND_REMOVE_KEY]);
    await pick(2);
    await pick(3);
    expect(vi.mocked(vscode.env.openExternal).mock.calls.map(([uri]) => uri.toString())).toEqual([WEB_URL, HELP_URL]);
  });

  it('closing the menu does nothing', async () => {
    const { bar } = setup(KEY);
    vi.mocked(vscode.window.showQuickPick).mockResolvedValueOnce(undefined);
    await bar.showMenu();
    expect(vscode.commands.executeCommand).not.toHaveBeenCalled();
    expect(vscode.env.openExternal).not.toHaveBeenCalled();
  });
});
