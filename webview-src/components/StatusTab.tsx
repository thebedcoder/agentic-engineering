import { useState } from 'react';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { sendCommand } from '../vscode';
import { StatusData } from '../types';

interface StatusTabProps {
  data: StatusData | null;
}

export default function StatusTab({ data }: StatusTabProps) {
  const [claudeExpanded, setClaudeExpanded] = useState(false);

  // Loading state
  if (data === null) {
    return (
      <div className="p-4 text-[var(--vscode-descriptionForeground)]">Loading…</div>
    );
  }

  // Empty state — no STORIES.md found
  if (!data.hasStoriesFile) {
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

  return (
    <div className="p-4 flex flex-col gap-4">
      {/* Project name + branch */}
      <div>
        <p className="font-semibold text-[var(--vscode-sideBar-foreground)] truncate">{data.projectName}</p>
        {data.branch && (
          <p className="text-xs text-[var(--vscode-descriptionForeground)] mt-0.5">{data.branch}</p>
        )}
      </div>

      {/* Progress */}
      <div className="flex flex-col gap-1">
        <div className="flex justify-between text-xs text-[var(--vscode-descriptionForeground)]">
          <span>Stories</span>
          <span>{data.doneStories} / {data.totalStories}</span>
        </div>
        <div className="h-1.5 rounded-full bg-[var(--vscode-progressBar-background)] overflow-hidden">
          <div
            className="h-full rounded-full bg-[var(--vscode-focusBorder)] transition-all"
            style={{ width: `${data.progressPercent}%` }}
          />
        </div>
        <p className="text-xs text-[var(--vscode-descriptionForeground)] text-right">{data.progressPercent}%</p>
      </div>

      {/* Up Next */}
      {data.upNext ? (
        <div className="rounded border border-[var(--vscode-sideBarSectionHeader-border)] p-2 flex flex-col gap-0.5">
          <p className="text-xs font-medium text-[var(--vscode-descriptionForeground)]">Up Next</p>
          <p className="text-xs font-semibold truncate">{data.upNext.id}</p>
          <p className="text-xs text-[var(--vscode-descriptionForeground)] truncate">{data.upNext.title}</p>
        </div>
      ) : data.totalStories > 0 ? (
        <p className="text-xs text-[var(--vscode-descriptionForeground)]">All stories complete!</p>
      ) : null}

      {/* Blocked stories */}
      {data.blockedStories.length > 0 && (
        <div className="flex flex-col gap-1">
          <p className="text-xs font-medium text-[var(--vscode-errorForeground)]">
            Blocked ({data.blockedStories.length})
          </p>
          {data.blockedStories.map((s) => (
            <div key={s.id} className="text-xs text-[var(--vscode-descriptionForeground)] truncate">
              <span className="font-medium">{s.id}</span> — {s.title}
            </div>
          ))}
        </div>
      )}

      {/* Last commit */}
      {data.lastCommit && (
        <p className="text-xs text-[var(--vscode-descriptionForeground)] truncate" title={data.lastCommit}>
          {data.lastCommit}
        </p>
      )}

      {/* Run /ae:status */}
      <button
        onClick={() => sendCommand('/ae:status')}
        className="px-3 py-1.5 text-xs rounded bg-[var(--vscode-button-background)] text-[var(--vscode-button-foreground)] hover:bg-[var(--vscode-button-hoverBackground)] transition-colors"
      >
        Run /ae:status
      </button>

      {/* CLAUDE.md viewer */}
      {data.claudeMdContent && (
        <div className="border-t border-[var(--vscode-sideBarSectionHeader-border)] pt-3">
          <button
            onClick={() => setClaudeExpanded((v) => !v)}
            className="flex items-center gap-1 text-xs text-[var(--vscode-descriptionForeground)] hover:text-[var(--vscode-sideBar-foreground)] w-full text-left"
          >
            <span>{claudeExpanded ? '▾' : '▸'}</span>
            <span>CLAUDE.md</span>
          </button>
          {claudeExpanded && (
            <div
              className="mt-2 text-xs text-[var(--vscode-descriptionForeground)] prose prose-sm max-w-none bg-[var(--vscode-textCodeBlock-background)] rounded p-2 overflow-auto max-h-64"
              dangerouslySetInnerHTML={{
                __html: DOMPurify.sanitize(marked.parse(data.claudeMdContent) as string),
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}
