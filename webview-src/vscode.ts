/**
 * Bridge to the VSCode webview API.
 * acquireVsCodeApi() can only be called once — this module caches the result.
 */

type VscodeApi = {
  postMessage(msg: unknown): void;
  getState<T>(): T | undefined;
  setState<T>(state: T): void;
};

declare function acquireVsCodeApi(): VscodeApi;

let _api: VscodeApi | undefined;

function getApi(): VscodeApi {
  if (!_api) {
    _api = acquireVsCodeApi();
  }
  return _api;
}

export function postMessage(msg: unknown): void {
  getApi().postMessage(msg);
}

export function sendCommand(command: string): void {
  postMessage({ type: 'sendCommand', command });
}

export function openFile(path: string): void {
  postMessage({ type: 'openFile', path });
}
