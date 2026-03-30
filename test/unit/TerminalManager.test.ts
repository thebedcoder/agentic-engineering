import { describe, it, expect, vi, beforeEach } from 'vitest';

const { mockWriteText, mockShowInformationMessage } = vi.hoisted(() => {
  const mockWriteText = vi.fn().mockResolvedValue(undefined);
  const mockShowInformationMessage = vi.fn();
  return { mockWriteText, mockShowInformationMessage };
});

vi.mock('vscode', () => ({
  env: {
    clipboard: { writeText: mockWriteText },
  },
  window: {
    showInformationMessage: mockShowInformationMessage,
    get terminals() { return []; },
    createTerminal: vi.fn(() => ({ name: 'AE Terminal', show: vi.fn(), sendText: vi.fn() })),
  },
}));

import { TerminalManager } from '../../src/terminal/TerminalManager';

beforeEach(() => {
  vi.clearAllMocks();
});

describe('TerminalManager', () => {
  it('copies the command to clipboard', async () => {
    const manager = new TerminalManager();
    await manager.sendCommand('/ae:status');
    expect(mockWriteText).toHaveBeenCalledWith('/ae:status');
  });

  it('shows an info notification with the command', async () => {
    const manager = new TerminalManager();
    await manager.sendCommand('/ae:ship');
    expect(mockShowInformationMessage).toHaveBeenCalledWith(
      expect.stringContaining('/ae:ship'),
      'Dismiss'
    );
  });

  it('does not throw on dispose', () => {
    const manager = new TerminalManager();
    expect(() => manager.dispose()).not.toThrow();
  });
});
