import type { Plugins } from '@intlayer/core/interpreter';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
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
 */
export const createInstancePlugins = (): ((
  locale?: LocalesValues
) => Plugins[]) => {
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
