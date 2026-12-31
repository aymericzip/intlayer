import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import { createLiveServerState } from './liveServerState';

let directory: string;
let configuration: IntlayerConfig;

const localHome: Dictionary = {
  key: 'home',
  localId: 'home::local::src/home.content.ts',
  location: 'local',
  content: { title: 'Local title', subtitle: 'Local subtitle' },
};

const storedRemoteHome: Dictionary = {
  key: 'home',
  id: 'remote-1',
  localId: 'home::remote::remote-1',
  location: 'remote',
  priority: 1,
  content: { title: 'Title from the build' },
};

beforeEach(async () => {
  directory = await mkdtemp(join(tmpdir(), 'intlayer-live-state-'));

  const dictionariesDir = join(directory, 'dictionary');
  const unmergedDictionariesDir = join(directory, 'unmerged_dictionary');

  await mkdir(dictionariesDir);
  await mkdir(unmergedDictionariesDir);
  await writeFile(
    join(dictionariesDir, 'home.json'),
    JSON.stringify({
      key: 'home',
      revision: 'build',
      content: { title: 'Title from the build', subtitle: 'Local subtitle' },
    })
  );
  await writeFile(
    join(unmergedDictionariesDir, 'home.json'),
    JSON.stringify([localHome, storedRemoteHome])
  );

  configuration = {
    system: { dictionariesDir, unmergedDictionariesDir },
    internationalization: { locales: ['en'], defaultLocale: 'en' },
    dictionary: {},
    log: { mode: 'disabled' },
  } as unknown as IntlayerConfig;
});

afterEach(async () => {
  await rm(directory, { recursive: true, force: true });
});

describe('createLiveServerState', () => {
  it('starts from the revisions of the build', () => {
    const liveServerState = createLiveServerState(configuration);

    expect(liveServerState.getState()).toEqual({
      dictionaries: { home: 'build' },
    });
  });

  it('leaves the flags out until they are resolved: pages keep those of their build', () => {
    const liveServerState = createLiveServerState(configuration);

    expect(liveServerState.getState()).not.toHaveProperty('flags');

    liveServerState.setFlagValues({ beta: true });

    expect(liveServerState.getState().flags).toEqual({ beta: true });
  });

  it('leaves the qualified groups out: the browser reads one entry of them', async () => {
    await writeFile(
      join(configuration.system.dictionariesDir, 'hero.json'),
      JSON.stringify({
        key: 'hero',
        revision: 'group',
        qualifierTypes: ['variant'],
        content: { default: { title: 'Hero' }, promo: { title: 'Promo' } },
      })
    );

    const liveServerState = createLiveServerState(configuration);

    expect(liveServerState.getState().dictionaries).toEqual({ home: 'build' });
  });

  it('merges a CMS change with the local dictionaries, in memory', async () => {
    const liveServerState = createLiveServerState(configuration);
    const listener = vi.fn();
    liveServerState.subscribe(listener);
    const previousTag = liveServerState.getTag();

    liveServerState.applyRemoteDictionaries([
      { ...storedRemoteHome, content: { title: 'Title from the CMS' } },
    ]);

    const homeDictionary = liveServerState.getDictionary('home') as Dictionary;

    // Normalized as `intlayer build` writes it: one translation per locale
    expect(homeDictionary.content).toEqual({
      $t: {
        en: { title: 'Title from the CMS', subtitle: 'Local subtitle' },
      },
    });
    expect(homeDictionary.revision).toEqual(expect.any(String));
    expect(liveServerState.getState().dictionaries?.home).toBe(
      homeDictionary.revision
    );
    expect(liveServerState.getChangedRevisions()).toEqual({
      home: homeDictionary.revision,
    });
    expect(liveServerState.getTag()).not.toBe(previousTag);
    expect(listener).toHaveBeenCalledOnce();
    // Nothing written next to the build
    expect(await readdir(configuration.system.dictionariesDir)).toEqual([
      'home.json',
    ]);
  });

  it('keeps the local content when the CMS dictionary is deleted', () => {
    const liveServerState = createLiveServerState(configuration);

    liveServerState.removeRemoteDictionary(storedRemoteHome);

    expect(
      (liveServerState.getDictionary('home') as Dictionary).content
    ).toEqual({
      $t: { en: { title: 'Local title', subtitle: 'Local subtitle' } },
    });
  });

  it('drops the CMS dictionaries missing from a new synchronisation', () => {
    const liveServerState = createLiveServerState(configuration);
    const remoteHome = {
      ...storedRemoteHome,
      content: { title: 'Title from Studio' },
    };

    liveServerState.replaceRemoteDictionaries([remoteHome]);
    expect(liveServerState.getDictionary('home')).toMatchObject({
      content: { $t: { en: { title: 'Title from Studio' } } },
    });

    liveServerState.replaceRemoteDictionaries([]);
    expect(liveServerState.getDictionary('home')).toMatchObject({
      content: { $t: { en: { title: 'Local title' } } },
    });
  });

  it('changes the tag only when the state does', () => {
    const liveServerState = createLiveServerState(configuration);
    const listener = vi.fn();
    liveServerState.subscribe(listener);

    liveServerState.setFlagValues({ beta: true });
    const tag = liveServerState.getTag();
    liveServerState.setFlagValues({ beta: true });

    expect(liveServerState.getTag()).toBe(tag);
    expect(listener).toHaveBeenCalledOnce();
    expect(liveServerState.getState().flags).toEqual({ beta: true });
  });

  it('keeps serving while a stored dictionary is partly written', async () => {
    const liveServerState = createLiveServerState(configuration);

    await writeFile(
      join(configuration.system.unmergedDictionariesDir, 'other.json'),
      '[{"key": "oth'
    );

    liveServerState.applyRemoteDictionaries([
      { ...storedRemoteHome, content: { title: 'Title from the CMS' } },
    ]);

    expect(JSON.stringify(liveServerState.getDictionary('home'))).toContain(
      'Title from the CMS'
    );
  });
});
