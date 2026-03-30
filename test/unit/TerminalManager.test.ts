import { describe, it, expect, vi, beforeEach } from 'vitest';

// vi.mock is hoisted — use vi.hoisted so these refs are available inside the factory
const { mockTerminal, mockCreateTerminal } = vi.hoisted(() => {
  const mockTerminal = {
    name: 'AE Terminal',
    show: vi.fn(),
    sendText: vi.fn(),
  };
  const mockCreateTerminal = vi.fn(() => mockTerminal);
  return { mockTerminal, mockCreateTerminal };
});

vi.mock('vscode', () => ({
  window: {
    get terminals() {
      return [];
    },
    createTerminal: mockCreateTerminal,
  },
}));

import { TerminalManager } from '../../src/terminal/TerminalManager';

beforeEach(() => {
  vi.clearAllMocks();
});

describe('TerminalManager', () => {
  it('creates "AE Terminal" on first sendCommand', () => {
    const manager = new TerminalManager();
    manager.sendCommand('/ae:status');
    expect(mockCreateTerminal).toHaveBeenCalledWith('AE Terminal');
  });

  it('sends the command text to the terminal', () => {
    const manager = new TerminalManager();
    manager.sendCommand('/ae:ship');
    expect(mockTerminal.sendText).toHaveBeenCalledWith('/ae:ship');
  });

  it('shows the terminal on each command', () => {
    const manager = new TerminalManager();
    manager.sendCommand('/ae:implement');
    expect(mockTerminal.show).toHaveBeenCalledWith(true);
  });

  it('does not throw on dispose', () => {
    const manager = new TerminalManager();
    expect(() => manager.dispose()).not.toThrow();
  });
});
