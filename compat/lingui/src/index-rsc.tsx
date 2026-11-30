import type { TransProps } from '@lingui/react';
import { getI18n, TransNoContext } from './server';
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
