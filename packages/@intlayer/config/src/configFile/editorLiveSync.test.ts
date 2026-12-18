import { describe, expect, it } from 'vitest';
import { buildEditorFields } from './buildBrowserConfiguration';

describe('editor live sync fields', () => {
  it('leaves liveSyncURL unset and listens on 4000 by default', () => {
    const editor = buildEditorFields(undefined);

    expect(editor.liveSyncURL).toBeUndefined();
    expect(editor.liveSyncPort).toBe(4000);
  });

  it('listens on the port of liveSyncURL', () => {
    expect(
      buildEditorFields({ liveSyncURL: 'http://localhost:4100' }).liveSyncPort
    ).toBe(4100);
    expect(
      buildEditorFields({ liveSyncURL: 'https://live.example.com' })
        .liveSyncPort
    ).toBe(4000);
  });

  it('keeps an explicit liveSyncPort', () => {
    expect(
      buildEditorFields({
        liveSyncURL: 'https://live.example.com',
        liveSyncPort: 4200,
      }).liveSyncPort
    ).toBe(4200);
  });
});
