import { setFlagsFromString } from 'node:v8';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import {
  collectTransformCacheWrites,
  deleteTransformCacheWrites,
  getDictionaryTransformCacheKey,
  readTransformCache,
  writeTransformCache,
} from './dictionaryTransformCache';
import type { Plugins } from './getContent';

describe('transform cache write collection', () => {
  it('reports the writes made while collecting, nested collections included', () => {
    const outerDictionary = {};
    const innerDictionary = {};

    const { result, writes } = collectTransformCacheWrites(() => {
      writeTransformCache(outerDictionary, 'en', 'outer');

      const inner = collectTransformCacheWrites(() =>
        writeTransformCache(innerDictionary, 'en', 'inner')
      );

      expect(inner.writes).toHaveLength(1);

      return 'done';
    });

    expect(result).toBe('done');
    expect(writes.map(({ cacheKey, content }) => [cacheKey, content])).toEqual([
      ['en', 'outer'],
    ]);
  });

  it('does not collect writes made outside a collection', () => {
    const dictionary = {};

    writeTransformCache(dictionary, 'en', 'value');
    const { writes } = collectTransformCacheWrites(() => undefined);

    expect(writes).toEqual([]);
  });

  it('deletes collected entries, keeping ones rewritten since', () => {
    const dictionary = {};

    const { writes } = collectTransformCacheWrites(() => {
      writeTransformCache(dictionary, 'en', 'first');
      writeTransformCache(dictionary, 'fr', 'first');
    });

    writeTransformCache(dictionary, 'fr', 'second');
    deleteTransformCacheWrites(writes);

    expect(readTransformCache(dictionary, 'en')).toEqual({ hit: false });
    expect(readTransformCache(dictionary, 'fr')).toEqual({
      hit: true,
      content: 'second',
    });
  });
});

describe('transform cache plugin scoping', () => {
  /** Distinct plugin arrays; their content never matters to the cache. */
  const createPlugins = (): Plugins[] => [{ id: 'plugin' } as Plugins];

  /**
   * Returns a function forcing a full garbage collection, on Bun
   * (`bun --bun vitest`) as on Node — where `gc` is exposed at runtime, so the
   * suite needs no `--expose-gc` flag. `undefined` when the runtime has neither.
   */
  const getGarbageCollector = (): (() => void) | undefined => {
    const bunRuntime = (
      globalThis as typeof globalThis & {
        Bun?: { gc: (force: boolean) => void };
      }
    ).Bun;

    if (bunRuntime) return () => bunRuntime.gc(true);

    try {
      setFlagsFromString('--expose-gc');
      return runInNewContext('gc') as () => void;
    } catch {
      return undefined;
    }
  };

  const garbageCollector = getGarbageCollector();

  it('keeps entries apart per plugin array', () => {
    const dictionary = {};
    const firstPlugins = createPlugins();
    const secondPlugins = createPlugins();

    writeTransformCache(dictionary, 'en_', 'first', firstPlugins);
    writeTransformCache(dictionary, 'en_', 'second', secondPlugins);

    expect(readTransformCache(dictionary, 'en_', firstPlugins)).toEqual({
      hit: true,
      content: 'first',
    });
    expect(readTransformCache(dictionary, 'en_', secondPlugins)).toEqual({
      hit: true,
      content: 'second',
    });
    expect(readTransformCache(dictionary, 'en_')).toEqual({ hit: false });
  });

  it('shares base-plugin entries across calls', () => {
    const dictionary = {};

    writeTransformCache(dictionary, 'fr_', 'base');

    expect(readTransformCache(dictionary, 'fr_')).toEqual({
      hit: true,
      content: 'base',
    });
  });

  it('deletes collected entries from the plugin array they were written for', () => {
    const dictionary = {};
    const plugins = createPlugins();

    const { writes } = collectTransformCacheWrites(() =>
      writeTransformCache(dictionary, 'en_', 'scoped', plugins)
    );

    deleteTransformCacheWrites(writes);

    expect(readTransformCache(dictionary, 'en_', plugins)).toEqual({
      hit: false,
    });
  });

  it.skipIf(!garbageCollector)(
    'releases the entries of plugin arrays that are no longer referenced',
    async () => {
      // The dictionary outlives the plugin arrays, like an unchanged dictionary
      // module surviving a dev-server re-evaluation of the framework package.
      const dictionary = {};
      const releasedPluginCount = 20;

      /** Caches one entry per discarded plugin array, keeping only weak refs. */
      const writeDiscardedEntries = (): WeakRef<object>[] =>
        Array.from({ length: releasedPluginCount }, (_, index) => {
          const content = { title: `rendered with plugin set ${index}` };

          writeTransformCache(dictionary, 'en_', content, createPlugins());

          return new WeakRef(content);
        });

      const contentReferences = writeDiscardedEntries();

      for (let attempt = 0; attempt < 5; attempt++) {
        garbageCollector?.();
        await new Promise((resolve) => setTimeout(resolve, 0));
      }

      const retainedCount = contentReferences.filter(
        (reference) => reference.deref() !== undefined
      ).length;

      // A conservative collector (Bun's) may keep a stray object alive through
      // a stale stack slot; a cache holding the entries would keep all of them.
      expect(retainedCount).toBeLessThan(releasedPluginCount / 2);
      expect(dictionary).toBeDefined();
    }
  );
});

describe('getDictionaryTransformCacheKey', () => {
  it('combines the locale and the selector only', () => {
    expect(getDictionaryTransformCacheKey('en', 'item:1')).toBe('en_item:1');
  });
});
