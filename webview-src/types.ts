/** Messages sent from the extension host → webview */
export type ExtensionMessage = { type: 'fileChanged' } | { type: 'data'; payload: WebviewData };

/** Messages sent from the webview → extension host */
export type WebviewMessage =
  | { type: 'sendCommand'; command: string }
  | { type: 'openFile'; path: string }
  | { type: 'ready' };

/** Data pushed from the extension host to the webview */
export interface WebviewData {
  storiesContent?: string;
  progressContent?: string;
  claudeMdContent?: string;
  branch?: string;
  lastCommit?: string;
}
