import { EventEmitter } from 'node:events';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { FlagAPI } from '@intlayer/api';
import type { IntlayerConfig } from '@intlayer/types/config';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { getFlags } = vi.hoisted(() => ({ getFlags: vi.fn() }));

vi.mock('@intlayer/api', () => ({
  getIntlayerAPIProxy: () => ({ flag: { getFlags } }),
}));

const { createLiveFlagSync } = await import('./liveFlags');

let baseDir: string;

const getConfiguration = () =>
  ({
    system: {
      baseDir,
      mainDir: join(baseDir, '.intlayer', 'main'),
      flagsDir: join(baseDir, '.intlayer', 'flag'),
    },
    build: { outputFormat: ['esm'] },
    log: { mode: 'disabled' },
    flags: {
      beta: { type: 'boolean' },
      layout: { type: 'string', values: ['grid', 'list'] },
    },
  }) as unknown as IntlayerConfig;

/** Request and response doubles recording what the server writes. */
const createExchange = (url: string) => {
  const request = Object.assign(new EventEmitter(), { url });
  const response = {
    writeHead: vi.fn(),
    write: vi.fn(),
    end: vi.fn(),
  };

  return {
    request: request as unknown as IncomingMessage,
    response: response as unknown as ServerResponse & typeof response,
    close: () => request.emit('close'),
  };
};

const readValuesFile = async () =>
  JSON.parse(
    await readFile(join(baseDir, '.intlayer', 'flag', 'flags.json'), 'utf8')
  );

beforeEach(async () => {
  baseDir = await mkdtemp(join(tmpdir(), 'intlayer-live-flags-'));
});

afterEach(async () => {
  await rm(baseDir, { recursive: true, force: true });
});

describe('createLiveFlagSync', () => {
  it('writes the CMS values first at start', async () => {
    getFlags.mockResolvedValue({
      data: [{ key: 'layout', value: 'list' }],
    });
    const liveFlagSync = createLiveFlagSync(getConfiguration());

    await liveFlagSync.start({ pullFromBackend: true });
    liveFlagSync.stop();

    expect(liveFlagSync.getValues()).toEqual({ beta: false, layout: 'list' });
    // Only the CMS values: the defaults stay in the configuration
    expect(await readValuesFile()).toEqual({ layout: 'list' });
  });

  it('serves the file values when the CMS cannot be reached', async () => {
    getFlags.mockRejectedValue(new Error('offline'));
    const liveFlagSync = createLiveFlagSync(getConfiguration());

    await liveFlagSync.start({ pullFromBackend: true });
    liveFlagSync.stop();

    expect(liveFlagSync.getValues()).toEqual({ beta: false, layout: 'grid' });
  });

  it('streams a CMS change to the open event streams', async () => {
    const liveFlagSync = createLiveFlagSync(getConfiguration());
    await liveFlagSync.start({ pullFromBackend: false });

    const { request, response, close } = createExchange('/flags/events');

    expect(liveFlagSync.handleRequest(request, response)).toBe(true);
    expect(response.write).toHaveBeenLastCalledWith(
      'data: {"beta":false,"layout":"grid"}\n\n'
    );

    await liveFlagSync.applyFlagChange({
      key: 'beta',
      value: true,
    } as FlagAPI);

    expect(response.write).toHaveBeenLastCalledWith(
      'data: {"beta":true,"layout":"grid"}\n\n'
    );
    expect(await readValuesFile()).toEqual({ beta: true });

    close();
    await liveFlagSync.applyFlagChange({
      key: 'beta',
      value: false,
    } as FlagAPI);

    expect(response.write).toHaveBeenCalledTimes(2);
    liveFlagSync.stop();
  });

  it('ignores the flags that are not declared and the invalid values', async () => {
    const liveFlagSync = createLiveFlagSync(getConfiguration());
    await liveFlagSync.start({ pullFromBackend: false });

    await liveFlagSync.applyFlagChange({
      key: 'removed',
      value: true,
    } as FlagAPI);
    await liveFlagSync.applyFlagChange({
      key: 'layout',
      value: 'table',
    } as FlagAPI);
    liveFlagSync.stop();

    expect(liveFlagSync.getValues()).toEqual({ beta: false, layout: 'grid' });
  });

  it('answers GET /flags and leaves the other paths alone', async () => {
    const liveFlagSync = createLiveFlagSync(getConfiguration());
    await liveFlagSync.start({ pullFromBackend: false });
    liveFlagSync.stop();

    const flagsExchange = createExchange('/flags?cache=1');
    const otherExchange = createExchange('/dictionaries');

    expect(
      liveFlagSync.handleRequest(flagsExchange.request, flagsExchange.response)
    ).toBe(true);
    expect(flagsExchange.response.end).toHaveBeenCalledWith(
      '{"beta":false,"layout":"grid"}'
    );
    expect(
      liveFlagSync.handleRequest(otherExchange.request, otherExchange.response)
    ).toBe(false);
  });
});
