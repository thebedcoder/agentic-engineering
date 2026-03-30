import * as vscode from 'vscode';

type ChangeListener = () => void;

/**
 * Thin wrapper around VSCode's FileSystemWatcher that adds 100ms debouncing
 * and centralises disposal. All watchers are disposed together when the
 * extension deactivates.
 */
export class FileWatcher implements vscode.Disposable {
  private readonly watchers: vscode.FileSystemWatcher[] = [];

  /**
   * Watch a glob pattern and call the listener (debounced 100ms) on any change.
   * Multiple listeners can be registered for the same pattern — each call
   * creates an independent watcher.
   */
  watch(pattern: vscode.GlobPattern, listener: ChangeListener): void {
    const watcher = vscode.workspace.createFileSystemWatcher(pattern);
    let debounce: ReturnType<typeof setTimeout> | undefined;

    const notify = () => {
      clearTimeout(debounce);
      debounce = setTimeout(listener, 100);
    };

    watcher.onDidChange(notify);
    watcher.onDidCreate(notify);
    watcher.onDidDelete(notify);
    this.watchers.push(watcher);
  }

  dispose(): void {
    for (const w of this.watchers) w.dispose();
    this.watchers.length = 0;
  }
}
