import { describe, expect, it } from 'bun:test';
import {
  getCatalogNamespaces,
  getIsNestedCatalog,
  setCatalogNamespace,
} from './catalogNamespaces';

describe('getCatalogNamespaces', () => {
  const catalog = {
    $schema: 'https://example.com/schema.json',
    home: { title: 'Home' },
    about: { title: 'About' },
  };

  it('reads one dictionary per first key', () => {
    expect(getCatalogNamespaces(catalog, true)).toEqual({
      home: { title: 'Home' },
      about: { title: 'About' },
    });
  });

  it('reads a file that is not split as one namespace', () => {
    expect(getCatalogNamespaces(catalog, false)).toEqual({
      '': { home: { title: 'Home' }, about: { title: 'About' } },
    });
  });

  it('groups flat ids by their prefix', () => {
    expect(
      getCatalogNamespaces(
        {
          'home.title': 'Home',
          'home.hero.cta': 'Start',
          'about.title': 'About',
          banner: 'Sale',
        },
        'key-prefix'
      )
    ).toEqual({
      home: { title: 'Home', 'hero.cta': 'Start' },
      about: { title: 'About' },
      banner: 'Sale',
    });
  });

  it('keeps nested namespaces of a key-prefix catalog', () => {
    expect(
      getCatalogNamespaces({ home: { title: 'Home' } }, 'key-prefix')
    ).toEqual({ home: { title: 'Home' } });
  });

  it('keeps a scalar and a dotted id sharing a prefix', () => {
    expect(
      getCatalogNamespaces(
        { home: 'Home', 'home.title': 'Title' },
        'key-prefix'
      )
    ).toEqual({ home: 'Home', 'home.title': 'Title' });
  });
});

describe('getCatalogNamespaces: groups of flat ids', () => {
  it('groups ids whose prefix is a property of every object', () => {
    expect(
      getCatalogNamespaces(
        { 'constructor.title': 'Title', 'toString.label': 'Label' },
        'key-prefix'
      )
    ).toEqual({
      constructor: { title: 'Title' },
      toString: { label: 'Label' },
    });
  });

  it('leaves the nested objects of the catalog as they are', () => {
    const catalog = {
      home: { title: 'Home' },
      'home.first': '1',
      'home.second': '2',
    };

    expect(getCatalogNamespaces(catalog, 'key-prefix')).toEqual({
      home: { title: 'Home', first: '1', second: '2' },
    });
    expect(catalog.home).toEqual({ title: 'Home' });
  });
});

describe('getIsNestedCatalog', () => {
  it.each([
    [{ 'home.title': 'Home' }, false],
    [{ home: { title: 'Home' } }, true],
    [{ title: 'Home' }, undefined],
    [{ $schema: 'x' }, undefined],
  ])('tells the shape of %j', (catalog, expected) => {
    expect(getIsNestedCatalog(catalog)).toBe(expected);
  });
});

describe('setCatalogNamespace', () => {
  it('replaces one dictionary of a split file, in place', () => {
    const catalog = { home: { title: 'Home' }, about: { title: 'About' } };

    const next = setCatalogNamespace(catalog, 'home', { title: 'Hi' }, true);

    expect(next).toEqual({ home: { title: 'Hi' }, about: { title: 'About' } });
    expect(Object.keys(next)).toEqual(['home', 'about']);
  });

  it('removes a namespace', () => {
    expect(
      setCatalogNamespace({ home: {}, about: {} }, 'home', undefined, true)
    ).toEqual({ about: {} });
  });

  it('replaces a file that is not split, keeping its schema', () => {
    expect(
      setCatalogNamespace(
        { $schema: 'x', title: 'Old', extra: 'Gone' },
        '',
        { title: 'New' },
        false
      )
    ).toEqual({ $schema: 'x', title: 'New' });
  });

  it('writes flat ids back as flat ids', () => {
    const catalog = {
      'home.title': 'Home',
      'home.cta': 'Start',
      'about.title': 'About',
    };

    expect(
      setCatalogNamespace(catalog, 'home', { title: 'Hi' }, 'key-prefix')
    ).toEqual({ 'about.title': 'About', 'home.title': 'Hi' });
  });

  it('keeps the place of the ids that stay', () => {
    const next = setCatalogNamespace(
      { 'about.title': 'About', 'home.title': 'Home', 'zoo.title': 'Zoo' },
      'home',
      { title: 'Hi' },
      'key-prefix'
    );

    expect(Object.keys(next)).toEqual([
      'about.title',
      'home.title',
      'zoo.title',
    ]);
  });

  it('writes nested namespaces back as objects', () => {
    expect(
      setCatalogNamespace(
        { home: { title: 'Home' }, about: { title: 'About' } },
        'home',
        { title: 'Hi' },
        'key-prefix'
      )
    ).toEqual({ home: { title: 'Hi' }, about: { title: 'About' } });
  });

  it('follows the default shape when the catalog does not tell', () => {
    expect(
      setCatalogNamespace({}, 'home', { title: 'Hi' }, 'key-prefix', true)
    ).toEqual({ home: { title: 'Hi' } });
    expect(
      setCatalogNamespace({}, 'home', { title: 'Hi' }, 'key-prefix')
    ).toEqual({ 'home.title': 'Hi' });
  });

  it('writes a scalar namespace under its own id', () => {
    expect(
      setCatalogNamespace(
        { 'home.title': 'Home' },
        'banner',
        'Sale',
        'key-prefix'
      )
    ).toEqual({ 'home.title': 'Home', banner: 'Sale' });
  });

  it('round-trips each mode', () => {
    const catalogs = [
      [{ home: { title: 'Home' }, about: { title: 'About' } }, true],
      [{ 'home.title': 'Home', 'about.title': 'About' }, 'key-prefix'],
      [{ title: 'Home' }, false],
    ] as const;

    for (const [catalog, splitKeys] of catalogs) {
      const namespaces = getCatalogNamespaces(catalog, splitKeys);
      const rebuilt = Object.entries(namespaces).reduce(
        (current, [namespace, content]) =>
          setCatalogNamespace(current, namespace, content, splitKeys),
        catalog as Record<string, unknown>
      );

      expect(rebuilt).toEqual(catalog);
    }
  });
});
