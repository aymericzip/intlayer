import type { i18n, TFunction } from 'i18next';
import * as React from 'react';
import { useTranslationLoose } from './useTranslation';

export { getDefaults, setDefaults } from './defaults';
export { nodesToString } from './nodesToString';

// Context
export const I18nContext = React.createContext<{ i18n: i18n }>({
  i18n: null as unknown as i18n,
});

export interface TranslationProps {
  children: (
    t: TFunction,
    options: { i18n: i18n; lng: string },
    ready: boolean
  ) => React.ReactNode;
  ns?: string | string[];
  keyPrefix?: string;
}

// Translation Render-Prop Component
export const Translation = ({
  children,
  ns,
  keyPrefix,
}: TranslationProps): React.ReactElement => {
  const { t, i18n } = useTranslationLoose(ns, { keyPrefix });
  return children(
    t as unknown as TFunction,
    { i18n: i18n as unknown as i18n, lng: i18n.language },
    true
  ) as React.ReactElement;
};

// SSR Stubs
export const useSSR = (
  _initialI18nStore: unknown,
  _initialLanguage: string
): void => {};

export const withSSR = () => {
  const Hoc = <P extends object>(
    WrappedComponent: React.ComponentType<P>
  ): React.ComponentType<P> => {
    const Component = (props: P) => <WrappedComponent {...props} />;
    const ExtendedComponent = Component as typeof Component & {
      getInitialProps: (ctx: unknown) => Promise<Record<string, unknown>>;
    };
    ExtendedComponent.getInitialProps = async (_ctx: unknown) => ({});
    return ExtendedComponent;
  };
  return Hoc;
};

export const composeInitialProps =
  (_ForComponent: unknown) => async (_ctx: unknown) => ({});

export const getInitialProps = () => ({
  initialI18nStore: {},
  initialLanguage: 'en',
});
