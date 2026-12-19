import { describe, expect, it, vi } from 'bun:test';

// `prefix-no-default` keeps English unprefixed
vi.mock('@intlayer/config/built', () => {
  const config = {
    internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
    routing: {
      mode: 'prefix-no-default',
      storage: {
        cookies: [],
        headers: [],
        localStorage: [],
        sessionStorage: [],
      },
    },
    editor: { enabled: false },
    analytics: undefined,
  };
  return { ...config, default: config };
});

vi.mock('../../server/ambientLocale', () => ({
  resolveAmbientLocale: () => 'fr',
}));

import { isValidElement } from 'react';
import { localizeComponent, localizeFunction, localizeHook } from './server';

describe('navigation runtime (Next.js server)', () => {
  it('localizes a function for the request locale', () => {
    const redirect = vi.fn();

    localizeFunction(redirect)('/login', 'replace');

    expect(redirect).toHaveBeenCalledWith('/fr/login', 'replace');
  });

  it('renders a component with localized props', () => {
    const Link = () => null;
    const LocalizedLink = localizeComponent(Link) as unknown as (props: {
      href: string;
    }) => unknown;

    const element = LocalizedLink({ href: '/about' });

    expect(isValidElement(element)).toBe(true);
    expect(element).toMatchObject({ type: Link, props: { href: '/fr/about' } });
  });

  it('keeps hooks, which never run on the server', () => {
    const useRouter = () => ({});

    expect(localizeHook(useRouter)).toBe(useRouter);
  });
});
