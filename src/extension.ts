import * as vscode from 'vscode';
import { SidebarProvider } from './providers/SidebarProvider';
import { CommandsPanelProvider } from './providers/CommandsPanelProvider';
import { TerminalManager } from './terminal/TerminalManager';
import { FileWatcher } from './watcher/FileWatcher';

export function activate(context: vscode.ExtensionContext): void {
  const output = vscode.window.createOutputChannel('AE Companion');
  output.appendLine('AE Companion activated');

  const terminalManager = new TerminalManager();
  const fileWatcher = new FileWatcher();

  const sidebarProvider = new SidebarProvider(context, terminalManager, fileWatcher);
  const commandsPanelProvider = new CommandsPanelProvider(context, terminalManager);

  // Register sidebar webview
  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider('ae-companion.sidebar', sidebarProvider)
  );

  // Simple command → terminal dispatch
  const terminalCommands: Array<[string, string]> = [
    ['ae.status', '/ae-status'],
    ['ae.ship', '/ae-ship'],
    ['ae.shipAll', '/ae-ship-all'],
    ['ae.implement', '/ae-implement'],
    ['ae.review', '/ae-review'],
    ['ae.design', '/ae-design'],
    ['ae.frontend', '/ae-frontend'],
    ['ae.init', '/ae-init'],
  ];

  for (const [commandId, aeCommand] of terminalCommands) {
    context.subscriptions.push(
      vscode.commands.registerCommand(commandId, () => terminalManager.sendCommand(aeCommand))
    );
  }

  // Commands that need text input
  context.subscriptions.push(
    vscode.commands.registerCommand('ae.fix', async () => {
      const desc = await vscode.window.showInputBox({
        prompt: 'Describe the bug to fix',
        placeHolder: 'e.g. Checkbox toggle does not persist after reload',
      });
      if (desc?.trim()) {
        terminalManager.sendCommand(`/ae-fix ${desc.trim()}`);
      }
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('ae.feature', async () => {
      const name = await vscode.window.showInputBox({
        prompt: 'Feature name',
        placeHolder: 'e.g. story-timer',
      });
      if (name?.trim()) {
        terminalManager.sendCommand(`/ae-feature ${name.trim()}`);
      }
    })
  );

  // Open Commands panel
  context.subscriptions.push(
    vscode.commands.registerCommand('ae.openCommands', () => commandsPanelProvider.openPanel())
  );

  context.subscriptions.push(terminalManager, fileWatcher, output);

  output.appendLine('AE Companion ready — 11 commands registered');
}

export function deactivate(): void {
  // Disposables in context.subscriptions are cleaned up automatically
}
