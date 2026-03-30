import { execFile } from 'child_process';
import { promisify } from 'util';
import * as vscode from 'vscode';

const execFileAsync = promisify(execFile);

/** Returns the workspace root path, or cwd as fallback. */
function workspaceCwd(): string {
  return vscode.workspace.workspaceFolders?.[0]?.uri.fsPath ?? process.cwd();
}

/**
 * Runs a git command with the given args in the workspace root.
 * Returns stdout trimmed, or '' on any error (not in a git repo, etc.).
 *
 * Uses execFile (not exec) to avoid shell injection — each arg is passed
 * as a separate array element, never interpolated into a shell string.
 */
async function run(args: string[]): Promise<string> {
  try {
    const { stdout } = await execFileAsync('git', args, { cwd: workspaceCwd() });
    return stdout.trim();
  } catch {
    return '';
  }
}

export async function getLastCommitMessage(): Promise<string> {
  return run(['log', '-1', '--format=%s']);
}

export async function getCurrentBranch(): Promise<string> {
  return run(['rev-parse', '--abbrev-ref', 'HEAD']);
}

/**
 * Returns a map of workspace-relative file paths to their git status.
 * 'M' = modified, 'A' = added/untracked.
 * Returns empty map if not in a git repo.
 */
export async function getModifiedFiles(): Promise<Map<string, 'M' | 'A'>> {
  const output = await run(['status', '--porcelain']);
  const map = new Map<string, 'M' | 'A'>();
  for (const line of output.split('\n').filter(Boolean)) {
    const statusChar = line[0]?.trim();
    const filePath = line.slice(3).trim();
    if (!filePath) continue;
    if (statusChar === 'M') {
      map.set(filePath, 'M');
    } else if (statusChar === 'A' || statusChar === '?') {
      map.set(filePath, 'A');
    }
  }
  return map;
}
