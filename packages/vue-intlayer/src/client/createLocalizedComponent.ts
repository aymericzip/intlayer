import type { LocaleGetter } from '@intlayer/core/localization';
import { type Component, defineComponent, h } from 'vue';
import { useLocaleGetter } from './useLocaleGetter';

/**
 * Component rendering `target` with its attributes localized: the `to` /
 * `href` of `RouterLink`, `NuxtLink`… and the `locale` override. Shared by
 * `localize` and the navigation runtime.
 *
 * @param target - Component to render.
 * @param localizeAttributes - Localizes the attributes for the locale
 *   `getLocale` reads, at each render.
 */
export const createLocalizedComponent = <Target extends Component>(
  target: Target,
  localizeAttributes: (
    attributes: Record<string, unknown>,
    getLocale: LocaleGetter
  ) => unknown
): Target => {
  const { name, __name } = target as { name?: string; __name?: string };

  return defineComponent({
    name: `Localized${name ?? __name ?? 'Component'}`,
    inheritAttrs: false,
    setup: (_props, { attrs, slots }) => {
      const getLocale = useLocaleGetter();

      return () =>
        h(
          target as Component,
          localizeAttributes({ ...attrs }, getLocale) as Record<
            string,
            unknown
          >,
          slots
        );
    },
  }) as unknown as Target;
};
