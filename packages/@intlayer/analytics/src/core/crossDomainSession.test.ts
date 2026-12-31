import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import {
  createCrossDomainSession,
  getSharedCookieDomain,
  SESSION_COOKIE_NAME,
} from './crossDomainSession';

const PUBLIC_SUFFIXES = ['com', 'uk', 'co.uk', 'vercel.app'];
const originalDocument = Object.getOwnPropertyDescriptor(
  globalThis,
  'document'
);
const originalWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');

/** Cookies of the browser, by domain. */
let cookies: Map<string, { domain: string; name: string; value: string }>;

/** Opens a page, with the cookie rules of a browser. */
const visit = (hostname: string): void => {
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: { location: { hostname, protocol: 'https:' } },
  });
  Object.defineProperty(globalThis, 'document', {
    configurable: true,
    value: {
      get cookie() {
        return [...cookies.values()]
          .filter(({ domain }) => `.${hostname}`.endsWith(`.${domain}`))
          .map(({ name, value }) => `${name}=${value}`)
          .join('; ');
      },
      set cookie(text: string) {
        const [pair = '', ...attributes] = text.split('; ');
        const [name = '', value = ''] = pair.split('=');
        const read = (key: string) =>
          attributes
            .find((attribute) => attribute.startsWith(`${key}=`))
            ?.slice(key.length + 1);
        const domain = read('domain') ?? hostname;

        if (PUBLIC_SUFFIXES.includes(domain)) return;
        if (read('max-age') === '0') cookies.delete(`${domain}/${name}`);
        else cookies.set(`${domain}/${name}`, { domain, name, value });
      },
    },
  });
};

beforeEach(() => {
  cookies = new Map();
});

afterEach(() => {
  for (const [key, descriptor] of [
    ['document', originalDocument],
    ['window', originalWindow],
  ] as const) {
    if (descriptor) Object.defineProperty(globalThis, key, descriptor);
    else Reflect.deleteProperty(globalThis, key);
  }
});

describe('getSharedCookieDomain', () => {
  it.each([
    ['example.com', 'example.com'],
    ['app.example.com', 'example.com'],
    ['a.b.example.co.uk', 'example.co.uk'],
    ['preview.vercel.app', 'preview.vercel.app'],
    ['localhost', undefined],
    ['127.0.0.1', undefined],
  ])('finds the domain of %s', (hostname, domain) => {
    visit(hostname);

    expect(getSharedCookieDomain(hostname)).toBe(domain);
    expect(cookies.size).toBe(0);
  });
});

describe('createCrossDomainSession', () => {
  it('keeps the visit from one subdomain to another', () => {
    visit('example.com');
    expect(createCrossDomainSession().join('website-tab')).toBe('website-tab');

    visit('app.example.com');
    expect(createCrossDomainSession().join('app-tab')).toBe('website-tab');
  });

  it('does not share the visit with another site', () => {
    visit('example.com');
    createCrossDomainSession().join('first-tab');

    visit('other.com');
    expect(createCrossDomainSession().join('second-tab')).toBe('second-tab');
  });

  it('deletes the cookie once the cookies are refused', () => {
    visit('app.example.com');
    const session = createCrossDomainSession();
    session.join('tab');
    expect([...cookies.keys()]).toEqual([`example.com/${SESSION_COOKIE_NAME}`]);

    session.leave();
    expect(cookies.size).toBe(0);
  });

  it('keeps the visit of the tab without cookies', () => {
    expect(createCrossDomainSession().join('tab')).toBe('tab');
  });
});
