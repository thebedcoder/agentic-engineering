import * as vscode from 'vscode';

export class TerminalManager implements vscode.Disposable {
  async sendCommand(command: string): Promise<void> {
    const claudeTerminal = vscode.window.terminals.find((t) =>
      t.name.toLowerCase().includes('claude')
    );

    if (claudeTerminal) {
      claudeTerminal.show(true);
      // sendText with false = no newline: types into the input without submitting
      claudeTerminal.sendText(command, false);
    } else {
      // Fallback: copy to clipboard so user can paste manually
      await vscode.env.clipboard.writeText(command);
      vscode.window.showInformationMessage(
        `No Claude terminal found — copied to clipboard: ${command}`,
        'Dismiss'
      );
    }
  }

  dispose(): void {
    // Nothing to dispose.
  }
}
