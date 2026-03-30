import { sendCommand } from '../vscode';

/**
 * Docs tab — placeholder until STORY-011/012 implement the file tree.
 */
export default function DocsTab() {
  return (
    <div className="p-4 flex flex-col gap-3">
      <p className="text-[var(--vscode-descriptionForeground)]">
        No <code className="bg-[var(--vscode-textCodeBlock-background)] px-1 rounded">app-docs/</code> found.
      </p>
      <p className="text-[var(--vscode-descriptionForeground)] text-xs">
        Run <code className="bg-[var(--vscode-textCodeBlock-background)] px-1 rounded">/ae:init-docs</code> to generate documentation.
      </p>
      <button
        onClick={() => sendCommand('/ae:init-docs')}
        className="mt-1 px-3 py-1.5 text-xs rounded bg-[var(--vscode-button-background)] text-[var(--vscode-button-foreground)] hover:bg-[var(--vscode-button-hoverBackground)] transition-colors"
      >
        Run /ae:init-docs
      </button>
    </div>
  );
}
