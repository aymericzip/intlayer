import { describe, expect, it } from 'bun:test';
import {
  buildStudioFields,
  buildBrowserConfiguration,
  extractBrowserConfiguration,
  buildEditorFields,
  buildLiveContentFields,
} from './buildBrowserConfiguration';
import { buildConfigurationFields } from './buildConfigurationFields';

describe('live content fields', () => {
  it('stays disabled, leaves url unset and listens on 4000 by default', () => {
    const liveContent = buildLiveContentFields(undefined);

    expect(liveContent.enabled).toBe(false);
    expect(liveContent.url).toBeUndefined();
    expect(liveContent.port).toBe(4000);
  });

  it('listens on the port of url', () => {
    expect(buildLiveContentFields({ url: 'http://localhost:4100' }).port).toBe(
      4100
    );
    expect(
      buildLiveContentFields({ url: 'https://live.example.com' }).port
    ).toBe(4000);
  });

  it('keeps an explicit port', () => {
    expect(
      buildLiveContentFields({ url: 'https://live.example.com', port: 4200 })
        .port
    ).toBe(4200);
  });
});

describe('editor and studio fields', () => {
  it('keeps custom Studio settings on the server and in the browser', () => {
    const studio = {
      enabled: false,
      url: 'https://studio.example.com',
      backendURL: 'https://api.example.com',
      dictionaryPriorityStrategy: 'distant_first',
    } as const;
    const configuration = buildConfigurationFields({ studio });

    for (const resolved of [
      configuration,
      buildBrowserConfiguration({ studio }),
      extractBrowserConfiguration(configuration),
    ]) {
      expect(resolved.studio).toEqual(studio);
      // Deprecated `studio.backendURL`, read when `auth` has none
      expect(resolved.auth.backendURL).toBe(studio.backendURL);
      expect(resolved).not.toHaveProperty('cms');
    }
  });

  it('prefers auth.backendURL and mirrors it in the Studio section', () => {
    const customConfiguration = {
      auth: { backendURL: 'https://auth.example.com' },
      studio: { backendURL: 'https://studio.example.com' },
    } as const;

    for (const { auth, studio } of [
      buildConfigurationFields(customConfiguration),
      buildBrowserConfiguration(customConfiguration),
    ]) {
      expect(auth.backendURL).toBe('https://auth.example.com');
      expect(studio.backendURL).toBe('https://auth.example.com');
    }
  });

  it('applies the defaults', () => {
    expect(buildEditorFields(undefined)).toEqual({
      enabled: false,
      url: 'http://localhost:8000',
      port: 8000,
    });
    expect(buildStudioFields(undefined)).toEqual({
      enabled: true,
      url: 'https://studio.intlayer.org',
      backendURL: 'https://back.intlayer.org',
      dictionaryPriorityStrategy: 'local_first',
    });
  });
});
