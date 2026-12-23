import type { CallerDescriptor } from '../types';

/**
 * next-i18next App Router entry points — `@intlayer/next-i18next` compat
 * adapter. The root `useTranslation` / `Trans` are shared with react-i18next
 * (see `REACT_I18NEXT_CALLERS`); these are the `/server` and `/client`
 * subpaths.
 *
 * Mirrors `compat/next-i18next/src/plugin/index.ts`.
 */
export const NEXT_I18NEXT_CALLERS: CallerDescriptor[] = [
  {
    // const { t } = await getT('home', { keyPrefix: 'hero' })
    callerName: 'getT',
    library: 'next-i18next',
    importSources: ['next-i18next/server', '@intlayer/next-i18next/server'],
    namespaceSources: [{ from: 'argument', index: 0 }],
    keyPrefixSources: [
      { from: 'option', argumentIndex: 1, property: 'keyPrefix' },
    ],
    translationFunction: 'destructured-t',
    namespaceSeparator: ':',
    // A bare getT() reads `defaultNS`.
    allowRootScope: true,
  },
  {
    callerName: 'useT',
    library: 'next-i18next',
    importSources: ['next-i18next/client', '@intlayer/next-i18next/client'],
    namespaceSources: [{ from: 'argument', index: 0 }],
    keyPrefixSources: [
      { from: 'option', argumentIndex: 1, property: 'keyPrefix' },
    ],
    translationFunction: 'destructured-t',
    namespaceSeparator: ':',
    allowRootScope: true,
    staticReplacement: 'useDictionary',
    dynamicReplacement: 'useDictionaryDynamic',
  },
  {
    // <Trans ns="home" i18nKey="richText" />, from the client subpath
    callerName: 'Trans',
    library: 'next-i18next',
    importSources: ['next-i18next/client', '@intlayer/next-i18next/client'],
    jsxIdAttribute: 'i18nKey',
    jsxNamespaceAttribute: 'ns',
    namespaceSources: [],
    namespaceSeparator: ':',
    translationFunction: 'self',
  },
];
