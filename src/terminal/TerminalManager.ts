import * as vscode from 'vscode';

const TERMINAL_NAME = 'AE Terminal';

export class TerminalManager implements vscode.Disposable {
  private terminal: vscode.Terminal | undefined;

  /**
   * Returns the existing "AE Terminal" if still alive, or creates a new one.
   * Does not close or interfere with any other terminals.
   */
  private getOrCreate(): vscode.Terminal {
    const existing = vscode.window.terminals.find((t) => t.name === TERMINAL_NAME);
    if (existing) {
      this.terminal = existing;
    } else {
      this.terminal = vscode.window.createTerminal(TERMINAL_NAME);
    }
    return this.terminal;
  }

  sendCommand(command: string): void {
    const terminal = this.getOrCreate();
    terminal.show(true); // preserveFocus — don't steal keyboard focus
    terminal.sendText(command);
  }

  dispose(): void {
    // Intentionally does not close the terminal on dispose.
    // The user may still be reading output. The terminal will be cleaned up
    // by VSCode when the window closes.
  }
}
