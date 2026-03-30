import * as vscode from 'vscode';

export class TerminalManager implements vscode.Disposable {
  async sendCommand(command: string): Promise<void> {
    await vscode.env.clipboard.writeText(command);
    vscode.window.showInformationMessage(`Copied to clipboard: ${command}`, 'Dismiss');
  }

  dispose(): void {
    // Nothing to dispose.
  }
}
