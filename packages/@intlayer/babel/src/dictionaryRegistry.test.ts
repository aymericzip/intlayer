import { describe, expect, it, onTestFinished } from 'bun:test';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  type CallerDescriptor,
  I18NEXT_CALLERS,
  NEXT_I18NEXT_CALLERS,
  LINGUI_CALLERS,
  REACT_I18NEXT_CALLERS,
  SVELTE_I18N_CALLERS,
  VUE_I18N_CALLERS,
} from '@intlayer/config/callers';
import type { Dictionary } from '@intlayer/types/dictionary';
import { resolveDictionaryRegistryKeys } from './dictionaryRegistry';
import { createPruneContext } from './pruneContext';
import { analyzeFieldUsageInFile } from './transformers';

const createDictionary = (key: string, content: unknown = {}): Dictionary =>
  ({ key, content }) as Dictionary;

const DICTIONARIES: Dictionary[] = [
  createDictionary('home', { title: 'Home' }),
  createDictionary('about', { title: 'About' }),
  createDictionary('common', { save: 'Save' }),
  createDictionary('lazy', { title: 'Lazy' }),
  createDictionary('remote', { title: 'Remote' }),
];

const DICTIONARY_MODE_MAP = {
  home: 'static',
  about: 'static',
  common: 'static',
  lazy: 'dynamic',
  remote: 'fetch',
} as const;

/** Analyses one file and resolves the registry keys of the build. */
const resolveKeysOf = async (
  filePath: string,
  code: string,
  compatCallers: CallerDescriptor[],
  dictionaries: Dictionary[] = DICTIONARIES
): Promise<string[]> => {
  const pruneContext = createPruneContext();
  await analyzeFieldUsageInFile(filePath, code, pruneContext, compatCallers);

  return resolveDictionaryRegistryKeys({
    compatCallers,
    registryUsage: pruneContext.dictionaryRegistryUsage,
    dictionaries,
    dictionaryModeMap: DICTIONARY_MODE_MAP,
  });
};

const EVERY_STATIC_KEY = ['about', 'common', 'home'];

