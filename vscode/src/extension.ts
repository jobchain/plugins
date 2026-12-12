import * as vscode from 'vscode';
import { COMMAND_REMOVE_KEY, COMMAND_SET_KEY, PROVIDER_ID } from './constants';
import { JobchainMcpProvider } from './provider';

export function activate(context: vscode.ExtensionContext): void {
  const provider = new JobchainMcpProvider(context.secrets);
  context.subscriptions.push(
    provider,
    vscode.lm.registerMcpServerDefinitionProvider(PROVIDER_ID, provider),
    vscode.commands.registerCommand(COMMAND_SET_KEY, () => provider.setKeyInteractively()),
    vscode.commands.registerCommand(COMMAND_REMOVE_KEY, () => provider.removeKey()),
  );
}

export function deactivate(): void {
  // Nothing to clean up: everything is in context.subscriptions.
}
