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

vi.mock('./ambientLocale', () => ({ resolveAmbientLocale: () => 'fr' }));

import { isValidElement } from 'react';
import { localize } from './localize';

describe('localize (Next.js server)', () => {
  it('localizes a redirect for the request locale', () => {
    const redirect = vi.fn();

    localize(redirect)('/login', 'replace');

    expect(redirect).toHaveBeenCalledWith('/fr/login', 'replace');
  });

  it('localizes for a fixed locale', () => {
    const redirect = vi.fn();

    localize(redirect, { locale: 'en' })('/fr/login');

    expect(redirect).toHaveBeenCalledWith('/login');
  });

  it('renders a client component with localized props', () => {
    const clientLink = Object.assign(() => null, {
      $$typeof: Symbol.for('react.client.reference'),
    });
    const LocalizedLink = localize(clientLink) as unknown as (props: {
      href: string;
    }) => unknown;

    const element = LocalizedLink({ href: '/about' });

    expect(isValidElement(element)).toBe(true);
    expect(element).toMatchObject({
      type: clientLink,
      props: { href: '/fr/about' },
    });
  });
});
