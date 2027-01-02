import { describe, expect, it, vi } from 'bun:test';
import {
  getRequestedLocale,
  toAwaitableContent,
  withRequestedLocale,
} from './awaitableContent';

describe('toAwaitableContent', () => {
  it('reads fields through the wrapper', () => {
    const content = { title: 'Hello', nested: { label: 'Nested' } };
    const awaitable = toAwaitableContent(content);

    expect(awaitable.title).toBe('Hello');
    expect(awaitable.nested).toBe(content.nested);
    expect(Object.keys(awaitable)).toEqual(['title', 'nested']);
    expect<unknown>({ ...awaitable }).toEqual(content);
    expect(JSON.stringify(awaitable)).toBe(JSON.stringify(content));
  });

  it('resolves to the unwrapped content when awaited', async () => {
    const content = { title: 'Hello' };
    const awaitedContent = await toAwaitableContent(content);

    expect(awaitedContent).toBe(content);
    expect('then' in awaitedContent).toBe(false);
  });

  it('resolves to the loaded content when a loader is given', async () => {
    const content = { title: 'Hello' };
    const loadedContent = { title: 'Bonjour' };
    const loadContent = vi.fn(async () => loadedContent);

    const awaitable = toAwaitableContent(content, loadContent);

    expect(awaitable.title).toBe('Hello');
    expect(loadContent).not.toHaveBeenCalled();
    await expect(awaitable).resolves.toBe(loadedContent);
    expect(loadContent).toHaveBeenCalledTimes(1);
  });

  it('propagates a rejected load', async () => {
    const awaitable = toAwaitableContent({ title: 'Hello' }, async () => {
      throw new Error('dynamic usage');
    });

    await expect(awaitable).rejects.toThrow('dynamic usage');
  });

  it('returns the same wrapper for the same content', () => {
    const content = { title: 'Hello' };

    expect(toAwaitableContent(content)).toBe(toAwaitableContent(content));
  });

  it('never shares a deferred wrapper between reads', () => {
    const content = { title: 'Hello' };

    expect(toAwaitableContent(content, async () => content)).not.toBe(
      toAwaitableContent(content, async () => content)
    );
  });

  it('keeps the fields React adds away from the content', () => {
    const content = { title: 'Hello' };
    const thenable = toAwaitableContent(content) as typeof content & {
      status?: string;
    };

    thenable.status = 'pending';

    expect(thenable.status).toBe('pending');
    expect(content).toEqual({ title: 'Hello' });
  });

  it('rejects React tracking on content declaring a state field', () => {
    const withValue = toAwaitableContent({ value: 'Ten' });
    const withStatus = toAwaitableContent({ status: 'Active' });
    const noop = () => {};

    expect(() => Object.assign(withValue, { status: 'pending' })).toThrow(
      'useIntlayer'
    );
    expect(() => withStatus.then(noop, noop)).toThrow('useIntlayer');
  });

  it('still awaits content declaring a state field', async () => {
    const content = { status: 'Active', value: 'Ten' };

    expect(await toAwaitableContent(content)).toBe(content);
  });

  it('keeps settled and deferred reads of the same content apart', async () => {
    const content = { title: 'Hello' };
    const loadedContent = { title: 'Bonjour' };

    const settled = toAwaitableContent(content);
    const deferred = toAwaitableContent(content, async () => loadedContent);

    expect(settled).not.toBe(deferred);
    await expect(settled).resolves.toBe(content);
    await expect(deferred).resolves.toBe(loadedContent);
  });

  it('keeps arrays recognisable', () => {
    const awaitable = toAwaitableContent(['a', 'b']);

    expect(Array.isArray(awaitable)).toBe(true);
    expect(awaitable.map((item) => item.toUpperCase())).toEqual(['A', 'B']);
  });

  it('leaves primitives, null and content with a `then` field unwrapped', () => {
    // oxlint-disable-next-line unicorn/no-thenable -- a content field named `then`
    const contentWithThen = { then: 'Then' };

    expect(toAwaitableContent('Hello')).toBe('Hello');
    expect(toAwaitableContent(null)).toBeNull();
    expect<unknown>(toAwaitableContent(contentWithThen)).toBe(contentWithThen);
  });
});

describe('getRequestedLocale', () => {
  it('reads a locale or the locale of a selector', () => {
    expect(getRequestedLocale('fr')).toBe('fr');
    expect(getRequestedLocale({ item: 1, locale: 'fr' })).toBe('fr');
    expect(getRequestedLocale({ item: 1 })).toBeUndefined();
    expect(getRequestedLocale(undefined)).toBeUndefined();
  });
});

describe('withRequestedLocale', () => {
  it('sets the locale of a selector or replaces the locale', () => {
    expect<string>(withRequestedLocale(undefined, 'fr')).toBe('fr');
    expect<string>(withRequestedLocale('en', 'fr')).toBe('fr');
    expect<unknown>(withRequestedLocale({ item: 1 }, 'fr')).toEqual({
      item: 1,
      locale: 'fr',
    });
  });
});
