export interface Story {
  id: string;
  title: string;
  checked: boolean;
  status: 'done' | 'up-next' | 'blocked' | 'in-progress';
  acceptanceCriteria: string[];
  notes: string;
  /** Zero-based index of the story checkbox line in the source file */
  lineIndex: number;
}

export interface Epic {
  title: string;
  stories: Story[];
}

/**
 * Pure parser — no file I/O. Input: raw STORIES.md string. Output: typed data.
 *
 * Handles:
 *   ## Epic Heading       → Epic group
 *   - [ ] STORY-XXX: T   → unchecked story
 *   - [x] STORY-XXX: T   → checked story
 *   <!-- ae-status: X --> → status override (blocked | in-progress)
 *   **Acceptance Criteria:** → start of criteria block
 *   **Notes:** text        → notes line
 */
export function parseStories(content: string): Epic[] {
  if (!content.trim()) return [];

  const lines = content.split('\n');
  const epics: Epic[] = [];
  let currentEpic: Epic | null = null;
  let currentStory: Story | null = null;
  let inCriteria = false;

  const pushStory = () => {
    if (currentStory && currentEpic) {
      currentEpic.stories.push(currentStory);
      currentStory = null;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // ## Epic heading
    if (/^## /.test(line)) {
      pushStory();
      inCriteria = false;
      currentEpic = { title: line.replace(/^## /, '').trim(), stories: [] };
      epics.push(currentEpic);
      continue;
    }

    // Story line: - [ ] STORY-NNN: Title  or  - [x] STORY-NNN: Title
    const storyMatch = line.match(/^- \[([x ])\] (STORY-\d+): (.+)$/i);
    if (storyMatch && currentEpic) {
      pushStory();
      inCriteria = false;

      const checked = storyMatch[1] === 'x';

      // Look ahead for an ae-status comment on the very next line
      const nextLine = lines[i + 1] ?? '';
      const statusMatch = nextLine.match(/<!--\s*ae-status:\s*(\S+)\s*-->/);
      let status: Story['status'];
      if (statusMatch) {
        const s = statusMatch[1];
        if (s === 'blocked') status = 'blocked';
        else if (s === 'in-progress') status = 'in-progress';
        else status = checked ? 'done' : 'up-next';
      } else {
        status = checked ? 'done' : 'up-next';
      }

      currentStory = {
        id: storyMatch[2].toUpperCase(),
        title: storyMatch[3].trim(),
        checked,
        status,
        acceptanceCriteria: [],
        notes: '',
        lineIndex: i,
      };
      continue;
    }

    if (!currentStory) continue;

    // Acceptance criteria header
    if (line.includes('**Acceptance Criteria:**')) {
      inCriteria = true;
      continue;
    }

    // Notes line (may or may not have text after the label)
    if (line.includes('**Notes:**')) {
      inCriteria = false;
      currentStory.notes = line.replace(/.*\*\*Notes:\*\*\s*/, '').trim();
      continue;
    }

    // Criteria items — indented checkboxes: "  - [ ] text" or "  - [x] text"
    if (inCriteria && /^\s+- \[[ x]\] /.test(line)) {
      currentStory.acceptanceCriteria.push(line.replace(/^\s+- \[[ x]\] /, '').trim());
      continue;
    }

    // Hitting a blank line or non-indented line ends criteria block
    if (inCriteria && line.trim() === '') {
      inCriteria = false;
    }
  }

  pushStory();
  return epics;
}
