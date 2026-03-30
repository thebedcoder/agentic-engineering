import * as fs from 'fs';
import * as path from 'path';
import { parseStories } from '../parser/StoriesParser';
import { getLastCommitMessage, getCurrentBranch } from '../utils/git';

export interface StatusData {
  projectName: string;
  totalStories: number;
  doneStories: number;
  progressPercent: number;
  upNext: { id: string; title: string } | null;
  blockedStories: Array<{ id: string; title: string }>;
  lastCommit: string;
  branch: string;
  claudeMdContent: string;
  hasStoriesFile: boolean;
}

function readFileSafe(filePath: string): string {
  try {
    return fs.readFileSync(filePath, 'utf8');
  } catch {
    return '';
  }
}

function extractProjectName(claudeMdContent: string): string {
  for (const line of claudeMdContent.split('\n')) {
    const match = line.match(/^# (.+)/);
    if (match) return match[1].trim();
  }
  return 'AE Project';
}

export async function loadStatusData(workspacePath: string): Promise<StatusData> {
  const storiesPath = path.join(workspacePath, 'docs', 'STORIES.md');
  const claudeMdPath = path.join(workspacePath, 'CLAUDE.md');

  const storiesContent = readFileSafe(storiesPath);
  const claudeMdContent = readFileSafe(claudeMdPath);
  const hasStoriesFile = storiesContent.length > 0;

  const projectName = extractProjectName(claudeMdContent);

  const epics = parseStories(storiesContent);
  const allStories = epics.flatMap((e) => e.stories);
  const totalStories = allStories.length;
  const doneStories = allStories.filter((s) => s.checked).length;
  const progressPercent = totalStories > 0 ? Math.round((doneStories / totalStories) * 100) : 0;

  const upNextStory = allStories.find((s) => !s.checked && s.status !== 'blocked');
  const upNext = upNextStory ? { id: upNextStory.id, title: upNextStory.title } : null;

  const blockedStories = allStories
    .filter((s) => s.status === 'blocked')
    .map((s) => ({ id: s.id, title: s.title }));

  const [lastCommit, branch] = await Promise.all([getLastCommitMessage(), getCurrentBranch()]);

  return {
    projectName,
    totalStories,
    doneStories,
    progressPercent,
    upNext,
    blockedStories,
    lastCommit,
    branch,
    claudeMdContent,
    hasStoriesFile,
  };
}
