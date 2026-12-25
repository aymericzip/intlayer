import { describe, expect, it } from 'bun:test';
import { getSessionApplicationURL } from './getSessionApplicationURL';

type Session = NonNullable<Parameters<typeof getSessionApplicationURL>[0]>;

const createSession = (environment: object | null) =>
  ({
    project: {
      configuration: { editor: { applicationURL: 'https://example.com' } },
    },
    environment,
  }) as unknown as Session;

describe('getSessionApplicationURL', () => {
  it('prefers the URL of the selected environment', () => {
    expect(
      getSessionApplicationURL(
        createSession({
          isDefault: false,
          configuration: { editor: { applicationURL: 'https://staging.dev' } },
        })
      )
    ).toBe('https://staging.dev');
  });

  it('falls back to the URL of the project', () => {
    expect(getSessionApplicationURL(createSession(null))).toBe(
      'https://example.com'
    );
    expect(
      getSessionApplicationURL(
        createSession({ isDefault: false, configuration: { editor: {} } })
      )
    ).toBe('https://example.com');
    expect(getSessionApplicationURL(null)).toBeUndefined();
  });
});
