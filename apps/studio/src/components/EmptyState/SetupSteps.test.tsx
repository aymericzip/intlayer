// @vitest-environment jsdom
import { describe, expect, it, onTestFinished, vi } from 'bun:test';
import { within } from '@testing-library/dom';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { IntlayerProvider } from 'react-intlayer';
import { EmptyTables } from '../Database/TableList/EmptyTables';
import { EmptyFlags } from '../Flags/EmptyFlags';

vi.mock('@intlayer/design-system/icons', () => ({
  Flag: () => null,
  Table2: () => null,
  Link: () => null,
}));

vi.mock('@intlayer/design-system/ide', () => ({
  CodeBlock: ({ children }: { children: string }) => <code>{children}</code>,
}));

vi.mock('@intlayer/design-system/copy-button', () => ({
  CopyButton: ({ content }: { content: string }) => (
    <button type="button" data-copy={content}>
      Copy
    </button>
  ),
}));

describe.each(['en', 'ar'] as const)('Setup in %s', (locale) => {
  it.each([
    ['flags', EmptyFlags, ['flags:', 'npx intlayer config push']],
    [
      'tables',
      EmptyTables,
      ['npm install @intlayer/db zod', 'schemas:', 'npx intlayer config push'],
    ],
  ] as const)(
    'shows copyable setup steps in order for %s',
    (_name, Component, snippets) => {
      const container = document.createElement('div');
      container.dir = locale === 'ar' ? 'rtl' : 'ltr';
      const root = createRoot(container);
      onTestFinished(() => root.unmount());
      flushSync(() =>
        root.render(
          <IntlayerProvider locale={locale}>
            <Component />
          </IntlayerProvider>
        )
      );
      const steps = within(container).getAllByRole('listitem');
      expect(steps).toHaveLength(snippets.length);
      steps.forEach((step, index) => {
        const example = within(step).getByRole('code');
        expect(example.textContent).toContain(snippets[index]);
        expect(example.closest('[dir]')?.getAttribute('dir')).toBe('ltr');
        expect(within(step).getByText('Copy').getAttribute('data-copy')).toBe(
          example.textContent
        );
      });
    }
  );
});
