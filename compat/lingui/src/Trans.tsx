'use client';

import {
  parseTaggedMessage,
  shieldTagMarkup,
  type TaggedMessageToken,
} from '@intlayer/core/messageFormat';
import type { Dictionary } from '@intlayer/types/dictionary';
import type { I18n, MessageId } from '@lingui/core';
import type { I18nContext, TransProps, TransRenderProps } from '@lingui/react';
import {
  type ComponentType,
  cloneElement,
  Fragment,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useContext,
} from 'react';
import { LinguiContext } from './LinguiContext';
import { useDictionary } from './useDictionary';
import {
  type DynamicDictionaryEntry,
  useDictionaryDynamic,
} from './useDictionaryDynamic';
import { useLingui } from './useLingui';

type RichRenderer = (...args: unknown[]) => ReactNode;

/** Maps tagged tokens to React nodes using a components record (numbered or named). */
const renderTaggedTokens = (
  tokens: TaggedMessageToken[],
  components: Record<
    string,
    ComponentType<Record<string, unknown>> | ReactElement | unknown
  >
): ReactNode[] =>
  tokens.map((token, tokenIndex) => {
    if (typeof token === 'string') return token;
    const children = renderTaggedTokens(token.children, components);
    const component = Object.hasOwn(components, token.tag)
      ? components[token.tag]
      : undefined;
    if (typeof component === 'function') {
      return (
        <Fragment key={tokenIndex}>
          {(component as RichRenderer)(<>{children}</>)}
        </Fragment>
      );
    }
    if (isValidElement<{ children?: ReactNode }>(component)) {
      // A tag without content keeps the element's own children, and gives none
      // to a void element such as `<br />`, which React refuses.
      return cloneElement(
        component,
        { key: tokenIndex },
        ...(children.length > 0 ? children : [])
      );
    }
    return <Fragment key={tokenIndex}>{children}</Fragment>;
  });

/**
 * Turns the React nodes among the values into components, read by a tag written
 * in their place: `{ name: <b>Ada</b> }` fills `{name}` with the element.
 */
const extractNodeValues = (
  values: Record<string, unknown>,
  components: Record<string, unknown>
): {
  textValues: Record<string, unknown>;
  allComponents: Record<string, unknown>;
} => {
  // Shielded: tags come from the message only, values render as text
  const textValues = shieldTagMarkup(values);
  const allComponents = { ...components };

  for (const [index, [name, value]] of Object.entries(values).entries()) {
    if (isValidElement(value) || Array.isArray(value)) {
      const tag = `value-${index}`;
      allComponents[tag] = <>{value}</>;
      textValues[name] = `<${tag}/>`;
    }
  }

  return { textValues, allComponents };
};

/**
 * Renders a `<Trans>` element with the given `i18n` instance — shared by the
 * registry-backed component and its build-bound variants.
 */
const renderTrans = (
  {
    id,
    message,
    values,
    components,
    render,
    component: WrapperComponent,
  }: TransProps,
  i18n: I18n,
  DefaultComponent: I18nContext['defaultComponent']
): ReactElement | null => {
  const { textValues, allComponents } = extractNodeValues(
    values ?? {},
    components ?? {}
  );
  const hasComponents = Object.keys(allComponents).length > 0;
  const translation = i18n._(
    id as MessageId,
    hasComponents ? textValues : (values ?? {}),
    { message }
  );
  const content: ReactNode = hasComponents ? (
    <>{renderTaggedTokens(parseTaggedMessage(translation), allComponents)}</>
  ) : (
    translation
  );

  const renderProps: TransRenderProps = {
    id: id as MessageId,
    translation: content,
    children: content,
    message: message ?? null,
  };

  if (typeof render === 'function') {
    return render(renderProps);
  }

  const Wrapper =
    WrapperComponent ??
    (DefaultComponent as ComponentType<TransRenderProps> | undefined);

  if (Wrapper) {
    return <Wrapper {...renderProps}>{content}</Wrapper>;
  }

  return <>{content}</>;
};

/**
 * Drop-in for `@lingui/react`'s `<Trans>`.
 *
 * Looks up the message `id` in the intlayer dictionaries and renders the
 * result. When `components` is provided, named tags in the translated string
 * are mapped to React elements (uses `parseTaggedMessage` from
 * `@intlayer/core`).
 *
 * @example
 * ```tsx
 * // Simple message
 * <Trans id="home.title" message="Welcome" />
 *
 * // Rich text with components
 * <Trans
 *   id="legal.terms"
 *   message="I agree to the <link>terms</link>"
 *   components={{ link: <a href="/terms" /> }}
 * />
 * ```
 */
export const Trans = (props: TransProps): ReactElement | null => {
  const { i18n, defaultComponent } = useLingui();

  return renderTrans(props, i18n, defaultComponent);
};

/**
 * Dictionary-accepting variant of `<Trans>`.
 *
 * Used internally by the build-time optimization: the babel plugin reads the
 * dictionary named by the element's `id`, pre-imports it and passes it here,
 * so the element resolves without the runtime registry.
 *
 * @example (generated by the plugin, not written manually)
 * import _hero from '.intlayer/dictionaries/hero.json' with { type: 'json' };
 * <TransDictionary id="hero.title" dictionary={_hero} />
 */
export const TransDictionary = ({
  dictionary,
  ...props
}: TransProps & { dictionary: Dictionary }): ReactElement | null => {
  const { i18n } = useDictionary(dictionary);
  const { defaultComponent } = useContext(LinguiContext) ?? {};

  return renderTrans(props, i18n, defaultComponent);
};

/**
 * Dynamic dictionary-accepting variant of `<Trans>` — the counterpart of
 * {@link TransDictionary} for dictionaries imported lazily per locale.
 *
 * @example (generated by the plugin, not written manually)
 * import _hero from '.intlayer/dynamic_dictionaries/hero.mjs';
 * <TransDictionaryDynamic id="hero.title" dictionary={[_hero, 'hero']} />
 */
export const TransDictionaryDynamic = ({
  dictionary,
  ...props
}: TransProps & {
  dictionary: DynamicDictionaryEntry;
}): ReactElement | null => {
  const { i18n } = useDictionaryDynamic(dictionary);
  const { defaultComponent } = useContext(LinguiContext) ?? {};

  return renderTrans(props, i18n, defaultComponent);
};
