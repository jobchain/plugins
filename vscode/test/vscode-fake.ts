/**
 * The part of the `vscode` module the extension uses, faked for unit tests (aliased in
 * vitest.config.ts). Window functions are vi.fn() so each test decides what the "user" does.
 */
import { vi } from 'vitest';

type Listener<T> = (e: T) => unknown;

export interface Disposable {
  dispose(): void;
}

export class EventEmitter<T> {
  private listeners = new Set<Listener<T>>();
  readonly event = (listener: Listener<T>): Disposable => {
    this.listeners.add(listener);
    return { dispose: () => this.listeners.delete(listener) };
  };
  fire(e: T): void {
    for (const l of [...this.listeners]) l(e);
  }
  dispose(): void {
    this.listeners.clear();
  }
}

export class Uri {
  private constructor(private readonly value: string) {}
  static parse(value: string): Uri {
    return new Uri(value);
  }
  toString(): string {
    return this.value;
  }
}

export class McpHttpServerDefinition {
  constructor(
    readonly label: string,
    public uri: Uri,
    public headers: Record<string, string> = {},
    public version?: string,
  ) {}
}

export class CancellationTokenSource {
  private readonly emitter = new EventEmitter<void>();
  readonly token = {
    isCancellationRequested: false,
    onCancellationRequested: this.emitter.event,
  };
  cancel(): void {
    this.token.isCancellationRequested = true;
    this.emitter.fire();
  }
}

export enum StatusBarAlignment {
  Left = 1,
  Right = 2,
}

export class FakeStatusBarItem {
  text = '';
  tooltip: string | undefined;
  name: string | undefined;
  command: string | undefined;
  accessibilityInformation: { label: string } | undefined;
  visible = false;
  disposed = false;
  constructor(
    readonly id: string,
    readonly alignment: StatusBarAlignment,
    readonly priority: number,
  ) {}
  show(): void {
    this.visible = true;
  }
  hide(): void {
    this.visible = false;
  }
  dispose(): void {
    this.disposed = true;
  }
}

export const window = {
  createStatusBarItem: vi.fn(
    (id: string, alignment: StatusBarAlignment, priority: number) => new FakeStatusBarItem(id, alignment, priority),
  ),
  showQuickPick: vi.fn(),
  showInputBox: vi.fn(),
  showInformationMessage: vi.fn(),
  showWarningMessage: vi.fn(),
  showErrorMessage: vi.fn(),
};

export const lm = {
  registerMcpServerDefinitionProvider: vi.fn((_id: string, _provider: unknown): Disposable => ({
    dispose: () => undefined,
  })),
};

export const env = {
  openExternal: vi.fn(async (_uri: Uri) => true),
};

export const commands = {
  executeCommand: vi.fn(async (_id: string, ..._args: unknown[]) => undefined),
  registerCommand: vi.fn((_id: string, _cb: (...args: unknown[]) => unknown): Disposable => ({
    dispose: () => undefined,
  })),
};
