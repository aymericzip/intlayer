import type { Dictionary } from '@intlayer/types/dictionary';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import type { TransProps } from '@lingui/react';
import {
  useDictionary as readDictionary,
  useDictionaryDynamic as readDynamicDictionary,
} from 'react-intlayer/server';
import { createBoundLinguiContext } from './createBoundLinguiContext';
import { getI18n, TransNoContext } from './server';
import type { DynamicDictionaryEntry } from './useDictionaryDynamic';
export * from './core';
export type {
  TransProps,
  TransRenderCallbackOrComponent,
  TransRenderProps,
} from '@lingui/react';

/** Reads the context initialized by setI18n for this server render. */
export const useLingui = () => {
  const context = getI18n();
  if (!context)
    throw new Error(
      "You tried to use `useLingui` in a Server Component, but i18n instance for RSC hasn't been setup.\nMake sure to call `setI18n` in the root of your page."
    );
  return context;
};

/** Renders a message using the request's Lingui context. */
export const Trans = (props: TransProps) => {
  const context = getI18n();
  if (!context)
    throw new Error(
      "You tried to use `Trans` in Server Component, but i18n instance for RSC hasn't been setup.\nMake sure to call `setI18n` in the root of your page."
    );
  return <TransNoContext {...props} lingui={context} />;
};

/** Resolves the compiler's statically imported dictionaries for this request. */
export const useDictionary = (...dictionaries: Dictionary[]) => {
  const request = useLingui();
  const locale = request.i18n.locale as LocalesValues;
  return createBoundLinguiContext(
    locale,
    Object.fromEntries(
      dictionaries.map((dictionary) => [
        dictionary.key,
        readDictionary(dictionary, locale),
      ])
    ),
    request
  );
};

/** Suspends until the optimized call's dictionaries are available in the request locale. */
export const useDictionaryDynamic = (...entries: DynamicDictionaryEntry[]) => {
  const request = useLingui();
  const locale = request.i18n.locale as LocalesValues;
  return createBoundLinguiContext(
    locale,
    Object.fromEntries(
      entries.map(([loaders, key]) => [
        key,
        readDynamicDictionary(loaders, key, locale),
      ])
    ),
    request
  );
};

export const TransDictionary = ({
  dictionary,
  ...props
}: TransProps & { dictionary: Dictionary }) => (
  <TransNoContext {...props} lingui={useDictionary(dictionary)} />
);

export const TransDictionaryDynamic = ({
  dictionary,
  ...props
}: TransProps & { dictionary: DynamicDictionaryEntry }) => (
  <TransNoContext {...props} lingui={useDictionaryDynamic(dictionary)} />
);
