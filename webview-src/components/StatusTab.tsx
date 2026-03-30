import { sendCommand } from '../vscode';

/**
 * Status tab — placeholder until STORY-007 implements full data loading.
 * Shows an empty state with a prompt to run /ae:init.
 */
export default function StatusTab() {
  return (
    <div className="p-4 flex flex-col gap-3">
      <p className="font-semibold text-[var(--vscode-sideBar-foreground)]">AE Companion</p>
      <p className="text-[var(--vscode-descriptionForeground)]">
        No <code className="bg-[var(--vscode-textCodeBlock-background)] px-1 rounded">STORIES.md</code> found.
      </p>
      <p className="text-[var(--vscode-descriptionForeground)] text-xs">
        Run <code className="bg-[var(--vscode-textCodeBlock-background)] px-1 rounded">/ae:init</code> to set up your project.
      </p>
      <button
        onClick={() => sendCommand('/ae:init')}
        className="mt-1 px-3 py-1.5 text-xs rounded bg-[var(--vscode-button-background)] text-[var(--vscode-button-foreground)] hover:bg-[var(--vscode-button-hoverBackground)] transition-colors"
      >
        Run /ae:init
      </button>
    </div>
  );
}
