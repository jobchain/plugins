import * as vscode from 'vscode';
import { COMMAND_REMOVE_KEY, COMMAND_SET_KEY, COMMAND_SHOW_MENU, PROVIDER_ID } from './constants';
import { JobchainMcpProvider } from './provider';
import { JobchainStatusBar } from './statusBar';

export function activate(context: vscode.ExtensionContext): void {
  const provider = new JobchainMcpProvider(context.secrets);
  const statusBar = new JobchainStatusBar(context.secrets);
  context.subscriptions.push(
    provider,
    statusBar,
    vscode.lm.registerMcpServerDefinitionProvider(PROVIDER_ID, provider),
    vscode.commands.registerCommand(COMMAND_SET_KEY, () => provider.setKeyInteractively()),
    vscode.commands.registerCommand(COMMAND_REMOVE_KEY, () => provider.removeKey()),
    vscode.commands.registerCommand(COMMAND_SHOW_MENU, () => statusBar.showMenu()),
  );
  void statusBar.refresh();
}

export function deactivate(): void {
  // Nothing to clean up: everything is in context.subscriptions.
}
