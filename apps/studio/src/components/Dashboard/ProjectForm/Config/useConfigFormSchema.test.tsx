// @vitest-environment jsdom
import { expect, it, vi } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { useConfigFormSchema } from './useConfigFormSchema';

vi.mock('react-intlayer', () => ({
  useIntlayer: () => ({
    localesRequired: { value: 'Locales required' },
    defaultLocaleRequired: { value: 'Default locale required' },
    invalidUrl: { value: 'Invalid URL' },
    defaultLocaleNotInLocales: { value: 'Unknown default locale' },
    invalidTemperature: { value: 'Invalid temperature' },
  }),
}));

it('accepts the application URLs and discards a submitted CMS URL', () => {
  const editableSettings = {
    locales: ['ar'],
    defaultLocale: 'ar',
    applicationURLs: 'https://app.example.org\nhttps://app.example.cn',
  };

  const FormProbe = () => {
    const schema = useConfigFormSchema();
    expect(
      schema.safeParse({
        ...editableSettings,
        applicationURLs: 'https://app.example.org\nexample',
      }).success
    ).toBe(false);
    const settings = schema.parse({
      ...editableSettings,
      cmsURL: 'https://other.example.org',
    });
    expect(settings).toEqual(editableSettings);
    return null;
  };

  renderToStaticMarkup(<FormProbe />);
});
