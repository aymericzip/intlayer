import { describe, expect, it } from 'bun:test';
import {
  findSiteApplication,
  getEnvironmentApplicationURL,
  getProjectApplicationURLs,
  getOriginDomain,
  isFromProjectDomain,
} from './projectApplicationURLs';

const withURL = (applicationURL?: string) => ({
  configuration: { editor: { applicationURL } },
});
const staging = { name: 'staging', ...withURL('https://staging.example.com') };
const preview = { name: 'preview', ...withURL('https://my-app.vercel.app') };
const empty = { name: 'empty' };
const project = {
  ...withURL('https://www.example.com'),
  environments: [staging, preview, empty],
};

describe('getProjectApplicationURLs', () => {
  it('lists the URL of the project, then those of its environments', () => {
    expect(getProjectApplicationURLs(project)).toEqual([
      'https://www.example.com',
      'https://staging.example.com',
      'https://my-app.vercel.app',
    ]);
  });

  it('adds the domains of the locales', () => {
    const applicationURLs = getProjectApplicationURLs({
      configuration: {
        editor: { applicationURL: 'https://example.com' },
        analytics: { domains: ['example.cn', 'https://example.jp'] },
      },
    });

    expect(applicationURLs).toEqual([
      'https://example.com',
      'https://example.cn',
      'https://example.jp',
    ]);
    expect(isFromProjectDomain('https://www.example.cn', applicationURLs)).toBe(
      true
    );
    expect(isFromProjectDomain('https://other.cn', applicationURLs)).toBe(
      false
    );
  });

  it('removes duplicates and missing URLs', () => {
    expect(
      getProjectApplicationURLs({
        environments: [preview, preview, empty, withURL('')],
      })
    ).toEqual(['https://my-app.vercel.app']);
    expect(getProjectApplicationURLs({})).toEqual([]);
  });
});

describe('getEnvironmentApplicationURL', () => {
  it('prefers the environment, then the project', () => {
    expect(getEnvironmentApplicationURL(project, preview)).toBe(
      'https://my-app.vercel.app'
    );
    expect(getEnvironmentApplicationURL(project, empty)).toBe(
      'https://www.example.com'
    );
    expect(getEnvironmentApplicationURL(project)).toBe(
      'https://www.example.com'
    );
  });

  it('reads production from the project first', () => {
    const production = { isDefault: true, ...withURL('https://old.com') };

    expect(getEnvironmentApplicationURL(project, production)).toBe(
      'https://www.example.com'
    );
    expect(getEnvironmentApplicationURL({}, production)).toBe(
      'https://old.com'
    );
  });
});

describe('isFromProjectDomain', () => {
  it('accepts the domains of the environments only', () => {
    const applicationURLs = getProjectApplicationURLs(project);

    expect(
      isFromProjectDomain('https://my-app.vercel.app', applicationURLs)
    ).toBe(true);
    expect(isFromProjectDomain('https://fr.example.com', applicationURLs)).toBe(
      true
    );
    expect(
      isFromProjectDomain('https://other.vercel.app', applicationURLs)
    ).toBe(false);
    expect(isFromProjectDomain(undefined, applicationURLs)).toBe(false);
  });
});

describe('getOriginDomain', () => {
  it('names the domain of public pages only', () => {
    expect(getOriginDomain('https://www.example.cn')).toBe('example.cn');
    expect(getOriginDomain('https://fr.example.com')).toBe('fr.example.com');

    for (const origin of [
      undefined,
      'null',
      'http://localhost:3000',
      'http://192.168.1.10:3000',
      'http://[::1]:3000',
    ]) {
      expect(getOriginDomain(origin)).toBeUndefined();
    }
  });
});

describe('findSiteApplication', () => {
  it('finds the environment with the most precise domain', () => {
    expect(
      findSiteApplication(project, 'https://staging.example.com/a')?.environment
    ).toBe(staging);
    expect(
      findSiteApplication(project, 'https://my-app.vercel.app')?.environment
    ).toBe(preview);
    expect(findSiteApplication(project, 'https://fr.example.com')).toEqual({
      applicationURL: 'https://www.example.com',
      environment: null,
    });
    expect(findSiteApplication(project, 'https://other.com')).toBeNull();
  });

  it('finds an application by any of its URLs', () => {
    const severalURLs = {
      configuration: {
        editor: {
          applicationURL: 'https://example.com',
          otherApplicationURLs: ['https://example.cn'],
        },
      },
    };

    expect(findSiteApplication(severalURLs, 'https://www.example.cn')).toEqual({
      applicationURL: 'https://example.cn',
      environment: null,
    });
    expect(
      isFromProjectDomain(
        'https://example.app',
        getProjectApplicationURLs(severalURLs)
      )
    ).toBe(false);
  });

  it('prefers production on the same domain', () => {
    const sameDomain = { ...withURL('https://example.com') };

    expect(
      findSiteApplication(
        { ...project, environments: [sameDomain] },
        'https://example.com'
      )?.environment
    ).toBeNull();
  });
});
