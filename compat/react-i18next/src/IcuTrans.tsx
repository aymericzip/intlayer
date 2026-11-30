'use client';

import type { TOptions } from 'i18next';
import {
  type ComponentType,
  createElement,
  Fragment,
  type ReactNode,
} from 'react';
import type {
  IcuTrans as UpstreamIcuTrans,
  IcuTransWithoutContext as UpstreamIcuTransWithoutContext,
} from 'react-i18next';
import { getI18n } from './globalI18n';
import { HTML_ENTITIES } from './htmlEntities';
import { useTranslationLoose } from './useTranslation';

/** One `content` entry: the element a numbered tag `<n>` renders. */
type ContentDeclaration = {
  type: string | ComponentType<Record<string, unknown>>;
  props?: { children?: unknown; [prop: string]: unknown };
};

type IcuTransProps = Parameters<typeof UpstreamIcuTransWithoutContext>[0];

/** An open numbered tag being filled while the translation is read. */
type OpenTag = {
  tagNumber: number;
  children: ReactNode[];
  declaration: ContentDeclaration;
  declarations: readonly ContentDeclaration[];
};

const ENTITY_PATTERN = /&(?:#(\d+)|#x([0-9a-fA-F]+)|[A-Za-z][A-Za-z0-9]*);/g;

/** The character of a code point, or the entity itself when out of range. */
const decodeCodePoint = (entity: string, codePoint: number): string =>
  codePoint <= 0x10ffff ? String.fromCodePoint(codePoint) : entity;

/** Decodes numeric (`&#39;`, `&#x2F;`) and named (`&amp;`) HTML entities. */
const decodeHtmlEntities = (text: string): string =>
  text.replace(
    ENTITY_PATTERN,
    (entity, decimal: string | undefined, hexadecimal: string | undefined) => {
      if (decimal) return decodeCodePoint(entity, Number.parseInt(decimal, 10));
      if (hexadecimal) {
        return decodeCodePoint(entity, Number.parseInt(hexadecimal, 16));
      }
      const name = entity.slice(1, -1);
      return Object.hasOwn(HTML_ENTITIES, name) ? HTML_ENTITIES[name]! : entity;
    }
  );

/** Creates the element of a closed tag from its declaration. */
const renderDeclaration = (
  { type, props = {} }: ContentDeclaration,
  children: ReactNode[]
): ReactNode => {
  if (Array.isArray(props.children)) {
    const { children: _nestedDeclarations, ...ownProps } = props;
    return createElement(type, ownProps, ...children);
  }
  return createElement(type, props, ...children);
};

/**
 * Renders a translation, mapping each numbered tag `<n>…</n>` to
 * `declarations[n]`; a declaration whose `props.children` is an array
 * declares the tags nested in it. Only exact `<n>` / `</n>` tags are read, a
 * tag without declaration stays literal text.
 *
 * @throws On an unexpected, mismatched or unclosed tag.
 */
const renderTranslation = (
  translation: string,
  declarations: readonly ContentDeclaration[]
): ReactNode[] => {
  const result: ReactNode[] = [];
  const openTags: OpenTag[] = [];
  const literalTagNumbers = new Set<number>();
  let text = '';

  const getTarget = (): ReactNode[] => openTags.at(-1)?.children ?? result;

  const flushText = () => {
    if (text) getTarget().push(decodeHtmlEntities(text));
    text = '';
  };

  const getCurrentDeclarations = (): readonly ContentDeclaration[] => {
    const parent = openTags.at(-1);
    if (!parent) return declarations;

    const nested = parent.declaration.props?.children;
    return Array.isArray(nested)
      ? (nested as ContentDeclaration[])
      : parent.declarations;
  };

  let position = 0;
  while (position < translation.length) {
    const rest = translation.slice(position);
    const tag = translation[position] === '<' && rest.match(/^<(\/?)(\d+)>/);

    if (!tag) {
      text += translation[position];
      position += 1;
      continue;
    }

    flushText();
    position += tag[0].length;
    const tagNumber = Number.parseInt(tag[2]!, 10);

    if (!tag[1]) {
      const currentDeclarations = getCurrentDeclarations();
      const declaration = currentDeclarations[tagNumber];

      if (!declaration) {
        literalTagNumbers.add(tagNumber);
        getTarget().push(`<${tagNumber}>`);
        continue;
      }

      openTags.push({
        tagNumber,
        children: [],
        declaration,
        declarations: currentDeclarations,
      });
      continue;
    }

    if (literalTagNumbers.has(tagNumber)) {
      literalTagNumbers.delete(tagNumber);
      getTarget().push(`</${tagNumber}>`);
      continue;
    }

    const openTag = openTags.pop();
    if (!openTag || openTag.tagNumber !== tagNumber) {
      throw new Error(`Unexpected closing tag </${tagNumber}>`);
    }
    getTarget().push(renderDeclaration(openTag.declaration, openTag.children));
  }

  flushText();
  if (openTags.length > 0) {
    throw new Error(`Unclosed tag <${openTags.at(-1)!.tagNumber}>`);
  }

  return result;
};

/**
 * Drop-in for react-i18next's `IcuTransWithoutContext`: translates
 * `i18nKey` (falling back to `defaultTranslation`) with `values`, then maps
 * its numbered tags (`<0>…</0>`) to the `content` declarations.
 *
 * @example
 * ```tsx
 * <IcuTransWithoutContext
 *   i18nKey="welcome"
 *   defaultTranslation="Hello <0>{name}</0>"
 *   content={[{ type: 'strong' }]}
 *   values={{ name: 'Ann' }}
 * />
 * ```
 */
export const IcuTransWithoutContext: typeof UpstreamIcuTransWithoutContext = ({
  i18nKey,
  defaultTranslation,
  content,
  ns,
  values = {},
  i18n: i18nFromProps,
  t: tFromProps,
}: IcuTransProps) => {
  const i18n = i18nFromProps ?? getI18n();
  const translate = (tFromProps ??
    i18n?.t?.bind(i18n) ??
    ((key: string) => key)) as (key: string, options: TOptions) => unknown;
  const namespaces =
    ns ??
    (i18n?.options?.defaultNS as string | string[] | undefined) ??
    'translation';

  const translation = String(
    translate(i18nKey || defaultTranslation, {
      defaultValue: defaultTranslation,
      ...(i18n?.options?.interpolation?.defaultVariables as
        | Record<string, unknown>
        | undefined),
      ...values,
      // Values are escaped so their markup is never read as tags, then
      // decoded with the surrounding text.
      interpolation: { escapeValue: true },
      ns: namespaces,
    })
  );

  try {
    return createElement(
      Fragment,
      null,
      ...renderTranslation(
        translation,
        (content ?? []) as readonly ContentDeclaration[]
      )
    );
  } catch {
    // Malformed tags: the translation is shown as written, like upstream.
    return createElement(Fragment, null, translation);
  }
};

/**
 * Drop-in for react-i18next's `IcuTrans`: `IcuTransWithoutContext` with the
 * translation function of the current locale.
 */
export const IcuTrans: typeof UpstreamIcuTrans = (props: IcuTransProps) => {
  const namespace = Array.isArray(props.ns) ? props.ns[0] : props.ns;
  const { t } = useTranslationLoose(namespace);

  return createElement(IcuTransWithoutContext, {
    ...props,
    t: props.t ?? (t as IcuTransProps['t']),
  });
};
