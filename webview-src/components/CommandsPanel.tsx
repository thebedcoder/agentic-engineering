import { useState, useEffect } from 'react';
import { sendCommand, postMessage } from '../vscode';
import { ExtensionMessage } from '../types';

const PRIMARY_COMMANDS = [
  { label: 'Implement', cmd: '/ae:implement' },
  { label: 'Review', cmd: '/ae:review' },
  { label: 'Ship', cmd: '/ae:ship' },
  { label: 'Ship All', cmd: '/ae:ship-all' },
] as const;

const SECONDARY_COMMANDS = [
  { label: 'Status', cmd: '/ae:status' },
  { label: 'Design', cmd: '/ae:design' },
  { label: 'Frontend', cmd: '/ae:frontend' },
  { label: 'Init', cmd: '/ae:init' },
] as const;

/**
 * Commands panel — full command palette for the AE workflow.
 * Implemented in STORY-010; this is the scaffold placeholder with full UI.
 */
export default function CommandsPanel() {
  const [fixInput, setFixInput] = useState('');
  const [featureInput, setFeatureInput] = useState('');
  const [branch, setBranch] = useState('');
  const [currentFeature, setCurrentFeature] = useState('');

  useEffect(() => {
    postMessage({ type: 'ready' });

    const handler = (event: MessageEvent<ExtensionMessage>) => {
      const message = event.data;
      if (message.type === 'data') {
        setBranch(message.payload.branch ?? '');
        setCurrentFeature(message.payload.currentFeature ?? '');
      }
    };

    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, []);

  const handleFix = () => {
    const trimmed = fixInput.trim();
    if (trimmed) {
      sendCommand(`/ae:fix ${trimmed}`);
      setFixInput('');
    }
  };

  const handleFeature = () => {
    const trimmed = featureInput.trim();
    if (trimmed) {
      sendCommand(`/ae:feature ${trimmed}`);
      setFeatureInput('');
    }
  };

  return (
    <div className="p-4 flex flex-col gap-4 bg-[var(--vscode-editor-background)] text-[var(--vscode-editor-foreground)] min-h-screen">
      {/* Header */}
      <div>
        <h1 className="text-sm font-semibold">AE Commands</h1>
        {(currentFeature || branch) && (
          <div className="mt-1 flex flex-col gap-0.5">
            {currentFeature && (
              <p className="text-xs text-[var(--vscode-descriptionForeground)] truncate">{currentFeature}</p>
            )}
            {branch && (
              <p className="text-xs text-[var(--vscode-descriptionForeground)]">{branch}</p>
            )}
          </div>
        )}
      </div>

      {/* Primary commands */}
      <div className="grid grid-cols-2 gap-2">
        {PRIMARY_COMMANDS.map(({ label, cmd }) => (
          <button
            key={cmd}
            onClick={() => sendCommand(cmd)}
            className="py-2 px-3 text-sm font-medium rounded bg-[var(--vscode-button-background)] text-[var(--vscode-button-foreground)] hover:bg-[var(--vscode-button-hoverBackground)] transition-colors"
          >
            {label}
          </button>
        ))}
      </div>

      {/* Secondary commands */}
      <div className="grid grid-cols-4 gap-1">
        {SECONDARY_COMMANDS.map(({ label, cmd }) => (
          <button
            key={cmd}
            onClick={() => sendCommand(cmd)}
            className="py-1 px-1 text-xs rounded bg-[var(--vscode-button-secondaryBackground)] text-[var(--vscode-button-secondaryForeground)] hover:bg-[var(--vscode-button-secondaryHoverBackground)] transition-colors"
          >
            {label}
          </button>
        ))}
      </div>

      <hr className="border-[var(--vscode-sideBarSectionHeader-border)]" />

      {/* Fix input */}
      <div>
        <label className="block text-xs text-[var(--vscode-descriptionForeground)] mb-1">Fix bug</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={fixInput}
            onChange={(e) => setFixInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleFix()}
            placeholder="Describe the bug..."
            className="flex-1 px-2 py-1 text-xs rounded bg-[var(--vscode-input-background)] text-[var(--vscode-input-foreground)] border border-[var(--vscode-input-border)] outline-none focus:border-[var(--vscode-focusBorder)]"
          />
          <button
            onClick={handleFix}
            disabled={!fixInput.trim()}
            className="px-2 py-1 text-xs rounded bg-[var(--vscode-button-background)] text-[var(--vscode-button-foreground)] hover:bg-[var(--vscode-button-hoverBackground)] disabled:opacity-50 transition-colors"
          >
            Fix
          </button>
        </div>
      </div>

      {/* Feature input */}
      <div>
        <label className="block text-xs text-[var(--vscode-descriptionForeground)] mb-1">New feature</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={featureInput}
            onChange={(e) => setFeatureInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleFeature()}
            placeholder="Feature name..."
            className="flex-1 px-2 py-1 text-xs rounded bg-[var(--vscode-input-background)] text-[var(--vscode-input-foreground)] border border-[var(--vscode-input-border)] outline-none focus:border-[var(--vscode-focusBorder)]"
          />
          <button
            onClick={handleFeature}
            disabled={!featureInput.trim()}
            className="px-2 py-1 text-xs rounded bg-[var(--vscode-button-background)] text-[var(--vscode-button-foreground)] hover:bg-[var(--vscode-button-hoverBackground)] disabled:opacity-50 transition-colors"
          >
            Go
          </button>
        </div>
      </div>
    </div>
  );
}
