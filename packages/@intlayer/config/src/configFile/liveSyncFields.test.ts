import { describe, expect, it } from 'bun:test';
import {
  buildCmsFields,
  buildEditorFields,
  buildLiveSyncFields,
} from './buildBrowserConfiguration';

describe('live sync fields', () => {
  it('stays disabled, leaves url unset and listens on 4000 by default', () => {
    const liveSync = buildLiveSyncFields(undefined);

    expect(liveSync.enabled).toBe(false);
    expect(liveSync.url).toBeUndefined();
    expect(liveSync.port).toBe(4000);
  });

  it('listens on the port of url', () => {
    expect(buildLiveSyncFields({ url: 'http://localhost:4100' }).port).toBe(
      4100
    );
    expect(buildLiveSyncFields({ url: 'https://live.example.com' }).port).toBe(
      4000
    );
  });

  it('keeps an explicit port', () => {
    expect(
      buildLiveSyncFields({ url: 'https://live.example.com', port: 4200 }).port
    ).toBe(4200);
  });
});

describe('editor and cms fields', () => {
  it('applies the defaults', () => {
    expect(buildEditorFields(undefined)).toEqual({
      enabled: false,
      url: 'http://localhost:8000',
      port: 8000,
    });
    expect(buildCmsFields(undefined)).toEqual({
      enabled: true,
      url: 'https://studio.intlayer.org',
      backendURL: 'https://back.intlayer.org',
      dictionaryPriorityStrategy: 'local_first',
    });
  });
});
