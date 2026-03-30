import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as fs from 'fs';

vi.mock('fs');
vi.mock('../../src/utils/git', () => ({
  getLastCommitMessage: vi.fn().mockResolvedValue('feat: add status tab'),
  getCurrentBranch: vi.fn().mockResolvedValue('main'),
  getModifiedFiles: vi.fn().mockResolvedValue(new Map()),
}));

import { loadStatusData, StatusData } from '../../src/providers/dataLoader';
import * as git from '../../src/utils/git';

const WORKSPACE = '/fake/workspace';

const STORIES_MD = [
  '## Epic One',
  '',
  '- [x] STORY-001: First Story',
  '- [ ] STORY-002: Second Story',
  '  <!-- ae-status: blocked -->',
  '- [ ] STORY-003: Third Story',
  '',
  '## Epic Two',
  '',
  '- [ ] STORY-004: Fourth Story',
].join('\n');

const CLAUDE_MD = ['# My Project', '', '## Tech Stack', 'TypeScript'].join('\n');

function mockFs(storiesContent: string, claudeContent: string) {
  vi.mocked(fs.readFileSync).mockImplementation((p: unknown) => {
    const filePath = p as string;
    if (filePath.endsWith('STORIES.md')) return storiesContent as unknown as Buffer;
    if (filePath.endsWith('CLAUDE.md')) return claudeContent as unknown as Buffer;
    throw new Error(`ENOENT: ${filePath}`);
  });
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(git.getLastCommitMessage).mockResolvedValue('feat: add status tab');
  vi.mocked(git.getCurrentBranch).mockResolvedValue('main');
  vi.mocked(git.getModifiedFiles).mockResolvedValue(new Map());
});

describe('loadStatusData', () => {
  it('returns correct story counts', async () => {
    mockFs(STORIES_MD, CLAUDE_MD);
    const data: StatusData = await loadStatusData(WORKSPACE);
    expect(data.totalStories).toBe(4);
    expect(data.doneStories).toBe(1);
    expect(data.progressPercent).toBe(25);
  });

  it('extracts project name from CLAUDE.md first # heading', async () => {
    mockFs(STORIES_MD, CLAUDE_MD);
    const data = await loadStatusData(WORKSPACE);
    expect(data.projectName).toBe('My Project');
  });

  it('falls back to "AE Project" when CLAUDE.md is empty', async () => {
    mockFs(STORIES_MD, '');
    const data = await loadStatusData(WORKSPACE);
    expect(data.projectName).toBe('AE Project');
  });

  it('identifies the first unchecked non-blocked story as upNext', async () => {
    mockFs(STORIES_MD, CLAUDE_MD);
    const data = await loadStatusData(WORKSPACE);
    // STORY-002 is blocked, so STORY-003 should be up next
    expect(data.upNext).toEqual({ id: 'STORY-003', title: 'Third Story' });
  });

  it('lists blocked stories', async () => {
    mockFs(STORIES_MD, CLAUDE_MD);
    const data = await loadStatusData(WORKSPACE);
    expect(data.blockedStories).toHaveLength(1);
    expect(data.blockedStories[0].id).toBe('STORY-002');
  });

  it('sets hasStoriesFile to false when STORIES.md is missing', async () => {
    vi.mocked(fs.readFileSync).mockImplementation(() => {
      throw new Error('ENOENT');
    });
    const data = await loadStatusData(WORKSPACE);
    expect(data.hasStoriesFile).toBe(false);
    expect(data.totalStories).toBe(0);
  });

  it('includes branch and lastCommit from git utils', async () => {
    mockFs(STORIES_MD, CLAUDE_MD);
    const data = await loadStatusData(WORKSPACE);
    expect(data.branch).toBe('main');
    expect(data.lastCommit).toBe('feat: add status tab');
  });

  it('returns upNext null when all stories are done', async () => {
    const allDone = '## Epic\n\n- [x] STORY-001: Done\n';
    mockFs(allDone, CLAUDE_MD);
    const data = await loadStatusData(WORKSPACE);
    expect(data.upNext).toBeNull();
    expect(data.progressPercent).toBe(100);
  });
});
