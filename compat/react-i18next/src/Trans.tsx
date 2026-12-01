'use client';

import {
  parseTaggedMessage,
  restoreTagMarkup,
  shieldTagMarkup,
  type TaggedMessageToken,
} from '@intlayer/core/messageFormat';
import type { ValidDotPathsFor } from '@intlayer/core/transpiler';
import type { DictionaryKeys } from '@intlayer/types/module_augmentation';
import type { Namespace, TOptions } from 'i18next';
import {
  cloneElement,
  Fragment,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from 'react';
import type { TransProps } from 'react-i18next';
import { getI18n } from './globalI18n';
import { useTranslationLoose } from './useTranslation';

/**
 * `<Trans>` props for a known dictionary namespace: `i18nKey` is validated
 * against the dictionary's dot-paths, matching the strength of `useIntlayer`.
 */
type TypedTransProps<N extends DictionaryKeys, P extends string> = Omit<
  TransProps<string>,
  'i18nKey' | 'ns'
> & {
  /** Dictionary namespace the `i18nKey` is validated against. */
  ns: N | readonly N[];
  /** Typed dot-path key into the `ns` dictionary. */
  i18nKey: P;
};

/**
 * Overload set for {@link Trans}: with a `ns` prop the `i18nKey` is a typed
 * dot-path of that dictionary; without one the key falls back to the default
 * namespace and stays loosely typed.
 */
type TypedTrans = {
  <N extends DictionaryKeys, P extends ValidDotPathsFor<N>>(
    props: TypedTransProps<N, P>
  ): ReactElement;
  (props: TransProps<string> & { ns?: undefined }): ReactElement;
};

type ElementWithChildren = ReactElement<{ children?: ReactNode }>;

/** react-i18next's `transKeepBasicHtmlNodesFor` default. */
const DEFAULT_KEPT_HTML_NODES: readonly string[] = ['br', 'strong', 'i', 'p'];

/** A children prop as the list react-i18next indexes numbered tags into. */
const toNodeList = (nodes: ReactNode): readonly ReactNode[] => {
  if (nodes === undefined) return [];
  return Array.isArray(nodes) ? nodes : [nodes];
};

/** HTML elements written as-is, not numbered, in the children default. */
const getKeptHtmlNodes = (): readonly string[] => {
  const reactOptions = getI18n()?.options?.react;
  if (reactOptions?.transSupportBasicHtmlNodes === false) return [];
  return reactOptions?.transKeepBasicHtmlNodesFor ?? DEFAULT_KEPT_HTML_NODES;
};

/**
 * Serializes `<Trans>` children to the message react-i18next uses as the
 * default value (and as the key when there is no `i18nKey`): elements become
 * numbered tags (`<1>…</1>`), kept HTML nodes stay named (`<br/>`), and
 * interpolation objects (`{{ name }}`) become `{{name}}` placeholders whose
 * value is collected into `collectedValues`.
 *
 * Text children are shielded like values: dynamic text never turns into tags.
 */
const nodesToString = (
  nodes: ReactNode,
  keptHtmlNodes: readonly string[],
  collectedValues: Record<string, unknown>
): string =>
  toNodeList(nodes)
    .map((node, nodeIndex) => {
      if (typeof node === 'string') return shieldTagMarkup(node);

      if (isValidElement(node)) {
        const { props, type } = node as ElementWithChildren;
        const propsCount = Object.keys(props).length;
        const isKeptHtmlNode =
          typeof type === 'string' && keptHtmlNodes.includes(type);
        const { children } = props;

        if (!children && isKeptHtmlNode && propsCount === 0) {
          return `<${type}/>`;
        }
        if (!children) return `<${nodeIndex}></${nodeIndex}>`;
        if (
          isKeptHtmlNode &&
          propsCount === 1 &&
          typeof children === 'string'
        ) {
          return `<${type}>${shieldTagMarkup(children)}</${type}>`;
        }

        return `<${nodeIndex}>${nodesToString(children, keptHtmlNodes, collectedValues)}</${nodeIndex}>`;
      }

      // Interpolation object: `{{ name }}`, optionally `{{ date, format }}`
      if (node !== null && typeof node === 'object' && !Array.isArray(node)) {
        const { format, ...interpolation } = node as unknown as Record<
          string,
          unknown
        >;
        const valueNames = Object.keys(interpolation);
        if (valueNames.length !== 1) return '';

        const [valueName] = valueNames as [string];
        collectedValues[valueName] = shieldTagMarkup(interpolation[valueName]);
        return format ? `{{${valueName}, ${format}}}` : `{{${valueName}}}`;
      }

      return '';
    })
    .join('');

/**
 * Renders parsed message tokens to React nodes.
 *
 * - A named tag maps to the `components` object.
 * - A numbered tag (`<1>…</1>`) indexes into the nodes of its level: the
 *   `components` array or the children at the top, then the children of the
 *   element it is nested in, as react-i18next does.
 * - Any other lowercase tag renders as that HTML element.
 */
const renderTokens = (
  tokens: TaggedMessageToken[],
  levelNodes: readonly ReactNode[],
  namedComponents: Record<string, ReactNode> | undefined
): ReactNode[] =>
  tokens.map((token, tokenIndex) => {
    // Text tokens come back from the parser with shielded markup restored
    if (typeof token === 'string') return token;

    const isNumberedTag = /^\d+$/.test(token.tag);
    const matchedNode =
      namedComponents?.[token.tag] ??
      (isNumberedTag ? levelNodes[Number(token.tag)] : undefined);

    if (isValidElement(matchedNode)) {
      const element = matchedNode as ElementWithChildren;

      if (token.children.length === 0) {
        return cloneElement(element, { key: tokenIndex });
      }

      return cloneElement(
        element,
        { key: tokenIndex },
        ...renderTokens(
          token.children,
          toNodeList(element.props.children),
          namedComponents
        )
      );
    }

    const renderedChildren = renderTokens(
      token.children,
      levelNodes,
      namedComponents
    );

    if (!isNumberedTag && /^[a-z][\w-]*$/.test(token.tag)) {
      const HtmlTag = token.tag as keyof React.JSX.IntrinsicElements;

      // Void elements (`<br/>`) must not receive children
      return renderedChildren.length === 0 ? (
        <HtmlTag key={tokenIndex} />
      ) : (
        <HtmlTag key={tokenIndex}>{renderedChildren}</HtmlTag>
      );
    }

    // Unknown tag: render its content unwrapped
    return <Fragment key={tokenIndex}>{renderedChildren}</Fragment>;
  });

/**
 * Drop-in for react-i18next's `<Trans>`.
 *
 * Supports `values` interpolation, `count` plural resolution, `context`,
 * `defaults`, and component interpolation through the `components` prop
 * (object or array form) or numbered tags mapped onto JSX children, nested
 * tags included. Without `defaults`, the children serve as the default
 * message, and as the key when there is no `i18nKey`.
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
export const Trans = function Trans<
  Key extends string = string,
  Ns extends Namespace = Namespace,
>({
  i18nKey,
  ns,
  values,
  count,
  context,
  defaults,
  components,
  tOptions,
  children,
}: TransProps<Key, Ns>): React.ReactElement {
  const { t } = useTranslationLoose(Array.isArray(ns) ? ns[0] : ns);

  const childrenValues: Record<string, unknown> = {};
  const childrenMessage = nodesToString(
    children,
    getKeptHtmlNodes(),
    childrenValues
  );

  const translateOptions = {
    ...((tOptions ?? {}) as TOptions),
    ...childrenValues,
    ...(shieldTagMarkup(values ?? {}) as Record<string, unknown>),
  } as TOptions;
  if (translateOptions.replace) {
    translateOptions.replace = shieldTagMarkup(
      translateOptions.replace
    ) as never;
  }
  if (count !== undefined) translateOptions.count = count;
  if (context !== undefined) translateOptions.context = context;

  const defaultValue =
    (typeof defaults === 'string' ? defaults : undefined) ??
    (childrenMessage || undefined) ??
    translateOptions.defaultValue;
  if (defaultValue !== undefined) translateOptions.defaultValue = defaultValue;

  const key =
    (i18nKey as string | undefined) ?? restoreTagMarkup(childrenMessage);
  const message = key ? t(key, translateOptions) : (defaultValue ?? '');

  if (typeof message !== 'string') {
    return <>{children ?? message}</>;
  }

  const tokens = parseTaggedMessage(message);

  if (!components && tokens.every((token) => typeof token === 'string')) {
    return <>{restoreTagMarkup(message)}</>;
  }

  return (
    <>
      {renderTokens(
        tokens,
        Array.isArray(components) ? components : toNodeList(children),
        Array.isArray(components)
          ? undefined
          : (components as Record<string, ReactNode> | undefined)
      )}
    </>
  );
} as TypedTrans;