describe('resolveDictionaryRegistryKeys', () => {
  it('keeps only the dictionary a static svelte-i18n call names', async () => {
    const keys = await resolveKeysOf(
      '/app/src/Home.svelte',
      `<script lang="ts">
  import { _ } from '@intlayer/svelte-i18n';
</script>

<h1>{$_('home.title')}</h1>
<p>{$_({ id: 'home.description' })}</p>`,
      SVELTE_I18N_CALLERS
    );

    expect(keys).toEqual(['home']);
  });

  it('keeps the full registry for a concatenated Svelte namespace', async () => {
    const keys = await resolveKeysOf(
      '/app/src/Home.svelte',
      `<script>import { _ } from 'svelte-i18n';</script>
      <p>{$_('home' + suffix + '.title')}</p>`,
      SVELTE_I18N_CALLERS
    );
    expect(keys).toEqual(EVERY_STATIC_KEY);
  });

  it('keeps template fields alongside script reads of the same Svelte dictionary', async () => {
    const context = createPruneContext();
    await analyzeFieldUsageInFile(
      '/app/src/Home.svelte',
      `<script>import { _ } from 'svelte-i18n';</script>
      <p>{$_('home.title')}</p>`,
      context,
      SVELTE_I18N_CALLERS
    );
    expect(context.dictionaryKeyToFieldUsageMap.get('home')).toBe('all');
    expect(context.dictionariesSkippingFieldRename.has('home')).toBe(true);
  });

  it('keeps every static dictionary for a dynamic id', async () => {
    const keys = await resolveKeysOf(
      '/app/src/Home.svelte',
      `<script lang="ts">
  import { _ } from '@intlayer/svelte-i18n';
  let { messageId } = $props();
</script>

<h1>{$_(messageId)}</h1>`,
      SVELTE_I18N_CALLERS
    );

    expect(keys).toEqual(EVERY_STATIC_KEY);
  });

  it('keeps every static dictionary for an id naming no dictionary', async () => {
    const keys = await resolveKeysOf(
      '/app/src/Home.svelte',
      `<script>
  import { _ } from 'svelte-i18n';
</script>

<h1>{$_('greeting')}</h1>`,
      SVELTE_I18N_CALLERS
    );

    expect(keys).toEqual(EVERY_STATIC_KEY);
  });

  it('never pulls dynamic or fetch dictionaries in, unless a call names them', async () => {
    const dynamicIdKeys = await resolveKeysOf(
      '/app/src/Home.svelte',
      `<script>
  import { _ } from 'svelte-i18n';
  export let id;
</script>
{$_(id)}`,
      SVELTE_I18N_CALLERS
    );
    expect(dynamicIdKeys).not.toContain('lazy');
    expect(dynamicIdKeys).not.toContain('remote');

    const namedKeys = await resolveKeysOf(
      '/app/src/Home.svelte',
      `<script>
  import { _ } from 'svelte-i18n';
</script>
{$_('lazy.title')}`,
      SVELTE_I18N_CALLERS
    );
    expect(namedKeys).toEqual(['lazy']);
  });

  it('reads the getFixedT namespace, through a constant and a t() prefix', async () => {
    const directoryPath = mkdtempSync(join(tmpdir(), 'intlayer-registry-'));
    onTestFinished(() =>
      rmSync(directoryPath, { recursive: true, force: true })
    );
    writeFileSync(
      join(directoryPath, 'namespaces.ts'),
      "// export const HOME_NAMESPACE = 'about';\nexport const HOME_NAMESPACE = 'home';\n"
    );

    const keys = await resolveKeysOf(
      join(directoryPath, 'page.ts'),
      `import i18next from 'i18next';
import { HOME_NAMESPACE } from './namespaces';

const t = i18next.getFixedT(null, HOME_NAMESPACE);
t('title');
t('common:save');`,
      I18NEXT_CALLERS
    );

    expect(keys).toEqual(['common', 'home']);
  });

  it('keeps the prefixes of i18next instance and named translation calls', async () => {
    for (const code of [
      "import i18n from 'i18next'; i18n.t('common:save');",
      "import { t as translate } from '@intlayer/i18next'; translate('common:save');",
      "import { exists } from 'i18next'; exists('save', { ns: 'common' });",
    ]) {
      expect(
        await resolveKeysOf('/app/src/page.ts', code, I18NEXT_CALLERS)
      ).toEqual(['common']);
    }
  });

  it('follows the i18next instance exported by a local module', async () => {
    const directoryPath = mkdtempSync(join(tmpdir(), 'intlayer-registry-'));
    onTestFinished(() =>
      rmSync(directoryPath, { recursive: true, force: true })
    );
    writeFileSync(
      join(directoryPath, 'translator.ts'),
      "import i18next from 'i18next';\nexport default i18next;\n"
    );
    writeFileSync(join(directoryPath, 'client.ts'), 'export default {};\n');

    const resolvePageKeys = (importSource: string) =>
      resolveKeysOf(
        join(directoryPath, 'page.ts'),
        `import instance from '${importSource}'; instance.t('common:save');`,
        I18NEXT_CALLERS
      );

    expect(await resolvePageKeys('./translator')).toEqual(['common']);
    expect(await resolvePageKeys('@/i18n')).toEqual(['common']);
    // Unrelated objects with a `t` method
    expect(await resolvePageKeys('./client')).toEqual([]);
    expect(await resolvePageKeys('some-i18n-package')).toEqual([]);
  });

  it('retains the registry for an unknown i18next prefix', async () => {
    const keys = await resolveKeysOf(
      '/app/src/page.ts',
      "import i18n from 'i18next'; i18n.t(message);",
      I18NEXT_CALLERS
    );
    expect(keys).toEqual(EVERY_STATIC_KEY);
  });

  it('follows prefixed keys from an awaited translator and explicit ns options', async () => {
    const keys = await resolveKeysOf(
      '/app/src/page.ts',
      `import { getT } from 'next-i18next/server';
      const { t: translate } = await getT('home');
      translate('common:save');`,
      NEXT_I18NEXT_CALLERS
    );
    expect(keys).toEqual(['common', 'home']);

    const withOptions = await resolveKeysOf(
      '/app/src/page.ts',
      `import { getFixedT } from 'i18next';
      const translate = getFixedT(null, 'home');
      translate('save', { ns: 'common' });`,
      I18NEXT_CALLERS
    );
    expect(withOptions).toEqual(['common', 'home']);
  });

  it('keeps every namespace sharing an import with a non-literal call', async () => {
    const keys = await resolveKeysOf(
      '/app/src/page.ts',
      `import { useTranslation } from 'react-i18next';
      const namespace = 'common';
      useTranslation('home');
      useTranslation(namespace);`,
      REACT_I18NEXT_CALLERS
    );
    expect(keys).toEqual(['common', 'home']);
  });

  it('keeps every static dictionary for a dynamic getFixedT namespace', async () => {
    const keys = await resolveKeysOf(
      '/app/src/page.ts',
      `import i18next from 'i18next';
export const translate = (namespace) => i18next.getFixedT(null, namespace);`,
      I18NEXT_CALLERS
    );

    expect(keys).toEqual(EVERY_STATIC_KEY);
  });

  it('follows i18next nesting into another dictionary', async () => {
    const keys = await resolveKeysOf(
      '/app/src/page.ts',
      `import i18next from 'i18next';
const t = i18next.getFixedT(null, 'home');`,
      I18NEXT_CALLERS,
      [
        createDictionary('home', { title: 'Home - $t(common:save)' }),
        ...DICTIONARIES.slice(1),
      ]
    );

    expect(keys).toEqual(['common', 'home']);
  });

  it('keeps every static dictionary for nesting built at runtime', async () => {
    const keys = await resolveKeysOf(
      '/app/src/page.ts',
      `import i18next from 'i18next';
const t = i18next.getFixedT(null, 'home');`,
      I18NEXT_CALLERS,
      [
        createDictionary('home', { title: '$t({{target}})' }),
        ...DICTIONARIES.slice(1),
      ]
    );

    expect(keys).toEqual(EVERY_STATIC_KEY);
  });

  it('leaves rewritten react-i18next calls out, but keeps the namespace <Trans> reads', async () => {
    const rewrittenKeys = await resolveKeysOf(
      '/app/src/Page.tsx',
      `import { useTranslation } from 'react-i18next';
export const Page = () => {
  const { t } = useTranslation('home');
  return t('title');
};`,
      [...REACT_I18NEXT_CALLERS, ...I18NEXT_CALLERS]
    );
    expect(rewrittenKeys).toEqual([]);

    const transKeys = await resolveKeysOf(
      '/app/src/Page.tsx',
      `import { Trans, useTranslation } from 'react-i18next';
export const Page = () => {
  const { t } = useTranslation('home');
  return <Trans t={t} i18nKey="title" />;
};`,
      [...REACT_I18NEXT_CALLERS, ...I18NEXT_CALLERS]
    );
    expect(transKeys).toEqual(['home']);
  });

  it('keeps every static dictionary for a root-scope translator', async () => {
    const keys = await resolveKeysOf(
      '/app/src/Page.tsx',
      `import { useTranslation } from 'react-i18next';
export const Page = () => {
  const { t } = useTranslation();
  return t('home.title');
};`,
      REACT_I18NEXT_CALLERS
    );

    expect(keys).toEqual(EVERY_STATIC_KEY);
  });

  it('keeps the catalog lingui falls back to', async () => {
    const keys = await resolveKeysOf(
      '/app/src/Page.tsx',
      `import { useLingui } from '@lingui/react';
export const Page = () => {
  const { _ } = useLingui();
  return _('home.title');
};`,
      LINGUI_CALLERS,
      [...DICTIONARIES, createDictionary('messages')]
    );

    expect(keys).toEqual(['home', 'messages']);
  });

  it('keeps every static dictionary for libraries reading it from templates', async () => {
    const keys = await resolveKeysOf(
      '/app/src/main.ts',
      "import { createI18n } from 'vue-i18n';\ncreateI18n({});",
      VUE_I18N_CALLERS
    );

    expect(keys).toEqual(EVERY_STATIC_KEY);
  });
});
