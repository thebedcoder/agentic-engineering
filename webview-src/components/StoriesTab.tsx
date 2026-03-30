import { useState, useEffect } from 'react';
import { sendCommand, postMessage } from '../vscode';
import { EpicGroup, StoryItem, ExtensionMessage } from '../types';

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
  const [localEpics, setLocalEpics] = useState<EpicGroup[]>([]);
  const [error, setError] = useState<string | null>(null);
  // Map from storyId → previous story snapshot for revert on error
  const [prevStory, setPrevStory] = useState<Map<string, StoryItem>>(new Map());

  // Reconcile local state when fresh data arrives from extension
  useEffect(() => {
    if (data) {
      setLocalEpics(data.epics);
      setPrevStory(new Map());
    }
  }, [data]);

  // Listen for writeError to revert optimistic updates
  useEffect(() => {
    const handler = (event: MessageEvent<ExtensionMessage>) => {
      const message = event.data;
      if (message.type === 'writeError') {
        setError(message.message);
        // Revert any pending optimistic updates
        setLocalEpics((current) =>
          current.map((epic) => ({
            ...epic,
            stories: epic.stories.map((s) => prevStory.get(s.id) ?? s),
          }))
        );
        setPrevStory(new Map());
      }
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, [prevStory]);

  if (data === null) {
    return <div className="p-4 text-[var(--vscode-descriptionForeground)]">Loading…</div>;
  }

  if (!data.hasStoriesFile) {
    return (
      <div className="p-4 flex flex-col gap-3">
        <p className="text-[var(--vscode-descriptionForeground)]">
          No <code className="bg-[var(--vscode-textCodeBlock-background)] px-1 rounded">STORIES.md</code> found.
        </p>
        <p className="text-[var(--vscode-descriptionForeground)] text-xs">
          Run <code className="bg-[var(--vscode-textCodeBlock-background)] px-1 rounded">/ae-init</code> to set up your project.
        </p>
        <button
          onClick={() => sendCommand('/ae-init')}
          className="px-3 py-1.5 text-xs rounded bg-[var(--vscode-button-background)] text-[var(--vscode-button-foreground)] hover:bg-[var(--vscode-button-hoverBackground)] transition-colors"
        >
          Run /ae-init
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

  const applyOptimistic = (storyId: string, update: Partial<StoryItem>) => {
    setLocalEpics((current) =>
      current.map((epic) => ({
        ...epic,
        stories: epic.stories.map((s) => {
          if (s.id !== storyId) return s;
          // Save previous state for potential revert
          setPrevStory((prev) => new Map(prev).set(storyId, s));
          return { ...s, ...update };
        }),
      }))
    );
  };

  const handleCheckbox = (story: StoryItem, checked: boolean) => {
    setError(null);
    const newStatus = checked ? 'done' : 'up-next';
    applyOptimistic(story.id, { checked, status: newStatus });
    postMessage({ type: 'toggleCheckbox', storyId: story.id, checked });
  };

  const handleToggleBlocked = (story: StoryItem) => {
    setError(null);
    if (story.status === 'blocked') {
      applyOptimistic(story.id, { status: 'up-next' });
      postMessage({ type: 'setStatus', storyId: story.id, status: 'none' });
    } else {
      applyOptimistic(story.id, { status: 'blocked' });
      postMessage({ type: 'setStatus', storyId: story.id, status: 'blocked' });
    }
  };

  const FILTERS: FilterValue[] = ['all', 'done', 'up-next', 'blocked'];

  const visibleEpics = localEpics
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
      {/* Error banner */}
      {error && (
        <div className="px-3 py-2 bg-[var(--vscode-inputValidation-errorBackground)] text-[var(--vscode-errorForeground)] text-xs flex items-center justify-between gap-2">
          <span className="truncate">{error}</span>
          <button onClick={() => setError(null)} className="shrink-0 hover:opacity-70">✕</button>
        </div>
      )}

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
                  <div className="flex items-start gap-1 pr-2 hover:bg-[var(--vscode-list-hoverBackground)] transition-colors">
                    {/* Checkbox */}
                    <label className="flex items-center px-2 py-2 cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={story.checked}
                        onChange={(e) => handleCheckbox(story, e.target.checked)}
                        className="w-3 h-3 cursor-pointer"
                      />
                    </label>

                    {/* Expand button + content */}
                    <button
                      onClick={() => toggleExpand(story.id)}
                      className="flex-1 min-w-0 py-2 flex items-start gap-1 text-left"
                    >
                      <span className="text-[var(--vscode-descriptionForeground)] mt-0.5 shrink-0 text-xs">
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

                    {/* Blocked toggle (only when not done) */}
                    {!story.checked && (
                      <button
                        onClick={() => handleToggleBlocked(story)}
                        title={story.status === 'blocked' ? 'Clear blocked' : 'Mark blocked'}
                        className={`shrink-0 py-2 px-1 text-xs transition-colors ${
                          story.status === 'blocked'
                            ? 'text-[var(--vscode-errorForeground)]'
                            : 'text-[var(--vscode-descriptionForeground)] opacity-40 hover:opacity-100'
                        }`}
                      >
                        ⚠
                      </button>
                    )}
                  </div>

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
