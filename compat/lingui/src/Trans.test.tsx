// @vitest-environment node
import { describe, expect, it, vi } from 'bun:test';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

// Mock getIntlayer so tests don't need real compiled dictionaries: every
// message falls back to its `message` prop.
vi.mock('@intlayer/core/interpreter', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@intlayer/core/interpreter')>()),
  getIntlayer: () => undefined,
}));

vi.mock('@intlayer/entry', () => ({
  getDictionaries: () => ({}),
}));

import { I18nClass } from './I18nClass';
import { I18nProvider } from './I18nProvider';
import { createRegistryResolver } from './registryLookup';
import { Trans } from './Trans';

type TransTestProps = {
  id: string;
  message: string;
  values: Record<string, unknown>;
  components: Record<string, ReactElement>;
};

const renderCompat = (props: TransTestProps): string => {
  const i18n = new I18nClass({ registry: createRegistryResolver() });
  i18n.activate('en');
  return renderToStaticMarkup(
    <I18nProvider i18n={i18n as never}>
      <Trans {...props} />
    </I18nProvider>
  );
};

// Stricter than @lingui/react 6.12, which interpolates before mapping tags: there
// `<0>evil</0>` takes over component 0 and `<style>` tags are stripped.
describe('Trans value safety', () => {
  it.each<[string, string, string]>([
    ['markup', '<style>x</style>', '&lt;style&gt;x&lt;/style&gt;'],
    ['a void tag', 'a<br/>b', 'a&lt;br/&gt;b'],
    ['a component tag', '<0>evil</0>', '&lt;0&gt;evil&lt;/0&gt;'],
  ])('renders a value containing %s as text', (_label, name, escapedName) => {
    expect(
      renderCompat({
        id: 'greeting',
        message: 'Hi {name}, see <0>docs</0>.',
        values: { name },
        components: { 0: <a href="/guide">docs</a> },
      })
    ).toBe(`Hi ${escapedName}, see <a href="/guide">docs</a>.`);
  });

  it('still maps the tags of the message', () => {
    expect(
      renderCompat({
        id: 'greeting',
        message: 'Hi {name}, see <0>docs</0>.',
        values: { name: 'Ann' },
        components: { 0: <a href="/guide">docs</a> },
      })
    ).toBe('Hi Ann, see <a href="/guide">docs</a>.');
  });
});
