import { describe, expect, it, vi } from 'bun:test';

vi.mock('./useEditor', () => ({ useEditor: () => undefined }));

import { EditorProvider } from './EditorProvider';

describe('EditorProvider', () => {
  it('returns null rather than undefined without children (React < 18)', () => {
    expect(EditorProvider({})).toBeNull();
  });

  it('returns its children', () => {
    expect(EditorProvider({ children: 'content' })).toBe('content');
  });
});
