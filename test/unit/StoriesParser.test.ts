import { describe, it, expect } from 'vitest';
import { parseStories } from '../../src/parser/StoriesParser';

describe('parseStories', () => {
  it('returns empty array for empty string', () => {
    expect(parseStories('')).toEqual([]);
  });

  it('returns empty array for whitespace-only content', () => {
    expect(parseStories('   \n\n  ')).toEqual([]);
  });

  it('parses a single unchecked story', () => {
    const content = `## Epic One\n\n- [ ] STORY-001: My First Story\n`;
    const result = parseStories(content);

    expect(result).toHaveLength(1);
    expect(result[0].title).toBe('Epic One');
    expect(result[0].stories).toHaveLength(1);

    const story = result[0].stories[0];
    expect(story.id).toBe('STORY-001');
    expect(story.title).toBe('My First Story');
    expect(story.checked).toBe(false);
    expect(story.status).toBe('up-next');
  });

  it('parses a checked story as done', () => {
    const content = `## Epic One\n\n- [x] STORY-001: Done Story\n`;
    const story = parseStories(content)[0].stories[0];
    expect(story.checked).toBe(true);
    expect(story.status).toBe('done');
  });

  it('detects ae-status: blocked comment on next line', () => {
    const content = [
      '## Epic One',
      '',
      '- [ ] STORY-001: Blocked Story',
      '  <!-- ae-status: blocked -->',
      '',
    ].join('\n');
    const story = parseStories(content)[0].stories[0];
    expect(story.status).toBe('blocked');
    expect(story.checked).toBe(false);
  });

  it('detects ae-status: in-progress comment on next line', () => {
    const content = [
      '## Epic One',
      '',
      '- [ ] STORY-001: In Progress Story',
      '  <!-- ae-status: in-progress -->',
    ].join('\n');
    const story = parseStories(content)[0].stories[0];
    expect(story.status).toBe('in-progress');
  });

  it('parses acceptance criteria', () => {
    const content = [
      '## Epic One',
      '',
      '- [ ] STORY-001: Story with Criteria',
      '  **As a** dev, **I want** x **so that** y',
      '  **Acceptance Criteria:**',
      '  - [ ] First criterion',
      '  - [ ] Second criterion',
    ].join('\n');
    const story = parseStories(content)[0].stories[0];
    expect(story.acceptanceCriteria).toEqual(['First criterion', 'Second criterion']);
  });

  it('parses notes on the same line as the Notes label', () => {
    const content = [
      '## Epic One',
      '',
      '- [ ] STORY-001: Story with Notes',
      '  **Notes:** Use execFile not exec.',
    ].join('\n');
    const story = parseStories(content)[0].stories[0];
    expect(story.notes).toBe('Use execFile not exec.');
  });

  it('parses multiple epics with multiple stories each', () => {
    const content = [
      '## Epic One',
      '',
      '- [ ] STORY-001: First',
      '- [x] STORY-002: Second',
      '',
      '## Epic Two',
      '',
      '- [ ] STORY-003: Third',
    ].join('\n');
    const result = parseStories(content);

    expect(result).toHaveLength(2);
    expect(result[0].title).toBe('Epic One');
    expect(result[0].stories).toHaveLength(2);
    expect(result[1].title).toBe('Epic Two');
    expect(result[1].stories).toHaveLength(1);
    expect(result[1].stories[0].id).toBe('STORY-003');
  });

  it('records the zero-based lineIndex of each story', () => {
    const content = [
      '## Epic One',         // line 0
      '',                    // line 1
      '- [ ] STORY-001: A', // line 2
    ].join('\n');
    const story = parseStories(content)[0].stories[0];
    expect(story.lineIndex).toBe(2);
  });
});
