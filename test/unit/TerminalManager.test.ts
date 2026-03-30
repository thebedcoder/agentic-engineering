import { describe, it, expect, vi, beforeEach } from 'vitest';

const { mockSendText, mockShow, mockWriteText, mockShowInformationMessage } = vi.hoisted(() => {
  const mockSendText = vi.fn();
  const mockShow = vi.fn();
  const mockWriteText = vi.fn().mockResolvedValue(undefined);
  const mockShowInformationMessage = vi.fn();
  return { mockSendText, mockShow, mockWriteText, mockShowInformationMessage };
});

const mockClaudeTerminal = { name: 'claude', show: mockShow, sendText: mockSendText };

vi.mock('vscode', () => ({
  env: { clipboard: { writeText: mockWriteText } },
  window: {
    get terminals() { return [mockClaudeTerminal]; },
    showInformationMessage: mockShowInformationMessage,
    createTerminal: vi.fn(),
  },
}));

import { TerminalManager } from '../../src/terminal/TerminalManager';

beforeEach(() => vi.clearAllMocks());

describe('TerminalManager', () => {
  it('prefills the Claude terminal without submitting (no newline)', async () => {
    const manager = new TerminalManager();
    await manager.sendCommand('/ae-status');
    expect(mockSendText).toHaveBeenCalledWith('/ae-status', false);
  });

  it('focuses the Claude terminal when prefilling', async () => {
    const manager = new TerminalManager();
    await manager.sendCommand('/ae-ship');
    expect(mockShow).toHaveBeenCalledWith(true);
  });

  it('falls back to clipboard when no Claude terminal is found', async () => {
    const vscode = await import('vscode');
    vi.spyOn(vscode.window, 'terminals', 'get').mockReturnValue([]);

    const manager = new TerminalManager();
    await manager.sendCommand('/ae-status');

    expect(mockWriteText).toHaveBeenCalledWith('/ae-status');
    expect(mockShowInformationMessage).toHaveBeenCalledWith(
      expect.stringContaining('/ae-status'),
      'Dismiss'
    );
    expect(mockSendText).not.toHaveBeenCalled();
  });

  it('does not throw on dispose', () => {
    const manager = new TerminalManager();
    expect(() => manager.dispose()).not.toThrow();
  });
});
