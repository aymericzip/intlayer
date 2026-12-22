import { beforeEach, describe, expect, it, vi } from 'bun:test';

type ResourceSource<T> = T | (() => T);
type ResourceFetcher<TSource, TValue> = (
  source: TSource
) => TValue | Promise<TValue>;

let tracingHydration = false;
let resourceValue: unknown;
let latestResourceSource: (() => unknown) | undefined;
let latestResourceFetcher: ((source: unknown) => unknown) | undefined;

vi.mock('../solidCompat', () => ({
  isTracingHydration: () => tracingHydration,
  createAsyncValue: <TSource, TValue>(
    source: ResourceSource<TSource>,
    fetcher: ResourceFetcher<TSource, TValue>
  ) => {
    latestResourceSource =
      typeof source === 'function' ? (source as () => TSource) : () => source;
    latestResourceFetcher = fetcher as (source: unknown) => unknown;

    return () => resourceValue as TValue | undefined;
  },
  // `useLoadDynamic` tracks the value to hold the loading boundary; the
  // effect runner is a no-op here.
  trackAsyncValue: () => undefined,
}));

vi.mock('solid-js', () => ({
  // No tracking scope exists in these unit tests, so `untrack` just invokes.
  untrack: <TResult>(fn: () => TResult): TResult => fn(),
}));

const importUseLoadDynamic = async () => {
  vi.resetModules();
  return await import('./useLoadDynamic');
};

