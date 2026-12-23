import {
  collectTransformCacheWrites,
  deleteTransformCacheWrites,
  type Plugins,
} from '@intlayer/core/interpreter';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import { onCleanup } from 'solid-js';
import { getPlugins } from '../plugins';

/**
 * Plugins of one hook instance: a copy of the shared set of each locale.
 *
 * Transformed content holds elements owned by the scope that built them, and
 * the transform cache is keyed by plugin set. A set of the instance's own keeps
 * the cache from handing those elements to another component (which, during a
 * transition, can adopt them right before their owner is disposed), or, on the
 * server, to a later request: elements built during another render take their
 * hydration ids there, and the client would not find them.
 *
 * A build whose content is only text holds no element: the instances share the
 * transformed content.
 */
export const createInstancePlugins = (): ((
  locale?: LocalesValues
) => Plugins[]) => {
  if (
    process.env.INTLAYER_EDITOR_ENABLED === 'false' &&
    process.env.INTLAYER_NODE_TYPE_MARKDOWN === 'false' &&
    process.env.INTLAYER_NODE_TYPE_HTML === 'false' &&
    process.env.INTLAYER_NODE_TYPE_SOLID_NODE === 'false'
  ) {
    return getPlugins;
  }

  const instancePlugins = new Map<Plugins[], Plugins[]>();

  return (locale) => {
    const sharedPlugins = getPlugins(locale);
    let ownPlugins = instancePlugins.get(sharedPlugins);

    if (!ownPlugins) {
      ownPlugins = [...sharedPlugins];
      instancePlugins.set(sharedPlugins, ownPlugins);
    }

    return ownPlugins;
  };
};

/**
 * Interprets the content of one hook instance, inside its memo.
 *
 * The elements the run builds belong to that memo and die with it: their cache
 * entries are forgotten then, so they never outlive their owner (and the
 * per-instance entries never pile up). A build whose content is only text
 * keeps its entries, shared by every instance.
 *
 * @param interpret - Reads the content with the plugins of
 * {@link createInstancePlugins}.
 */
export const interpretInstanceContent = <Content>(
  interpret: () => Content
): Content => {
  if (
    process.env.INTLAYER_EDITOR_ENABLED === 'false' &&
    process.env.INTLAYER_NODE_TYPE_MARKDOWN === 'false' &&
    process.env.INTLAYER_NODE_TYPE_HTML === 'false' &&
    process.env.INTLAYER_NODE_TYPE_SOLID_NODE === 'false'
  ) {
    return interpret();
  }

  const { result, writes } = collectTransformCacheWrites(interpret);

  if (writes.length > 0) onCleanup(() => deleteTransformCacheWrites(writes));

  return result;
};
