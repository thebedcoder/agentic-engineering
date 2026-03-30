import * as fs from 'fs';
import * as path from 'path';
import { parseStories } from '../parser/StoriesParser';
import { getLastCommitMessage, getCurrentBranch, getModifiedFiles } from '../utils/git';

export interface StoryItem {
  id: string;
  title: string;
  checked: boolean;
  status: 'done' | 'up-next' | 'blocked' | 'in-progress';
  acceptanceCriteria: string[];
  notes: string;
}

export interface EpicGroup {
  title: string;
  stories: StoryItem[];
}

export interface FileNode {
  name: string;
  fsPath: string;
  type: 'file' | 'folder';
  children?: FileNode[];
}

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
  epics: EpicGroup[];
  currentFeature: string;
  docsTree: FileNode[];
  modifiedFiles: Record<string, 'M' | 'A'>;
}

function buildFileTree(fsPath: string): FileNode | null {
  try {
    const stat = fs.statSync(fsPath);
    const name = path.basename(fsPath);
    if (stat.isDirectory()) {
      const entries = fs.readdirSync(fsPath).sort();
      const children = entries
        .map((entry) => buildFileTree(path.join(fsPath, entry)))
        .filter((n): n is FileNode => n !== null);
      return { name, fsPath, type: 'folder', children };
    }
    return { name, fsPath, type: 'file' };
  } catch {
    return null;
  }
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

  // Current feature = epic title of the first unchecked story
  const currentFeatureEpic = epics.find((e) => e.stories.some((s) => !s.checked));
  const currentFeature = currentFeatureEpic?.title ?? '';

  const serializedEpics: EpicGroup[] = epics.map((e) => ({
    title: e.title,
    stories: e.stories.map((s) => ({
      id: s.id,
      title: s.title,
      checked: s.checked,
      status: s.status,
      acceptanceCriteria: s.acceptanceCriteria,
      notes: s.notes,
    })),
  }));

  const docsTree: FileNode[] = [
    buildFileTree(path.join(workspacePath, 'app-docs')),
    buildFileTree(path.join(workspacePath, 'docs')),
  ].filter((n): n is FileNode => n !== null);

  const [lastCommit, branch, modifiedFilesMap] = await Promise.all([
    getLastCommitMessage(),
    getCurrentBranch(),
    getModifiedFiles(),
  ]);

  const modifiedFiles: Record<string, 'M' | 'A'> = {};
  for (const [relPath, status] of modifiedFilesMap) {
    modifiedFiles[path.join(workspacePath, relPath)] = status;
  }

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
    epics: serializedEpics,
    currentFeature,
    docsTree,
    modifiedFiles,
  };
}
