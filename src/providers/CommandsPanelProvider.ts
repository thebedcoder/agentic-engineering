import * as vscode from 'vscode';
import { TerminalManager } from '../terminal/TerminalManager';
import { loadStatusData } from './dataLoader';

function getNonce(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  return Array.from({ length: 32 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

export class CommandsPanelProvider {
  private panel?: vscode.WebviewPanel;

  constructor(
    private readonly context: vscode.ExtensionContext,
    private readonly terminalManager: TerminalManager
  ) {}

  openPanel(): void {
    if (this.panel) {
      this.panel.reveal(vscode.ViewColumn.One);
      return;
    }

    this.panel = vscode.window.createWebviewPanel(
      'ae-companion.commands',
      'AE Commands',
      vscode.ViewColumn.One,
      {
        enableScripts: true,
        localResourceRoots: [
          vscode.Uri.joinPath(this.context.extensionUri, 'dist'),
        ],
        retainContextWhenHidden: true,
      }
    );

    this.panel.webview.html = this.buildHtml(this.panel.webview);

    const workspacePath = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;

    this.panel.webview.onDidReceiveMessage((message: { type: string; command?: string }) => {
      if (message.type === 'sendCommand' && message.command) {
        this.terminalManager.sendCommand(message.command);
      } else if (message.type === 'ready' && workspacePath) {
        void loadStatusData(workspacePath).then((data) => {
          this.panel?.webview.postMessage({
            type: 'data',
            payload: { branch: data.branch, currentFeature: data.currentFeature },
          });
        });
      }
    });

    this.panel.onDidDispose(() => {
      this.panel = undefined;
    });
  }

  private buildHtml(webview: vscode.Webview): string {
    const scriptUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this.context.extensionUri, 'dist', 'webview.js')
    );
    const styleUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this.context.extensionUri, 'dist', 'webview.css')
    );
    const nonce = getNonce();

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta http-equiv="Content-Security-Policy"
    content="default-src 'none'; style-src ${webview.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}';">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link href="${styleUri}" rel="stylesheet">
  <title>AE Commands</title>
</head>
<body>
  <div id="root" data-panel="commands"></div>
  <script nonce="${nonce}" src="${scriptUri}"></script>
</body>
</html>`;
  }
}
