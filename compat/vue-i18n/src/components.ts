import {
  type Component,
  defineComponent,
  Fragment,
  h,
  inject,
  type PropType,
  type SetupContext,
  type VNode,
  type VNodeArrayChildren,
} from 'vue';
import type {
  DatetimeFormat as UpstreamDatetimeFormat,
  I18n,
  NumberFormat as UpstreamNumberFormat,
  Translation as UpstreamTranslation,
} from 'vue-i18n';
import { type CompatComposer, LOCAL_COMPOSER_KEY } from './composer';
import { useI18n } from './createI18n';

/** Props shared by `<i18n-t>`, `<i18n-n>` and `<i18n-d>`. */
const baseFormatProps = {
  tag: { type: [String, Object] as PropType<string | Component> },
  locale: { type: String },
  scope: {
    type: String as PropType<'parent' | 'global'>,
    validator: (value: string) => value === 'parent' || value === 'global',
    default: 'parent',
  },
  i18n: { type: Object as PropType<I18n> },
};

type BaseFormatProps = {
  tag?: string | Component;
  locale?: string;
  i18n?: I18n;
};

/**
 * The composer a component formats with: the `i18n` prop's, else, with
 * `scope: 'parent'`, the local composer of the nearest `useI18n` caller,
 * else the global one.
 */
const useComponentComposer = ({
  i18n,
  scope,
}: {
  i18n?: I18n;
  scope?: string;
}): CompatComposer => {
  if (i18n) return i18n.global as unknown as CompatComposer;

  const parentComposer =
    scope === 'global' ? undefined : inject(LOCAL_COMPOSER_KEY, undefined);

  return parentComposer ?? (useI18n() as unknown as CompatComposer);
};

/** Wraps children in `tag`, or in a fragment without one. */
const renderInTag = (
  { tag }: BaseFormatProps,
  attrs: Record<string, unknown>,
  renderChildren: () => VNodeArrayChildren
): VNode => {
  if (typeof tag === 'object') {
    return h(tag, { ...attrs }, { default: renderChildren });
  }
  if (typeof tag === 'string') return h(tag, { ...attrs }, renderChildren());
  return h(Fragment, { ...attrs }, renderChildren());
};

/** Marks where a slot goes in a translated string (NUL never occurs in text). */
// oxlint-disable-next-line no-control-regex -- the NUL delimiter is the point
const SLOT_MARKER = /\u0000(\d+)\u0000/;

/**
 * Drop-in for vue-i18n's `<i18n-t>` (`Translation` / `I18nT`): translates
 * `keypath`, rendering named slots (`#terms`) in place of `{terms}`, or the
 * default slot's children in place of `{0}`, `{1}`….
 */
export const Translation = defineComponent({
  name: 'i18n-t',
  props: {
    keypath: { type: String, required: true },
    plural: {
      type: [Number, String],
      validator: (value: unknown) =>
        typeof value === 'number' || !Number.isNaN(Number(value)),
    },
    ...baseFormatProps,
  },
  setup(props, { slots, attrs }: SetupContext) {
    const composer = useComponentComposer(props);

    return () =>
      renderInTag(props, attrs, () => {
        const slotNames = Object.keys(slots).filter((name) => name[0] !== '_');
        const slotContents: VNodeArrayChildren[] = [];
        const values: Record<string, string> = {};

        /** Records slot content and returns the marker standing for it. */
        const mark = (content: VNodeArrayChildren): string => {
          slotContents.push(content);
          return `\u0000${slotContents.length - 1}\u0000`;
        };

        if (slotNames.length === 1 && slotNames[0] === 'default') {
          // Default slot: its children fill `{0}`, `{1}`…
          const children = (slots.default?.() ?? []).flatMap((child) =>
            child.type === Fragment
              ? ((child.children as VNodeArrayChildren) ?? [])
              : [child]
          );
          children.forEach((child, index) => {
            values[index] = mark([child]);
          });
        } else {
          for (const name of slotNames) {
            const content = slots[name]?.();
            // A named slot renders as a fragment, as upstream.
            if (content) values[name] = mark([h(Fragment, null, content)]);
          }
        }

        const options: Record<string, unknown> = {};
        if (props.locale) options.locale = props.locale;
        if (props.plural !== undefined) options.plural = Number(props.plural);

        const translated = composer.t(props.keypath, values, options);

        return translated
          .split(SLOT_MARKER)
          .flatMap((segment, index) =>
            index % 2 === 1
              ? (slotContents[Number(segment)] ?? [])
              : segment
                ? [segment]
                : []
          );
      });
  },
}) as unknown as typeof UpstreamTranslation;

