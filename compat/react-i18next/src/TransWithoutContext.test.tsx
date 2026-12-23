import { describe, expect, it, vi } from 'bun:test';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

// Every `@intlayer/config/built` export: `nodesToString` comes with the
// react-intlayer hooks, which read several of them
const mockConfig = vi.hoisted(() => ({
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
  routing: { mode: 'prefix-no-default', storage: [], basePath: '' },
  editor: { enabled: false },
  analytics: {},
  auth: {},
  dictionary: {},
  content: {},
  system: {},
  log: { mode: 'disabled' },
  ai: {},
  build: {},
  compiler: {},
  schemas: {},
  plugins: [],
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

const { Trans } = await import('./TransWithoutContext');

/** A `t()` as `getT()` returns it: no React context behind it. */
const translate = (key: string, options?: Record<string, unknown>): string =>
  key === 'rich'
    ? `Hi ${String(options?.name)}, <bold>welcome</bold>.`
    : `missing ${key}`;

const render = (element: ReactElement): string => renderToStaticMarkup(element);

describe('TransWithoutContext', () => {
  it('renders the message of the t prop without a provider', () => {
    expect(
      render(
        <Trans
          t={translate as never}
          i18nKey="rich"
          values={{ name: 'Ada' }}
          components={{ bold: <strong /> }}
        />
      )
    ).toBe('Hi Ada, <strong>welcome</strong>.');
  });

  it('renders the children without any t', () => {
    expect(render(<Trans>Plain text</Trans>)).toBe('Plain text');
  });

  // `next dev` evaluates every imported module: tree shaking hides nothing
  it('reaches no client module nor React context, for Server Components', () => {
    const pendingModules = ['./TransWithoutContext', './initReactI18next'];
    const visitedModules = new Set<string>();

    for (const specifier of pendingModules) {
      if (visitedModules.has(specifier)) continue;
      visitedModules.add(specifier);

      const basePath = join(import.meta.dir, specifier);
      const source = readFileSync(
        existsSync(`${basePath}.ts`) ? `${basePath}.ts` : `${basePath}.tsx`,
        'utf8'
      );

      expect(source.startsWith("'use client'")).toBe(false);
      expect(source).not.toMatch(/createContext|react-intlayer/);

      for (const [, imported] of source.matchAll(
        /^(?:import|export) (?!type )[^;]*? from '(\.\/[^']+)'/gm
      )) {
        pendingModules.push(imported!);
      }
    }

    expect(visitedModules.size).toBeGreaterThan(3);
  });
});