describe('useLoadDynamic', () => {
  beforeEach(() => {
    tracingHydration = false;
    resourceValue = undefined;
    latestResourceSource = undefined;
    latestResourceFetcher = undefined;
  });

  it('keeps synchronous nested access safe while the resource is pending', async () => {
    const { useLoadDynamic } = await importUseLoadDynamic();
    const content = useLoadDynamic<{
      section: { title: { value: string } };
      count: number;
      format: (value: string) => { value: string };
    }>('dictionary.en', () =>
      Promise.resolve({
        section: { title: { value: 'Loaded' } },
        count: 42,
        format: (value: string) => ({ value }),
      })
    );

    expect(content.section.title.value).toBe('');
    expect(content.format('message').value).toBe('');
    expect(Number(content.count)).toBe(0);
    expect(+content.count).toBe(0);
    expect((content.section.title as unknown as () => string)()).toBe('');
    expect(String(content.section.title)).toBe('');
    expect(latestResourceSource?.()).toBe('dictionary.en');
  });

  it('forwards property reads and calls once the resource is loaded', async () => {
    const { useLoadDynamic } = await importUseLoadDynamic();

    resourceValue = {
      section: { title: { value: 'Loaded' } },
      count: 42,
      format: (value: string) => `Formatted ${value}`,
    };

    const content = useLoadDynamic<{
      section: { title: { value: string } };
      count: number;
      format: (value: string) => string;
    }>('dictionary.en', () =>
      Promise.resolve({
        section: { title: { value: 'Ignored' } },
        count: 0,
        format: (value: string) => value,
      })
    );

    expect(content.section.title.value).toBe('Loaded');
    expect(Number(content.count)).toBe(42);
    expect(+content.count).toBe(42);
    expect(content.format('message')).toBe('Formatted message');
  });

  it('replays a call made while pending with its original arguments once loaded', async () => {
    const { useLoadDynamic } = await importUseLoadDynamic();

    type RendererModule = {
      Renderer: (props: { children: string }) => string;
    };

    const content = useLoadDynamic<RendererModule>('renderer.module', () =>
      Promise.resolve({
        Renderer: (props) => `Rendered ${props.children}`,
      })
    );

    // Solid invokes lazily loaded renderer components through the proxy with
    // their props; the call must be replayed once the chunk resolves.
    const pendingResult = content.Renderer({
      children: 'markdown',
    }) as unknown as () => string;

    // While pending, the replayed call stays synchronous-safe.
    expect(pendingResult()).toBe('');

    resourceValue = {
      Renderer: (props: { children: string }) => `Rendered ${props.children}`,
    };

    // Once loaded, the zero-arg re-invocation replays the captured props.
    expect(pendingResult()).toBe('Rendered markdown');
  });

  it('loads the initial locale again after the Solid 2 hydration trace', async () => {
    const { loadDynamicValue } = await importUseLoadDynamic();
    const key = 'hydration.en';
    tracingHydration = true;
    const trace = loadDynamicValue(key, () => new Promise<string>(() => {}));

    tracingHydration = false;
    const loaded = loadDynamicValue(key, () => Promise.resolve('Hello'));

    expect(loaded).not.toBe(trace);
    await expect(loaded).resolves.toBe('Hello');
    expect(loadDynamicValue(key, () => Promise.resolve('unused'))).toBe(
      'Hello'
    );
  });

  it('caches a pending loader promise by key', async () => {
    const { useLoadDynamic } = await importUseLoadDynamic();
    let loadCount = 0;
    const loadedValue = { key: 'dictionary' };

    useLoadDynamic('dictionary.en', () => {
      loadCount += 1;
      return Promise.resolve(loadedValue);
    });

    const firstLoad = latestResourceFetcher?.('dictionary.en');
    const secondLoad = latestResourceFetcher?.('dictionary.en');

    expect(loadCount).toBe(1);
    expect(secondLoad).toBe(firstLoad);
    await expect(firstLoad).resolves.toBe(loadedValue);
    expect(latestResourceFetcher?.('dictionary.en')).toBe(loadedValue);
  });

  it('passes dynamic key changes through the resource fetcher', async () => {
    const { useLoadDynamic } = await importUseLoadDynamic();
    let currentKey = 'dictionary.en';
    const loadKeys: string[] = [];

    useLoadDynamic(
      () => currentKey,
      (key) => {
        loadKeys.push(key);
        return Promise.resolve({ key });
      }
    );

    expect(latestResourceSource?.()).toBe('dictionary.en');
    await expect(
      latestResourceFetcher?.(latestResourceSource?.() ?? '')
    ).resolves.toEqual({ key: 'dictionary.en' });

    currentKey = 'dictionary.fr';

    expect(latestResourceSource?.()).toBe('dictionary.fr');
    await expect(
      latestResourceFetcher?.(latestResourceSource?.() ?? '')
    ).resolves.toEqual({ key: 'dictionary.fr' });
    expect(loadKeys).toEqual(['dictionary.en', 'dictionary.fr']);
  });

  it('passes structured sources to loaders and caches by cacheKey', async () => {
    const { useLoadDynamic } = await importUseLoadDynamic();
    const source = { cacheKey: 'dictionary.en', locale: 'en' };
    const loadedValue = { key: 'dictionary' };
    const loadSources: (typeof source)[] = [];

    useLoadDynamic<typeof loadedValue, typeof source>(
      source,
      (resolvedSource) => {
        loadSources.push(resolvedSource);
        return Promise.resolve(loadedValue);
      }
    );

    const firstLoad = latestResourceFetcher?.(source);
    const secondLoad = latestResourceFetcher?.({
      cacheKey: 'dictionary.en',
      locale: 'en',
    });

    expect(loadSources).toEqual([source]);
    expect(secondLoad).toBe(firstLoad);
    await expect(firstLoad).resolves.toBe(loadedValue);
  });

  it('does not permanently cache rejected loader promises', async () => {
    const { useLoadDynamic } = await importUseLoadDynamic();
    let loadCount = 0;

    useLoadDynamic('dictionary.en', () => {
      loadCount += 1;
      return Promise.reject(new Error(`load failed ${loadCount}`));
    });

    await expect(latestResourceFetcher?.('dictionary.en')).rejects.toThrow(
      'load failed 1'
    );
    await expect(latestResourceFetcher?.('dictionary.en')).rejects.toThrow(
      'load failed 2'
    );
    expect(loadCount).toBe(2);
  });
});

/**
 * `getDictionary` memoizes its transform on the object it is handed. A loadable
 * proxy is created per component and its content changes when the chunk lands,
 * so it can never be that object — `unwrapLoadable` is what hands over the
 * settled dictionary every component resolves to.
 */
describe('unwrapLoadable', () => {
  it('returns undefined while the chunk is in flight', async () => {
    const { useLoadDynamic, unwrapLoadable } = await importUseLoadDynamic();

    resourceValue = undefined;
    const pending = useLoadDynamic('pending-chunk', Promise.resolve({}));

    expect(unwrapLoadable(pending)).toBeUndefined();
  });

  it('returns the settled value once the chunk has landed', async () => {
    const { useLoadDynamic, unwrapLoadable } = await importUseLoadDynamic();

    const settled = { key: 'hero', content: { headline: 'Welcome' } };
    resourceValue = settled;

    const loadable = useLoadDynamic('settled-chunk', Promise.resolve(settled));

    expect(unwrapLoadable(loadable)).toBe(settled);
  });

  it('leaves a value that is not a loadable proxy alone', async () => {
    const { unwrapLoadable } = await importUseLoadDynamic();

    expect(unwrapLoadable({ key: 'static' })).toBeUndefined();
    expect(unwrapLoadable(undefined)).toBeUndefined();
    expect(unwrapLoadable(null)).toBeUndefined();
  });
});
