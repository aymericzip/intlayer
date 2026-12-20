import type { DirectiveBinding, ObjectDirective } from 'vue';
import type { I18n, vTDirective as UpstreamVTDirective } from 'vue-i18n';

/** Value of `v-t`: a key, or a key with its arguments. */
type TranslateDirectiveValue =
  | string
  | {
      path: string;
      locale?: string;
      args?: Record<string, unknown>;
      choice?: number;
      plural?: number;
    };

type Translate = (key: string, ...args: unknown[]) => string;

/** `t()` arguments for a `v-t` value, as upstream builds them. */
const toTranslateArguments = (value: TranslateDirectiveValue): unknown[] => {
  if (typeof value === 'string') return [value, {}, {}];
  if (!value || typeof value !== 'object' || !('path' in value)) {
    throw new Error('vue-i18n: v-t requires a key or an object with `path`');
  }

  const options: Record<string, unknown> = {};
  if (typeof value.locale === 'string') options.locale = value.locale;
  if (typeof value.choice === 'number') options.plural = value.choice;
  if (typeof value.plural === 'number') options.plural = value.plural;
  return [value.path, value.args ?? {}, options];
};

/**
 * Drop-in for vue-i18n's `vTDirective`: the `v-t` directive bound to an i18n
 * instance. It writes the translation as the element text, on creation and
 * update, and in server rendering through `getSSRProps`.
 *
 * @example
 * ```ts
 * app.directive('t', vTDirective(i18n));
 * ```
 */
export const vTDirective = ((i18n: I18n) => {
  const translate = (value: TranslateDirectiveValue): string => {
    const t = (i18n.global as unknown as { t: Translate }).t;
    const [key, ...args] = toTranslateArguments(value);
    return t(key as string, ...args);
  };

  const applyText = (
    element: HTMLElement,
    binding: DirectiveBinding<TranslateDirectiveValue>
  ) => {
    element.textContent = translate(binding.value);
  };

  const directive: ObjectDirective<HTMLElement, TranslateDirectiveValue> = {
    created: applyText,
    beforeUpdate: applyText,
    getSSRProps: (binding) => ({ textContent: translate(binding.value) }),
  };

  return directive;
}) as unknown as typeof UpstreamVTDirective;
