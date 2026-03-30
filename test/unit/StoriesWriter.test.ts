import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as fs from 'fs';

vi.mock('fs');

import { toggleCheckbox, setStatus } from '../../src/parser/StoriesWriter';

const FILE = '/fake/STORIES.md';

function mockRead(content: string) {
  vi.mocked(fs.readFileSync).mockReturnValue(content as unknown as Buffer);
}

function captureWrite(): string[] {
  const written: string[] = [];
  vi.mocked(fs.writeFileSync).mockImplementation((_p, data) => {
    written.push(data as string);
  });
  return written;
}

beforeEach(() => {
  vi.resetAllMocks();
});

describe('toggleCheckbox', () => {
  it('checks an unchecked story', () => {
    mockRead('- [ ] STORY-001: My Story\n');
    const written = captureWrite();

    toggleCheckbox(FILE, 'STORY-001', true);

    expect(written[0]).toContain('- [x] STORY-001:');
  });

  it('unchecks a checked story', () => {
    mockRead('- [x] STORY-001: My Story\n');
    const written = captureWrite();

    toggleCheckbox(FILE, 'STORY-001', false);

    expect(written[0]).toContain('- [ ] STORY-001:');
  });

  it('does not modify other stories', () => {
    mockRead('- [ ] STORY-001: A\n- [ ] STORY-002: B\n');
    const written = captureWrite();

    toggleCheckbox(FILE, 'STORY-001', true);

    expect(written[0]).toContain('- [x] STORY-001:');
    expect(written[0]).toContain('- [ ] STORY-002:');
  });

  it('is a no-op when story not found', () => {
    const content = '- [ ] STORY-002: Other\n';
    mockRead(content);
    const written = captureWrite();

    toggleCheckbox(FILE, 'STORY-001', true);

    expect(written[0]).toBe(content); // unchanged
  });
});

describe('setStatus', () => {
  it('inserts a blocked comment after the story line', () => {
    mockRead('- [ ] STORY-001: My Story\nNext line\n');
    const written = captureWrite();

    setStatus(FILE, 'STORY-001', 'blocked');

    expect(written[0]).toContain('<!-- ae-status: blocked -->');
    expect(written[0]).toContain('Next line');
  });

  it('updates an existing status comment', () => {
    mockRead('- [ ] STORY-001: My Story\n  <!-- ae-status: blocked -->\n');
    const written = captureWrite();

    setStatus(FILE, 'STORY-001', 'in-progress');

    expect(written[0]).toContain('<!-- ae-status: in-progress -->');
    expect(written[0]).not.toContain('blocked');
  });

  it('removes the status comment when set to none', () => {
    mockRead('- [ ] STORY-001: My Story\n  <!-- ae-status: blocked -->\nNext line\n');
    const written = captureWrite();

    setStatus(FILE, 'STORY-001', 'none');

    expect(written[0]).not.toContain('ae-status');
    expect(written[0]).toContain('Next line');
  });

  it('is a no-op when story not found', () => {
    const content = '- [ ] STORY-002: Other\n';
    mockRead(content);
    const written = captureWrite();

    setStatus(FILE, 'STORY-001', 'blocked');

    expect(written).toHaveLength(0); // writeFileSync not called
  });
});
