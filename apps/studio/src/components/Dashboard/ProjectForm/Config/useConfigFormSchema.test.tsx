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

it('accepts one additional URL per line', () => {
  const settings = {
    locales: ['ar'],
    defaultLocale: 'ar',
    applicationURL: 'https://example.com',
  };

  const FormProbe = () => {
    const schema = useConfigFormSchema();
    const isValid = (additionalApplicationURLs: string) =>
      schema.safeParse({ ...settings, additionalApplicationURLs }).success;

    expect(isValid('')).toBe(true);
    expect(isValid('https://example.fr\n\n https://example.de ')).toBe(true);
    expect(isValid('https://example.fr\nexample.de')).toBe(false);
    return null;
  };

  renderToStaticMarkup(<FormProbe />);
});

it('accepts the application URL and discards a submitted CMS URL', () => {
  const editableSettings = {
    locales: ['ar'],
    defaultLocale: 'ar',
    applicationURL: 'https://app.example.org',
  };

  const FormProbe = () => {
    const settings = useConfigFormSchema().parse({
      ...editableSettings,
      cmsURL: 'https://other.example.org',
    });
    expect(settings).toEqual(editableSettings);
    return null;
  };

  renderToStaticMarkup(<FormProbe />);
});
