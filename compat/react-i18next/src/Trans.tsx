'use client';

import type { ReactElement } from 'react';
import {
  type CompatTransProps,
  renderTrans,
  type TransTranslate,
  type TypedTrans,
} from './transRendering';
import { useTranslationLoose } from './useTranslation';

/**
 * Drop-in for react-i18next's `<Trans>`.
 *
 * Supports `values` interpolation, `count` plural resolution, `context`,
 * `defaults`, and component interpolation through the `components` prop
 * (object or array form) or numbered tags mapped onto JSX children, nested
 * tags included. Without `defaults`, the children serve as the default
 * message, and as the key when there is no `i18nKey`. A `t` prop, from
 * `useTranslation()`, gives its namespace and key prefix, as in react-i18next.
 *
 * Interpolated values render as text: tag-shaped text in a value is never
 * turned into an element, as with react-i18next.
 *
 * @example
 * ```tsx
 * <Trans i18nKey="richText" components={{ bold: <strong /> }} />
 * <Trans i18nKey="hello" count={2} values={{ name: 'John' }}>
 *   Hello <b>{'{{name}}'}</b>
 * </Trans>
 * ```
 */
export const Trans = function Trans<Key extends string = string>({
  i18nKey,
  ns,
  values,
  count,
  context,
  defaults,
  components,
  tOptions,
  t: translateFromProps,
  children,
}: CompatTransProps<Key>): ReactElement {
  const { t: contextTranslate } = useTranslationLoose(
    Array.isArray(ns) ? ns[0] : ns
  );
  // As in react-i18next, a `t` prop wins: it carries the namespace and key
  // prefix of its `useTranslation()`
  const t =
    (translateFromProps as unknown as typeof contextTranslate | undefined) ??
    contextTranslate;

  return renderTrans(
    {
      i18nKey,
      values,
      count,
      context,
      defaults,
      components,
      tOptions,
      children,
    },
    t as unknown as TransTranslate
  );
} as TypedTrans;
