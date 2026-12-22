import { describe, expect, it } from 'bun:test';
import { parseSync } from 'vite';
import type { QualifiedEntrySpecifiers } from './dictionaryChunks';
import type { EstreeNode } from './estreeImports';
import {
  buildReadPreloads,
  collectDynamicReads,
  MAX_PRELOADED_VARIANTS,
  REGISTER_READ_IDENTIFIER,
  selectPreloadedReads,
} from './intlayerPreloadReadsPlugin';

/** Entry point of a variant group, in one locale. */
const createVariantEntry = (
  variantIds: string[]
): QualifiedEntrySpecifiers => ({
  __intlayerQualifierTypes: ['variant'],
  en: Object.fromEntries(
    variantIds.map((variantId) => [variantId, `./${variantId}/en.json`])
  ),
});

const entryBySpecifier: Record<string, QualifiedEntrySpecifiers> = {
  './changelog.mjs': {
    __intlayerQualifierTypes: ['item'],
    en: { 1: './changelog/1/en.json' },
  },
  './hero.mjs': createVariantEntry(['default', 'promo']),
  './product.mjs': createVariantEntry([
    'pro%0020plan',
    'category=a%0026b&id=1',
  ]),
  './campaign.mjs': createVariantEntry(
    Array.from(
      { length: MAX_PRELOADED_VARIANTS + 1 },
      (_, id) => `campaign${id}`
    )
  ),
};

/** Preloads built for a module reading through `binding`. */
const getPreloads = (body: string, binding = 'svelte-intlayer'): string[] => {
  const code = [
    "import changelog from './changelog.mjs';",
    "import hero from './hero.mjs';",
    "import home from './home.mjs';",
    "import product from './product.mjs';",
    "import campaign from './campaign.mjs';",
    `import { useDictionaryDynamic as useIntlayer } from '${binding}';`,
    body,
  ].join('\n');

  return buildReadPreloads(
    selectPreloadedReads(
      collectDynamicReads(
        code,
        parseSync('module.js', code).program as unknown as EstreeNode
      ),
      (specifier) => entryBySpecifier[specifier]
    )
  );
};

describe('buildReadPreloads', () => {
  it('preloads a whole collection and its metadata index', () => {
    expect(
      getPreloads(
        "const read = () => { useIntlayer(changelog, 'changelog'); useIntlayer(changelog, 'changelog', { metadataOnly: true }); };"
      )
    ).toEqual([
      `${REGISTER_READ_IDENTIFIER}(import.meta.url, changelog, "changelog");`,
      `${REGISTER_READ_IDENTIFIER}(import.meta.url, changelog, "changelog", { metadataOnly: true });`,
    ]);
  });

  it('preloads the default variant when the selector is only known at run time', () => {
    expect(
      getPreloads("useIntlayer(hero, 'hero', () => ({ variant }));")
    ).toEqual([`${REGISTER_READ_IDENTIFIER}(import.meta.url, hero, "hero");`]);
  });

  it('preloads every variant of a small group without a default one', () => {
    expect(
      getPreloads("useIntlayer(product, 'product', () => ({ variant }));")
    ).toEqual([
      `${REGISTER_READ_IDENTIFIER}(import.meta.url, product, "product", {"variant":"pro plan"});`,
      `${REGISTER_READ_IDENTIFIER}(import.meta.url, product, "product", {"variant":{"category":"a&b","id":"1"}});`,
    ]);
  });

  it('loads no variant of a large group without a default one', () => {
    expect(
      getPreloads("useIntlayer(campaign, 'campaign', () => ({ variant }));")
    ).toEqual([]);
  });

  it('never loads a whole collection for one unknown item', () => {
    expect(
      getPreloads("useIntlayer(changelog, 'changelog', { item: itemId });")
    ).toEqual([]);
  });

  it('leaves plain dictionaries to the entry point preload', () => {
    expect(getPreloads("useIntlayer(home, 'home');")).toEqual([]);
  });

  it('covers Solid, not React', () => {
    const read = "useIntlayer(hero, 'hero');";

    expect(getPreloads(read, 'solid-intlayer')).toHaveLength(1);
    expect(getPreloads(read, 'react-intlayer')).toEqual([]);
  });
});