/** Resolves the `format` prop to `Intl` options and the named format key. */
const resolveFormatOptions = <FormatOptions extends object>(
  format: string | (FormatOptions & { key?: string }) | undefined,
  namedFormats: Record<string, FormatOptions>
): { key?: string; options: FormatOptions | undefined } => {
  if (typeof format === 'string') {
    return { key: format, options: namedFormats[format] };
  }
  if (!format) return { options: undefined };

  const { key, ...overrides } = format;
  return {
    key,
    options: { ...(key ? namedFormats[key] : undefined), ...overrides } as
      | FormatOptions
      | undefined,
  };
};

/** One part of `formatToParts()`. */
type FormatPart = { type: string; value: string };

/**
 * Renders each part, as upstream, through the slot named after its type
 * (`#currency`) or as text, each as an array (a fragment).
 */
const renderParts = (
  slots: SetupContext['slots'],
  parts: FormatPart[]
): VNodeArrayChildren =>
  parts.map((part, index) => {
    const slot = slots[part.type];
    return slot
      ? slot({ [part.type]: part.value, index, parts })
      : [part.value];
  });

/** Base language of a locale (`en` for `en-GB`). */
const toBaseLanguage = (locale: string): string => locale.split('-')[0] ?? '';

/**
 * Drop-in for vue-i18n's `<i18n-n>` (`NumberFormat` / `I18nN`): formats
 * `value` with a named or inline `format`, exposing each part as a slot.
 */
export const NumberFormat = defineComponent({
  name: 'i18n-n',
  props: {
    value: { type: Number, required: true },
    format: {
      type: [String, Object] as PropType<
        string | (Intl.NumberFormatOptions & { key?: string })
      >,
    },
    ...baseFormatProps,
  },
  setup(props, { slots, attrs }: SetupContext) {
    const composer = useComponentComposer(props);

    return () =>
      renderInTag(props, attrs, () => {
        const locale = props.locale ?? composer.locale.value;
        const { options } = resolveFormatOptions(props.format, {
          ...composer.getNumberFormat(toBaseLanguage(locale)),
          ...composer.getNumberFormat(locale),
        });
        return renderParts(
          slots,
          new Intl.NumberFormat(locale, options).formatToParts(props.value)
        );
      });
  },
}) as unknown as typeof UpstreamNumberFormat;

/**
 * Drop-in for vue-i18n's `<i18n-d>` (`DatetimeFormat` / `I18nD`): formats
 * `value` with a named or inline `format`, exposing each part as a slot.
 */
export const DatetimeFormat = defineComponent({
  name: 'i18n-d',
  props: {
    value: { type: [Number, Date, String], required: true },
    format: {
      type: [String, Object] as PropType<
        string | (Intl.DateTimeFormatOptions & { key?: string })
      >,
    },
    ...baseFormatProps,
  },
  setup(props, { slots, attrs }: SetupContext) {
    const composer = useComponentComposer(props);

    return () =>
      renderInTag(props, attrs, () => {
        const locale = props.locale ?? composer.locale.value;
        const { options } = resolveFormatOptions(props.format, {
          ...composer.getDateTimeFormat(toBaseLanguage(locale)),
          ...composer.getDateTimeFormat(locale),
        });
        const date =
          props.value instanceof Date ? props.value : new Date(props.value);

        return renderParts(
          slots,
          new Intl.DateTimeFormat(locale, options).formatToParts(date)
        );
      });
  },
}) as unknown as typeof UpstreamDatetimeFormat;

export const I18nT = Translation;
export const I18nN = NumberFormat;
export const I18nD = DatetimeFormat;
