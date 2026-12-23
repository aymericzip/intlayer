import type { ReactElement } from 'react';
import { getI18n } from './globalI18n';
import {
  type CompatTransProps,
  renderTrans,
  type TransTranslate,
  type TypedTrans,
} from './transRendering';

/** `react-i18next/TransWithoutContext`. */
export { nodesToString } from './nodesToString';

/**
 * Drop-in for `Trans` of `react-i18next/TransWithoutContext`: the `t` prop,
 * or the `i18n` prop, or the registered instance translates, never a React
 * context. It renders in Server Components, as upstream: pass the `t` of
 * `getT()` (next-i18next) or of `i18next.getFixedT()`.
 *
 * @example
 * ```tsx
 * const { t } = await getT('home');
 * return <Trans t={t} i18nKey="rich" components={{ bold: <strong /> }} />;
 * ```
 */
export const Trans = (({
  t: translateFromProps,
  i18n: instanceFromProps,
  ...props
}: CompatTransProps): ReactElement => {
  const instance = instanceFromProps ?? getI18n();
  const translate =
    (translateFromProps as unknown as TransTranslate | undefined) ??
    (instance
      ? (instance.t.bind(instance) as unknown as TransTranslate)
      : undefined);

  // Without any `t`, upstream renders the children untranslated
  if (!translate) return renderTrans(props, (key) => key);

  return renderTrans(props, translate);
}) as TypedTrans;
