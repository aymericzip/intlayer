import { describe, expect, it, vi } from 'bun:test';
import { runInNewContext } from 'node:vm';
import type {
  CustomIntlayerConfig,
  LogFunctions,
} from '@intlayer/types/config';
import * as Locales from '@intlayer/types/locales';
import {
  buildConfigurationFields,
  pauseConfigurationValidation,
} from './buildConfigurationFields';
import { authSchema } from './configurationSchema';
import { validateConfiguration } from './validateConfiguration';

describe('Configuration Validation', () => {
  it('should log an error for invalid configuration (empty locales)', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    buildConfigurationFields({
      internationalization: { locales: [] }, // Invalid: min(1)
    } as any);

    await vi.waitFor(() =>
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining(
          'internationalization.locales: Too small: expected array to have >=1 items'
        )
      )
    );
    consoleSpy.mockRestore();
  });

  it('should log an error for invalid configuration (wrong type)', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    buildConfigurationFields({
      editor: { port: 'not-a-number' }, // Invalid type
    } as any);

    await vi.waitFor(() =>
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining(
          'editor.port: Invalid input: expected number, received string'
        )
      )
    );
    consoleSpy.mockRestore();
  });

  it('reports a v9 system folder replaced by system.dir', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    buildConfigurationFields({
      system: { mainDir: '.intlayer/main' },
    } as unknown as CustomIntlayerConfig);

    await vi.waitFor(() =>
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('system.mainDir: Replaced by `system.dir`')
      )
    );
    consoleSpy.mockRestore();
  });

  it('should use logFunctions.error if provided', async () => {
    const errorSpy = vi.fn();

    buildConfigurationFields(
      {
        internationalization: { strictMode: 'invalid-mode' }, // Invalid enum
      } as any,
      undefined,
      { error: errorSpy } as any
    );

    await vi.waitFor(() =>
      expect(errorSpy).toHaveBeenCalledWith(
        expect.stringContaining(
          'internationalization.strictMode: Invalid option'
        )
      )
    );
  });

  it('logs the issues of a configuration loaded several times once', async () => {
    const errorSpy = vi.fn();
    const logFunctions = { error: errorSpy } as unknown as LogFunctions;
    const portIssue = {
      editor: { port: 'not-a-number' },
    } as unknown as CustomIntlayerConfig;
    const localesIssue = {
      internationalization: { locales: [] },
    } as unknown as CustomIntlayerConfig;

    buildConfigurationFields(portIssue, undefined, logFunctions);
    await vi.waitFor(() => expect(errorSpy).toHaveBeenCalledTimes(1));

    buildConfigurationFields(portIssue, undefined, logFunctions);
    buildConfigurationFields(localesIssue, undefined, logFunctions);
    await vi.waitFor(() => expect(errorSpy).toHaveBeenCalledTimes(2));
    expect(errorSpy.mock.calls[1]?.[0]).toContain('internationalization');

    // Logged again once another result came in between.
    buildConfigurationFields(portIssue, undefined, logFunctions);
    await vi.waitFor(() => expect(errorSpy).toHaveBeenCalledTimes(3));
    expect(errorSpy.mock.calls[0]?.[0]).toContain('Invalid configuration:');
    expect(errorSpy.mock.calls[2]?.[0]).toBe(errorSpy.mock.calls[0]?.[0]);
  });

  it('reports no issue while the validation is paused', async () => {
    const errorSpy = vi.fn();
    const logFunctions = { error: errorSpy } as unknown as LogFunctions;
    const localesIssue = {
      internationalization: { locales: [] },
    } as unknown as CustomIntlayerConfig;
    const portIssue = {
      editor: { port: 'not-a-number' },
    } as unknown as CustomIntlayerConfig;

    pauseConfigurationValidation(true);
    buildConfigurationFields(localesIssue, undefined, logFunctions);
    pauseConfigurationValidation(false);
    buildConfigurationFields(portIssue, undefined, logFunctions);

    await vi.waitFor(() => expect(errorSpy).toHaveBeenCalled());
    expect(errorSpy).toHaveBeenCalledTimes(1);
    expect(errorSpy.mock.calls[0]?.[0]).toContain('editor.port');
  });

  it('should not reject when a custom error logger throws', async () => {
    const throwingLogger = vi.fn(() => {
      throw new Error('logger failure');
    });

    buildConfigurationFields(
      { editor: { port: 'not-a-number' } } as any,
      undefined,
      { error: throwingLogger } as any
    );

    // An unhandled rejection would fail the test run.
    await vi.waitFor(() => expect(throwingLogger).toHaveBeenCalled());
    await new Promise((resolve) => setTimeout(resolve, 0));
  });

  it('should report no issue for valid configuration', async () => {
    const issues = await validateConfiguration({
      internationalization: {
        locales: [Locales.ENGLISH, Locales.FRENCH],
        defaultLocale: Locales.ENGLISH,
      },
    });

    expect(issues).toEqual([]);
  });

  it('should accept a numeric, Date and ISO-string cookie expires', async () => {
    const issues = await validateConfiguration({
      routing: {
        storage: [
          { type: 'cookie', expires: 365 },
          { type: 'cookie', expires: new Date('2027-06-08T00:00:00.000Z') },
          { type: 'cookie', expires: '2027-06-08T00:00:00.000Z' },
        ],
      },
    });

    expect(issues).toEqual([]);
  });

  it('should accept a cross-realm Date for cookie expires', async () => {
    // A config file runs in a `node:vm` sandbox, so its `Date` is from another
    // realm and fails `instanceof Date`. The schema must still accept it.
    const crossRealmDate = runInNewContext(
      'new Date("2027-06-08T00:00:00.000Z")'
    ) as Date;
    expect(crossRealmDate instanceof Date).toBe(false);

    const issues = await validateConfiguration({
      routing: { storage: [{ type: 'cookie', expires: crossRealmDate }] },
    });

    expect(issues).toEqual([]);
  });

  it('should reject an invalid cookie expires string', async () => {
    const issues = await validateConfiguration({
      routing: { storage: [{ type: 'cookie', expires: 'not-a-date' }] },
    });

    expect(issues).toEqual([
      expect.objectContaining({
        path: expect.stringContaining('routing.storage'),
      }),
    ]);
  });

  it('should accept an origin as liveContent.url', async () => {
    for (const url of [
      'http://localhost:4000',
      'https://live.example.com/',
      '',
    ]) {
      expect(await validateConfiguration({ liveContent: { url } })).toEqual([]);
    }
  });

  it('should reject a liveContent.url with a path or without origin', async () => {
    for (const url of [
      '/_intlayer',
      'http://localhost:4000/_intlayer',
      '_intlayer',
      '//cdn.example.com',
    ]) {
      expect(await validateConfiguration({ liveContent: { url } })).toEqual([
        expect.objectContaining({
          path: expect.stringContaining('liveContent.url'),
        }),
      ]);
    }
  });

  it('reports invalid Studio URLs and the removed cms section', async () => {
    const issues = await validateConfiguration({
      studio: { url: 'invalid', backendURL: 'invalid' },
      cms: { enabled: true },
    });

    expect(issues.map(({ path }) => path)).toEqual([
      'studio.url',
      'studio.backendURL',
      'cms',
    ]);
    expect(issues[2]?.message).toContain('npx intlayer upgrade');
  });

  it('should reject the v9 editor keys with their new path', async () => {
    const issues = await validateConfiguration({
      editor: {
        enabled: true,
        clientId: 'client-id',
        cmsURL: 'https://cms.example.com',
        liveSync: true,
      },
    });

    expect(issues).toEqual([
      {
        path: 'editor.clientId',
        message: expect.stringContaining('`auth.clientId`'),
      },
      {
        path: 'editor.cmsURL',
        message: expect.stringContaining('`studio.url`'),
      },
      {
        path: 'editor.liveSync',
        message: expect.stringContaining('`liveContent.enabled`'),
      },
    ]);
    expect(issues[0]?.message).toContain('npx intlayer upgrade');
  });

  it('should reject the renamed liveSync section', async () => {
    expect(
      await validateConfiguration({
        liveSync: { enabled: true },
      } as Parameters<typeof validateConfiguration>[0])
    ).toEqual([
      {
        path: 'liveSync',
        message: expect.stringContaining('Renamed to `liveContent`'),
      },
    ]);
  });

  it('should reject the build options moved to content and system', async () => {
    const issues = await validateConfiguration({
      build: { codeDir: ['src'], excludedPath: [], outputFormat: ['esm'] },
    } as Parameters<typeof validateConfiguration>[0]);

    expect(issues).toEqual([
      {
        path: 'build.codeDir',
        message: expect.stringContaining('`code` of a content rule'),
      },
      {
        path: 'build.excludedPath',
        message: expect.stringContaining('`exclude` of a content rule'),
      },
      {
        path: 'build.outputFormat',
        message: expect.stringContaining('`system.outputFormat`'),
      },
    ]);
  });

  it('should reject codeDir and excludedPath in system', async () => {
    const issues = await validateConfiguration({
      system: { codeDir: ['src'], excludedPath: [], outputFormat: ['esm'] },
    } as Parameters<typeof validateConfiguration>[0]);

    expect(issues).toEqual([
      {
        path: 'system.codeDir',
        message: expect.stringContaining('`code` of a content rule'),
      },
      {
        path: 'system.excludedPath',
        message: expect.stringContaining('`exclude` of a content rule'),
      },
    ]);
  });

  describe('content rules', () => {
    it('should accept one rule or a list of rules', async () => {
      expect(
        await validateConfiguration({ content: { format: 'next-intl' } })
      ).toEqual([]);
      expect(
        await validateConfiguration({
          content: [
            {},
            {
              code: 'src/**/*.tsx',
              exclude: ['src/admin/**'],
              content: ({ fileName }: { fileName: string }) =>
                `./${fileName}.content.ts`,
              fill: { en: false, fr: './{{fileName}}.fr.content.ts' },
              key: 'shop-{{key}}',
              priority: 1,
              readOnly: true,
            },
            { content: '/src/**/*.content.*' },
            {
              content: {
                list: async () => [],
                read: async () => undefined,
                write: async () => {},
              },
            },
          ],
        })
      ).toEqual([]);
    });

    it('should accept the excluded paths of a rule', async () => {
      expect(
        await validateConfiguration({
          content: {
            code: ['src/**', '../../packages/design-system/src/**'],
            content: './{{fileName}}.content.ts',
            exclude: ['**/node_modules/**', '**/*.stories.*'],
          },
        })
      ).toEqual([]);
      expect(
        await validateConfiguration({ content: { exclude: ['generated'] } })
      ).toEqual([]);
    });

    it('should send the exclusions of code to exclude', async () => {
      const [issue] = await validateConfiguration({
        content: [{ code: ['src/**', '!src/legacy/**'] }],
      });

      expect(issue).toEqual({
        path: 'content.0.code',
        message: expect.stringContaining('`exclude` of the rule'),
      });
    });

    it('should name the unknown fields and formats', async () => {
      const issues = await validateConfiguration({
        content: [{ output: './x.json' }, { format: 'gettext' }],
      });

      expect(issues.map(({ path }) => path)).toEqual([
        'content.0.output',
        'content.1.format',
      ]);
      expect(JSON.stringify(issues)).toContain('fields of a content rule');
      expect(JSON.stringify(issues)).toContain('next-intl');
    });

    it('should require a path for a format naming a syntax only', async () => {
      const [issue] = await validateConfiguration({
        content: [{ format: 'icu' }],
      });

      expect(issue?.message).toContain('has no default path');
    });

    it('should refuse a glob as a destination', async () => {
      const [issue] = await validateConfiguration({
        content: [{ code: 'src/**', content: '/src/**/*.content.ts' }],
      });

      expect(issue?.message).toContain('cannot be a destination');
    });

    it('should tell what replaces each v9 option', async () => {
      const issues = await validateConfiguration({
        content: { contentDir: ['src'], codeDir: ['src'], watch: false },
        compiler: { output: './x.ts', noMetadata: true },
        dictionary: { fill: false },
      });

      expect(issues.map(({ path }) => path).toSorted()).toEqual([
        'compiler.noMetadata',
        'compiler.output',
        'content.0.codeDir',
        'content.0.contentDir',
        'content.0.watch',
        'dictionary.fill',
      ]);
      for (const { message } of issues) {
        expect(message).toContain('npx intlayer upgrade');
      }
    });
  });

  it('accepts several application URLs', async () => {
    expect(
      authSchema.safeParse({
        clientId: 'client-id',
        applicationURL: ['https://example.com', 'https://example.fr'],
      }).success
    ).toBe(true);
    expect(
      authSchema.safeParse({ clientId: 'client-id', applicationURL: [''] })
        .success
    ).toBe(false);
    expect(
      authSchema.safeParse({ applicationURL: ['example.com'] }).success
    ).toBe(false);
  });

  it('requires `auth.applicationURL` with a client id', async () => {
    const [issue] = await validateConfiguration({
      auth: { clientId: 'public_id' },
    });

    expect(issue?.path).toBe('auth.applicationURL');
    expect(
      await validateConfiguration({
        auth: {
          clientId: 'public_id',
          applicationURL: 'https://example.com',
        },
      })
    ).toEqual([]);
    expect(await validateConfiguration({ auth: {} })).toEqual([]);
  });
});
