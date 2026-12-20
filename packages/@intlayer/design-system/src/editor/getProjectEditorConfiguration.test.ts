import { describe, expect, it } from 'bun:test';
import type { ProjectConfiguration } from '@intlayer/backend-contract/project';
import { getProjectEditorConfiguration } from './getProjectEditorConfiguration';

describe('getProjectEditorConfiguration', () => {
  it('maps the stored project settings to the configuration shape', () => {
    const configuration = getProjectEditorConfiguration({
      internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
      editor: {
        applicationURL: 'http://localhost:3000',
        cmsURL: 'https://cms.example.com',
      },
    } as ProjectConfiguration);

    expect(configuration?.auth.applicationURL).toBe('http://localhost:3000');
    expect(configuration?.studio.url).toBe('https://cms.example.com');
    expect(configuration?.internationalization.locales).toEqual(['en', 'fr']);
    expect(configuration).not.toHaveProperty('editor');
  });

  it('returns undefined without a stored configuration', () => {
    expect(getProjectEditorConfiguration(undefined)).toBeUndefined();
  });
});
