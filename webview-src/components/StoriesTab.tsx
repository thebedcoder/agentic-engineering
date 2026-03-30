import { useState } from 'react';
import { sendCommand } from '../vscode';
import { EpicGroup, StoryItem } from '../types';

type FilterValue = 'all' | 'done' | 'up-next' | 'blocked';

const STATUS_BADGE: Record<StoryItem['status'], string> = {
  done: '✅ Done',
  'up-next': '🔜 Up Next',
  blocked: '⚠️ Blocked',
  'in-progress': '🚧 In Progress',
};

const STATUS_BADGE_CLASS: Record<StoryItem['status'], string> = {
  done: 'text-[var(--vscode-testing-iconPassed)]',
  'up-next': 'text-[var(--vscode-descriptionForeground)]',
  blocked: 'text-[var(--vscode-errorForeground)]',
  'in-progress': 'text-[var(--vscode-charts-yellow)]',
};

interface StoriesTabProps {
  data: { epics: EpicGroup[]; hasStoriesFile: boolean } | null;
}

export default function StoriesTab({ data }: StoriesTabProps) {
  const [filter, setFilter] = useState<FilterValue>('all');
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  if (data === null) {
    return <div className="p-4 text-[var(--vscode-descriptionForeground)]">Loading…</div>;
  }

  if (!data.hasStoriesFile) {
    return (
      <div className="p-4 flex flex-col gap-3">
        <p className="text-[var(--vscode-descriptionForeground)]">
          No <code className="bg-[var(--vscode-textCodeBlock-background)] px-1 rounded">STORIES.md</code> found.
        </p>
        <button
          onClick={() => sendCommand('/ae:init')}
          className="px-3 py-1.5 text-xs rounded bg-[var(--vscode-button-background)] text-[var(--vscode-button-foreground)] hover:bg-[var(--vscode-button-hoverBackground)] transition-colors"
        >
          Run /ae:init
        </button>
      </div>
    );
  }

  const toggleExpand = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const FILTERS: FilterValue[] = ['all', 'done', 'up-next', 'blocked'];

  const visibleEpics = data.epics
    .map((epic) => ({
      ...epic,
      stories:
        filter === 'all'
          ? epic.stories
          : epic.stories.filter((s) => s.status === filter),
    }))
    .filter((epic) => epic.stories.length > 0);

  return (
    <div className="flex flex-col">
      {/* Filter bar */}
      <div className="flex gap-1 px-3 py-2 border-b border-[var(--vscode-sideBarSectionHeader-border)] shrink-0">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-2 py-0.5 text-xs rounded capitalize transition-colors ${
              filter === f
                ? 'bg-[var(--vscode-button-background)] text-[var(--vscode-button-foreground)]'
                : 'text-[var(--vscode-descriptionForeground)] hover:text-[var(--vscode-sideBar-foreground)]'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Epic groups */}
      <div className="overflow-auto">
        {visibleEpics.length === 0 ? (
          <p className="p-4 text-xs text-[var(--vscode-descriptionForeground)]">No stories match this filter.</p>
        ) : (
          visibleEpics.map((epic) => (
            <div key={epic.title} className="border-b border-[var(--vscode-sideBarSectionHeader-border)]">
              <p className="px-3 py-1.5 text-xs font-semibold bg-[var(--vscode-sideBarSectionHeader-background)] text-[var(--vscode-sideBarSectionHeader-foreground)]">
                {epic.title}
              </p>
              {epic.stories.map((story) => (
                <div key={story.id}>
                  {/* Story row */}
                  <button
                    onClick={() => toggleExpand(story.id)}
                    className="w-full px-3 py-2 flex items-start gap-2 text-left hover:bg-[var(--vscode-list-hoverBackground)] transition-colors"
                  >
                    <span className="text-[var(--vscode-descriptionForeground)] mt-0.5 shrink-0">
                      {expanded.has(story.id) ? '▾' : '▸'}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-medium shrink-0">{story.id}</span>
                        <span className={`text-xs shrink-0 ${STATUS_BADGE_CLASS[story.status]}`}>
                          {STATUS_BADGE[story.status]}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--vscode-descriptionForeground)] truncate mt-0.5">
                        {story.title}
                      </p>
                    </div>
                  </button>

                  {/* Expanded detail */}
                  {expanded.has(story.id) && (
                    <div className="px-8 pb-3 flex flex-col gap-1.5">
                      {story.acceptanceCriteria.length > 0 && (
                        <div>
                          <p className="text-xs font-medium mb-1">Acceptance Criteria</p>
                          <ul className="flex flex-col gap-0.5">
                            {story.acceptanceCriteria.map((ac, i) => (
                              <li key={i} className="text-xs text-[var(--vscode-descriptionForeground)] flex gap-1.5">
                                <span className="shrink-0">•</span>
                                <span>{ac}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {story.notes && (
                        <p className="text-xs text-[var(--vscode-descriptionForeground)] italic">
                          {story.notes}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
