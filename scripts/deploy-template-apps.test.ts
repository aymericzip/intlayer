import { describe, expect, mock, test } from 'bun:test';
import {
  deployTemplateApps,
  formatDeploySummary,
  isServedAsLatest,
  parseDeployHooks,
  triggerDeployHooks,
  waitForLatest,
} from './deploy-template-apps.ts';

const hookUrl =
  'https://api.cloudflare.com/client/v4/workers/builds/deploy_hooks/hook_test';

/** Builds a fetch double answering every request with the given response. */
const respondWith = (createResponse: () => Response) =>
  mock(async (_url: string, _options: RequestInit) => createResponse());

describe('parseDeployHooks', () => {
  test('reads names with spaces, skips blank lines and comments', () => {
    expect(
      parseDeployHooks(
        `# templates\n\nvite react app ${hookUrl}\r\n  ${hookUrl}/second  \n`
      )
    ).toEqual([
      { name: 'vite react app', url: hookUrl },
      { name: 'template 4', url: `${hookUrl}/second` },
    ]);
    expect(parseDeployHooks()).toEqual([]);
  });

  test('rejects lines without an https URL and never quotes them', () => {
    const insecureLine = 'astro http://api.cloudflare.com/secret-token';
    expect(() => parseDeployHooks(`astro ${hookUrl}\n${insecureLine}`)).toThrow(
      'line 2 must end with an https deploy hook URL'
    );
    try {
      parseDeployHooks(insecureLine);
    } catch (error) {
      expect(String(error)).not.toContain('secret-token');
    }
    expect(() => parseDeployHooks('astro')).toThrow('line 1');
  });
});

describe('isServedAsLatest', () => {
  const packageVersion = { name: '@intlayer/core', version: '9.0.0' };

  test('requests the install metadata the way npm escapes scoped names', async () => {
    const fetchRequest = respondWith(() =>
      Response.json({ 'dist-tags': { latest: '9.0.0' } })
    );
    expect(
      await isServedAsLatest(packageVersion, {
        registryUrl: 'https://registry.test',
        fetchRequest,
      })
    ).toBe(true);

    const [url, options] = fetchRequest.mock.calls[0]!;
    expect(url).toBe('https://registry.test/@intlayer%2fcore');
    expect(new Headers(options.headers).get('Accept')).toStartWith(
      'application/vnd.npm.install-v1+json'
    );
  });

  test.each([
    [
      'an older latest',
      () => Response.json({ 'dist-tags': { latest: '8.9.9' } }),
    ],
    ['missing dist-tags', () => Response.json({})],
    ['a registry error', () => new Response('down', { status: 503 })],
  ])('is false for %s', async (_label, createResponse) => {
    expect(
      await isServedAsLatest(packageVersion, {
        fetchRequest: respondWith(createResponse),
      })
    ).toBe(false);
  });

  test('is false when the request throws', async () => {
    const fetchRequest = mock(async () => {
      throw new Error('offline');
    });
    expect(await isServedAsLatest(packageVersion, { fetchRequest })).toBe(
      false
    );
  });
});

describe('waitForLatest', () => {
  const packages = [
    { name: 'intlayer', version: '9.0.0' },
    { name: 'react-intlayer', version: '9.0.0' },
  ];

  test('rechecks only pending packages until all are served', async () => {
    const servedAfterAttempt: Record<string, number> = {
      intlayer: 1,
      'react-intlayer': 3,
    };
    const attempts: Record<string, number> = {};
    const checkLatest = mock(async ({ name }: { name: string }) => {
      attempts[name] = (attempts[name] ?? 0) + 1;
      return attempts[name] >= servedAfterAttempt[name]!;
    });
    const wait = mock(async (_milliseconds: number) => {});

    await waitForLatest({
      packages,
      checkLatest,
      wait,
      retryDelayMilliseconds: 5,
    });

    expect(attempts).toEqual({ intlayer: 1, 'react-intlayer': 3 });
    expect(wait.mock.calls).toEqual([[5], [5]]);
  });

  test('throws with the packages still pending after the last attempt', async () => {
    const wait = mock(async (_milliseconds: number) => {});
    await expect(
      waitForLatest({
        packages,
        maxAttempts: 2,
        checkLatest: async ({ name }) => name === 'intlayer',
        wait,
      })
    ).rejects.toThrow('older latest for: react-intlayer');
    expect(wait).toHaveBeenCalledTimes(1);
  });
});

