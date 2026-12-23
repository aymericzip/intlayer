import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { existsSync, readFileSync, utimesSync } from 'node:fs';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { FlagAPI } from '@intlayer/api';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import { createLiveServerState } from './liveServerState';
import {
  createLiveBootFile,
  readStudioSnapshot,
  writeStudioSnapshot,
} from './liveSnapshot';

let directory: string;
let configuration: IntlayerConfig;

const studioHome: Dictionary = {
  key: 'home',
  id: 'remote-1',
  content: {
    title: {
      nodeType: 'translation',
      translation: { en: 'Studio title', fr: 'Titre Studio' },
    },
  },
};

beforeEach(async () => {
  directory = await mkdtemp(join(tmpdir(), 'intlayer-live-snapshot-'));
  const dictionariesDir = join(directory, 'dictionary');
  const unmergedDictionariesDir = join(directory, 'unmerged_dictionary');
  await mkdir(dictionariesDir);
  await mkdir(unmergedDictionariesDir);

  for (const key of ['home', 'about']) {
    await writeFile(
      join(dictionariesDir, `${key}.json`),
      JSON.stringify({ key, revision: 'build', content: { title: 'Build' } })
    );
  }

  configuration = {
    system: { dictionariesDir, unmergedDictionariesDir },
    internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
    dictionary: {},
    log: { mode: 'disabled' },
  } as unknown as IntlayerConfig;
});

afterEach(() => rm(directory, { recursive: true, force: true }));

describe('createLiveBootFile', () => {
  it('holds the changed dictionaries only, in every locale', async () => {
    const liveServerState = createLiveServerState(configuration);
    liveServerState.applyRemoteDictionaries([studioHome]);

    const bootFile = await createLiveBootFile(configuration, liveServerState);
    const snapshot = JSON.parse(readFileSync(bootFile!.path, 'utf-8'));

    expect(snapshot.tag).toBe(liveServerState.getTag());
    expect(snapshot.state).toEqual(liveServerState.getState());
    expect(snapshot.dictionaries).toEqual([
      {
        key: 'home',
        locale: 'en',
        revision: snapshot.state.dictionaries.home,
        content: { title: 'Studio title' },
      },
      {
        key: 'home',
        locale: 'fr',
        revision: snapshot.state.dictionaries.home,
        content: { title: 'Titre Studio' },
      },
    ]);

    bootFile!.remove();

    expect(existsSync(bootFile!.path)).toBe(false);
  });
});

describe('Studio snapshot', () => {
  const flags = [{ key: 'beta', value: true }] as unknown as FlagAPI[];

  it('gives the next run the content Studio had', async () => {
    const snapshotPath = join(directory, 'data', 'live.json');
    const previousState = createLiveServerState(configuration);
    previousState.replaceRemoteDictionaries([studioHome]);

    await writeStudioSnapshot(snapshotPath, {
      dictionaries: previousState.getRemoteDictionaries(),
      flags,
    });

    const snapshot = readStudioSnapshot(
      snapshotPath,
      configuration.system.dictionariesDir
    );
    const nextState = createLiveServerState(configuration);
    nextState.replaceRemoteDictionaries(snapshot!.dictionaries);

    expect(snapshot?.flags).toEqual(flags);
    expect(nextState.getState()).toEqual(previousState.getState());

    // Studio answers: the dictionary deleted meanwhile is gone
    nextState.replaceRemoteDictionaries([]);

    expect(nextState.getState().dictionaries?.home).toBe('build');
  });

  it('ignores a snapshot older than the build, invalid or missing', async () => {
    const snapshotPath = join(directory, 'live.json');
    const { dictionariesDir } = configuration.system;

    expect(readStudioSnapshot(snapshotPath, dictionariesDir)).toBeUndefined();

    await writeStudioSnapshot(snapshotPath, { dictionaries: [], flags });
    const nextBuild = new Date(Date.now() + 60_000);
    utimesSync(dictionariesDir, nextBuild, nextBuild);

    expect(readStudioSnapshot(snapshotPath, dictionariesDir)).toBeUndefined();

    await writeFile(snapshotPath, '{"version":1');

    expect(readStudioSnapshot(snapshotPath, dictionariesDir)).toBeUndefined();
  });
});
