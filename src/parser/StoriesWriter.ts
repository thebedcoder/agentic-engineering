import * as fs from 'fs';

/**
 * Flips the checkbox state of a single story in STORIES.md.
 * Only the matching story line is modified; all other content is preserved.
 *
 * @param filePath - Absolute path to STORIES.md
 * @param storyId  - e.g. "STORY-001"
 * @param checked  - true → [x], false → [ ]
 */
export function toggleCheckbox(filePath: string, storyId: string, checked: boolean): void {
  const content = fs.readFileSync(filePath, 'utf8');
  const checkChar = checked ? 'x' : ' ';
  const storyPattern = new RegExp(`^(- \\[)[ x](\\] ${escapeRegExp(storyId)}:)`, 'm');
  const updated = content.replace(storyPattern, `$1${checkChar}$2`);
  fs.writeFileSync(filePath, updated, 'utf8');
}

/**
 * Inserts, updates, or removes an `<!-- ae-status: X -->` comment
 * on the line immediately after the story line.
 *
 * @param filePath - Absolute path to STORIES.md
 * @param storyId  - e.g. "STORY-001"
 * @param status   - 'blocked' | 'in-progress' | 'none' (removes comment)
 */
export function setStatus(
  filePath: string,
  storyId: string,
  status: 'blocked' | 'in-progress' | 'none'
): void {
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split('\n');

  const storyPattern = new RegExp(`^- \\[[ x]\\] ${escapeRegExp(storyId)}:`);
  const storyLineIdx = lines.findIndex((l) => storyPattern.test(l));
  if (storyLineIdx === -1) return; // story not found — no-op

  const nextLine = lines[storyLineIdx + 1] ?? '';
  const hasStatusComment = /<!--\s*ae-status:/.test(nextLine);

  if (status === 'none') {
    if (hasStatusComment) {
      lines.splice(storyLineIdx + 1, 1);
    }
  } else {
    const comment = `  <!-- ae-status: ${status} -->`;
    if (hasStatusComment) {
      lines[storyLineIdx + 1] = comment;
    } else {
      lines.splice(storyLineIdx + 1, 0, comment);
    }
  }

  fs.writeFileSync(filePath, lines.join('\n'), 'utf8');
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
