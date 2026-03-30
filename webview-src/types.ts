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

/** Data pushed from the extension host to the webview */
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
  /** Absolute fsPath → git status ('M' = modified, 'A' = added/untracked) */
  modifiedFiles: Record<string, 'M' | 'A'>;
}

export interface FileNode {
  name: string;
  /** Absolute filesystem path */
  fsPath: string;
  type: 'file' | 'folder';
  children?: FileNode[];
}

/** Messages sent from the extension host → webview */
export type ExtensionMessage =
  | { type: 'data'; payload: StatusData }
  | { type: 'writeError'; message: string };

/** Messages sent from the webview → extension host */
export type WebviewMessage =
  | { type: 'sendCommand'; command: string }
  | { type: 'openFile'; path: string }
  | { type: 'ready' }
  | { type: 'toggleCheckbox'; storyId: string; checked: boolean }
  | { type: 'setStatus'; storyId: string; status: 'blocked' | 'in-progress' | 'none' }
  | { type: 'createFile'; folderPath: string };