describe('triggerDeployHooks', () => {
  test('posts every hook and reports its build', async () => {
    const fetchRequest = respondWith(() =>
      Response.json({ success: true, result: { build_uuid: 'build_1' } })
    );
    const results = await triggerDeployHooks(
      [{ name: 'astro', url: hookUrl }],
      fetchRequest
    );

    expect(results).toEqual([
      { name: 'astro', succeeded: true, detail: 'build build_1' },
    ]);
    const [url, options] = fetchRequest.mock.calls[0]!;
    expect(url).toBe(hookUrl);
    expect(options.method).toBe('POST');
  });

  test('reports a build that was already queued', async () => {
    const fetchRequest = respondWith(() =>
      Response.json({ result: { build_uuid: 'build_1', already_exists: true } })
    );

    expect(
      await triggerDeployHooks([{ name: 'astro', url: hookUrl }], fetchRequest)
    ).toEqual([
      {
        name: 'astro',
        succeeded: true,
        detail: 'build build_1 (already queued)',
      },
    ]);
  });

  test('reports refused and failed requests without stopping the others', async () => {
    const fetchRequest = mock(async (url: string) => {
      if (url.includes('refused')) return new Response('', { status: 404 });
      if (url.includes('offline')) throw new Error('offline');
      return new Response('not json', { status: 201 });
    });
    const results = await triggerDeployHooks(
      [
        { name: 'refused', url: `${hookUrl}/refused` },
        { name: 'offline', url: `${hookUrl}/offline` },
        { name: 'accepted', url: hookUrl },
      ],
      fetchRequest
    );

    expect(results).toEqual([
      { name: 'refused', succeeded: false, detail: 'HTTP 404' },
      { name: 'offline', succeeded: false, detail: 'offline' },
      { name: 'accepted', succeeded: true, detail: 'build unknown' },
    ]);
  });
});

describe('deployTemplateApps', () => {
  const hooks = [{ name: 'astro', url: hookUrl }];
  const packages = [{ name: 'intlayer', version: '9.0.0' }];

  test('waits for latest, then triggers the hooks', async () => {
    const order: string[] = [];
    const fetchRequest = mock(async () => {
      order.push('deploy');
      return Response.json({ result: { build_uuid: 'build_1' } });
    });

    const results = await deployTemplateApps({
      hooks,
      version: '9.0.0',
      getPackages: () => packages,
      checkLatest: async () => {
        order.push('check');
        return true;
      },
      fetchRequest,
    });

    expect(order).toEqual(['check', 'deploy']);
    expect(results).toHaveLength(1);
  });

  test.each([
    ['no hook is configured', [], '9.0.0'],
    ['the release is a prerelease', hooks, '9.0.0-canary.1'],
  ])('does nothing when %s', async (_label, configuredHooks, version) => {
    const getPackages = mock(() => packages);
    const fetchRequest = mock(async () => Response.json({}));

    expect(
      await deployTemplateApps({
        hooks: configuredHooks,
        version,
        getPackages,
        fetchRequest,
      })
    ).toEqual([]);
    expect(getPackages).not.toHaveBeenCalled();
    expect(fetchRequest).not.toHaveBeenCalled();
  });
});

describe('formatDeploySummary', () => {
  test('lists every template result', () => {
    expect(
      formatDeploySummary('9.0.0', [
        { name: 'astro', succeeded: true, detail: 'build build_1' },
        { name: 'nuxt 4', succeeded: false, detail: 'HTTP 404' },
      ])
    ).toBe(
      [
        '### Template apps redeployed for 9.0.0',
        '',
        '| Template | Result |',
        '| --- | --- |',
        '| astro | ✅ build build_1 |',
        '| nuxt 4 | ❌ HTTP 404 |',
        '',
      ].join('\n')
    );
  });
});
