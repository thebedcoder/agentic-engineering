import * as fs from 'fs';
import * as path from 'path';
import * as vscode from 'vscode';
import { TerminalManager } from '../terminal/TerminalManager';
import { FileWatcher } from '../watcher/FileWatcher';
import { loadStatusData } from './dataLoader';
import { toggleCheckbox, setStatus } from '../parser/StoriesWriter';

function getNonce(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  return Array.from({ length: 32 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

export class SidebarProvider implements vscode.WebviewViewProvider {
  private view?: vscode.WebviewView;

  constructor(
    private readonly context: vscode.ExtensionContext,
    private readonly terminalManager: TerminalManager,
    private readonly fileWatcher: FileWatcher
  ) {}

  resolveWebviewView(
    webviewView: vscode.WebviewView,
    _resolveContext: vscode.WebviewViewResolveContext,
    _token: vscode.CancellationToken
  ): void {
    this.view = webviewView;

    webviewView.webview.options = {
      enableScripts: true,
      localResourceRoots: [
        vscode.Uri.joinPath(this.context.extensionUri, 'dist'),
        vscode.Uri.joinPath(this.context.extensionUri, 'media'),
      ],
    };

    webviewView.webview.html = this.buildHtml(webviewView.webview, 'sidebar');

    const workspacePath = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;

    const pushData = () => {
      if (!workspacePath) return;
      void loadStatusData(workspacePath).then((data) => {
        webviewView.webview.postMessage({ type: 'data', payload: data });
      });
    };

    const storiesPath = workspacePath
      ? path.join(workspacePath, 'docs', 'STORIES.md')
      : undefined;

    // Handle messages from the React app
    webviewView.webview.onDidReceiveMessage(
      (message: {
        type: string;
        command?: string;
        path?: string;
        storyId?: string;
        checked?: boolean;
        status?: string;
        folderPath?: string;
      }) => {
        if (message.type === 'sendCommand' && message.command) {
          this.terminalManager.sendCommand(message.command);
        } else if (message.type === 'openFile' && message.path) {
          const uri = vscode.Uri.file(message.path);
          const isMarkdown = message.path.endsWith('.md') || message.path.endsWith('.mdx');
          if (isMarkdown) {
            void vscode.commands.executeCommand('markdown.showPreviewToSide', uri);
          } else {
            void vscode.commands.executeCommand('vscode.open', uri);
          }
        } else if (message.type === 'ready') {
          pushData();
        } else if (message.type === 'toggleCheckbox' && storiesPath && message.storyId !== undefined) {
          try {
            toggleCheckbox(storiesPath, message.storyId, message.checked ?? false);
          } catch (err) {
            webviewView.webview.postMessage({
              type: 'writeError',
              message: `Failed to update ${message.storyId}: ${String(err)}`,
            });
          }
        } else if (message.type === 'setStatus' && storiesPath && message.storyId !== undefined) {
          const s = message.status as 'blocked' | 'in-progress' | 'none';
          try {
            setStatus(storiesPath, message.storyId, s);
          } catch (err) {
            webviewView.webview.postMessage({
              type: 'writeError',
              message: `Failed to set status for ${message.storyId}: ${String(err)}`,
            });
          }
        } else if (message.type === 'createFile' && message.folderPath) {
          void this.handleCreateFile(message.folderPath);
        }
      }
    );

    // Watch AE files and push updated data to the webview
    if (workspacePath) {
      const workspaceUri = vscode.workspace.workspaceFolders![0].uri;
      this.fileWatcher.watch(new vscode.RelativePattern(workspaceUri, 'docs/STORIES.md'), pushData);
      this.fileWatcher.watch(new vscode.RelativePattern(workspaceUri, 'docs/PROGRESS.md'), pushData);
      this.fileWatcher.watch(new vscode.RelativePattern(workspaceUri, 'CLAUDE.md'), pushData);
    }
  }

  private async handleCreateFile(folderPath: string): Promise<void> {
    const today = new Date().toISOString().slice(0, 10);
    const name = await vscode.window.showInputBox({
      prompt: 'New file name (without extension)',
      placeHolder: 'my-document',
    });
    if (!name) return;

    const fileName = name.endsWith('.mdx') || name.endsWith('.md') ? name : `${name}.mdx`;
    const filePath = path.join(folderPath, fileName);
    const title = name.replace(/[-_]/g, ' ').replace(/\.\w+$/, '');
    const frontmatter = `---\ntitle: ${title}\ndescription: \nstatus: draft\nlast_updated: ${today}\n---\n\n# ${title}\n`;

    try {
      fs.writeFileSync(filePath, frontmatter, { flag: 'wx' }); // fail if exists
    } catch {
      void vscode.window.showErrorMessage(`File already exists: ${fileName}`);
      return;
    }

    const uri = vscode.Uri.file(filePath);
    void vscode.commands.executeCommand('markdown.showPreviewToSide', uri);
  }

  private buildHtml(webview: vscode.Webview, panel: string): string {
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
  <title>AE Companion</title>
</head>
<body>
  <div id="root" data-panel="${panel}"></div>
  <script nonce="${nonce}" src="${scriptUri}"></script>
</body>
</html>`;
  }
}
