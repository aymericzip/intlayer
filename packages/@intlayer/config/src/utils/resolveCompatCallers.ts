import { COMPAT_CALLERS_BY_PACKAGE, type CallerDescriptor } from '../callers';
import { isPackageInstalled } from './isPackageInstalled';

/**
 * Callers of the compat adapters the build has to analyse: those of every
 * adapter installed in the project (`@intlayer/react-i18next`,
 * `@intlayer/vue-i18n`…), after the ones passed explicitly. Installing an
 * adapter is enough, as for `@intlayer/swc` or `@intlayer/analytics`.
 *
 * A caller given twice is kept once, the explicit descriptor first.
 *
 * @param compatCallers - Callers passed by the application or a compat plugin.
 * @param baseDir - Project root the adapters are resolved from.
 */
export const resolveCompatCallers = (
  compatCallers: readonly CallerDescriptor[] | undefined,
  baseDir: string
): CallerDescriptor[] => {
  const installedCallers = Object.entries(COMPAT_CALLERS_BY_PACKAGE)
    .filter(([packageName]) => isPackageInstalled(packageName, baseDir))
    .flatMap(([, callers]) => callers);

  const callersById = new Map<string, CallerDescriptor>();

  for (const caller of [...(compatCallers ?? []), ...installedCallers]) {
    const callerId = `${caller.library}:${caller.callerName}`;

    if (!callersById.has(callerId)) callersById.set(callerId, caller);
  }

  return [...callersById.values()];
};
