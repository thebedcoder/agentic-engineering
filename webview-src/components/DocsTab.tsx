import { useState } from 'react';
import { sendCommand, openFile, postMessage } from '../vscode';
import { FileNode } from '../types';

interface DocsTabProps {
  data: { docsTree: FileNode[]; modifiedFiles: Record<string, 'M' | 'A'> } | null;
}

function fileIcon(node: FileNode): string {
  if (node.type === 'folder') return '📁';
  const ext = node.name.split('.').pop()?.toLowerCase();
  if (ext === 'mdx') return '📄';
  if (ext === 'md') return '📝';
  return '📃';
}

interface TreeNodeProps {
  node: FileNode;
  depth: number;
  modifiedFiles: Record<string, 'M' | 'A'>;
}

function StatusDot({ status }: { status: 'M' | 'A' | undefined }) {
  if (!status) return null;
  return (
    <span
      className={`shrink-0 text-xs ${status === 'A' ? 'text-green-500' : 'text-yellow-500'}`}
      title={status === 'A' ? 'Added' : 'Modified'}
    >
      ●
    </span>
  );
}

function TreeNode({ node, depth, modifiedFiles }: TreeNodeProps) {
  const [open, setOpen] = useState(depth === 0);

  const indent = depth * 12;

  if (node.type === 'folder') {
    return (
      <div>
        <div
          className="flex items-center gap-1 py-0.5 px-2 hover:bg-[var(--vscode-list-hoverBackground)] cursor-pointer transition-colors"
          style={{ paddingLeft: `${8 + indent}px` }}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="text-xs shrink-0">{open ? '▾' : '▸'}</span>
          <span className="text-xs shrink-0">{fileIcon(node)}</span>
          <span className="text-xs font-medium truncate">{node.name}</span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              postMessage({ type: 'createFile', folderPath: node.fsPath });
            }}
            title="New .mdx file"
            className="ml-auto shrink-0 text-xs text-[var(--vscode-descriptionForeground)] hover:text-[var(--vscode-sideBar-foreground)] px-1"
          >
            +
          </button>
        </div>
        {open && node.children && (
          <div>
            {node.children.map((child) => (
              <TreeNode key={child.fsPath} node={child} depth={depth + 1} modifiedFiles={modifiedFiles} />
            ))}
          </div>
        )}
      </div>
    );
  }

  const gitStatus = modifiedFiles[node.fsPath];

  return (
    <div
      className="flex items-center gap-1 py-0.5 px-2 hover:bg-[var(--vscode-list-hoverBackground)] cursor-pointer transition-colors"
      style={{ paddingLeft: `${8 + indent}px` }}
      onClick={() => openFile(node.fsPath)}
    >
      <span className="text-xs shrink-0 w-3" />
      <span className="text-xs shrink-0">{fileIcon(node)}</span>
      <span className="text-xs truncate text-[var(--vscode-descriptionForeground)] flex-1">{node.name}</span>
      <StatusDot status={gitStatus} />
    </div>
  );
}

export default function DocsTab({ data }: DocsTabProps) {
  if (data === null) {
    return <div className="p-4 text-[var(--vscode-descriptionForeground)]">Loading…</div>;
  }

  if (data.docsTree.length === 0) {
    return (
      <div className="p-4 flex flex-col gap-3">
        <p className="text-[var(--vscode-descriptionForeground)]">
          No <code className="bg-[var(--vscode-textCodeBlock-background)] px-1 rounded">app-docs/</code> found.
        </p>
        <p className="text-[var(--vscode-descriptionForeground)] text-xs">
          Run <code className="bg-[var(--vscode-textCodeBlock-background)] px-1 rounded">/ae:init-docs</code> to generate documentation.
        </p>
        <button
          onClick={() => sendCommand('/ae:init-docs')}
          className="px-3 py-1.5 text-xs rounded bg-[var(--vscode-button-background)] text-[var(--vscode-button-foreground)] hover:bg-[var(--vscode-button-hoverBackground)] transition-colors"
        >
          Run /ae:init-docs
        </button>
      </div>
    );
  }

  return (
    <div className="overflow-auto py-1">
      {data.docsTree.map((node) => (
        <TreeNode key={node.fsPath} node={node} depth={0} modifiedFiles={data.modifiedFiles} />
      ))}
    </div>
  );
}
