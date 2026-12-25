import type { ProjectAPI } from '@intlayer/backend-contract/project';
import {
  useSession,
  getSessionApplicationURL,
} from '@intlayer/design-system/api';
import { usePersistedStore } from '@intlayer/design-system/hooks';
import { isLocalUrl } from '#components/ScannerPage/isLocalUrl';
import { useSessionScopeId } from './useScopedSidebarEntries';
import { useSectionUsage } from './useSectionUsage';

type SidebarDefaults = NonNullable<ProjectAPI['sidebarSections']>;
/** Sections whose default depends on the project itself, not on a push. */
type ProjectSetupSections = {
  editor: boolean;
  ide: boolean;
  scanner: boolean;
  analytics: boolean;
  assets: boolean;
};
type SidebarPreferences = Partial<SidebarDefaults & ProjectSetupSections>;
export type SidebarSection = Exclude<keyof SidebarPreferences, 'pushId'>;

/** A new configuration push replaces the user's previous visibility choices. */
export const useSidebarSections = () => {
  const { session } = useSession();
  const scopeId = useSessionScopeId();
  const [preferences, setPreferences] = usePersistedStore<SidebarPreferences>(
    `intlayer:sidebar-sections:${scopeId}`,
    {}
  );
  const usage = useSectionUsage();
  const project = session?.project;
  const applicationURL = getSessionApplicationURL(session);
  const defaults = project?.sidebarSections;
  const overrides = preferences.pushId === defaults?.pushId ? preferences : {};

  const setSection = (section: SidebarSection, visible: boolean) => {
    if (!scopeId || !session?.project) return;
    setPreferences((previous) => ({
      ...(previous.pushId === defaults?.pushId ? previous : {}),
      pushId: defaults?.pushId,
      [section]: visible,
    }));
  };

  // Unavailable sections have no control in the settings panel.
  const sections = {
    // Hidden until usable. Enabled by hand, their page explains what is missing
    editor: overrides.editor ?? Boolean(applicationURL),
    scanner:
      overrides.scanner ??
      Boolean(applicationURL && !isLocalUrl(applicationURL)),
    analytics: overrides.analytics ?? usage.analytics,
    assets: overrides.assets ?? usage.assets,
    ide: overrides.ide ?? project?.repository?.provider === 'github',
    database: session?.permissions?.includes('databaseSchema:read')
      ? (overrides.database ?? defaults?.database ?? false)
      : undefined,
    variants: overrides.variants ?? defaults?.variants ?? false,
    flags: session?.permissions?.includes('flag:read')
      ? (overrides.flags ?? defaults?.flags ?? false)
      : undefined,
  };

  return { sections, setSection };
};
