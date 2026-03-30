import { useState, useEffect } from 'react';
import { postMessage } from './vscode';
import { StatusData, ExtensionMessage } from './types';
import StatusTab from './components/StatusTab';
import StoriesTab from './components/StoriesTab';
import DocsTab from './components/DocsTab';
import CommandsPanel from './components/CommandsPanel';

type Tab = 'status' | 'stories' | 'docs';

interface AppProps {
  panel: string;
}

export default function App({ panel }: AppProps) {
  const [activeTab, setActiveTab] = useState<Tab>('status');
  const [statusData, setStatusData] = useState<StatusData | null>(null);

  useEffect(() => {
    postMessage({ type: 'ready' });

    const handler = (event: MessageEvent<ExtensionMessage>) => {
      const message = event.data;
      if (message.type === 'data') {
        setStatusData(message.payload);
      }
    };

    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, []);

  if (panel === 'commands') {
    return <CommandsPanel />;
  }

  return (
    <div className="flex flex-col h-screen bg-[var(--vscode-sideBar-background)] text-[var(--vscode-sideBar-foreground)] text-sm">
      {/* Tab bar */}
      <div className="flex shrink-0 border-b border-[var(--vscode-sideBarSectionHeader-border)]">
        {(['status', 'stories', 'docs'] as Tab[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 capitalize transition-colors ${
              activeTab === tab
                ? 'border-b-2 border-[var(--vscode-focusBorder)]'
                : 'text-[var(--vscode-descriptionForeground)] hover:text-[var(--vscode-sideBar-foreground)]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-auto">
        {activeTab === 'status' && <StatusTab data={statusData} />}
        {activeTab === 'stories' && (
          <StoriesTab
            data={statusData ? { epics: statusData.epics, hasStoriesFile: statusData.hasStoriesFile } : null}
          />
        )}
        {activeTab === 'docs' && (
          <DocsTab
            data={statusData ? { docsTree: statusData.docsTree, modifiedFiles: statusData.modifiedFiles } : null}
          />
        )}
      </div>
    </div>
  );
}
