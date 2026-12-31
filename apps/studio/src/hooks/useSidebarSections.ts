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
/** Sections without a value in the pushed configuration. */
type ProjectSetupSections = {
  dictionaries: boolean;
  translate: boolean;
  ide: boolean;
  scanner: boolean;
  assets: boolean;
  collections: boolean;
  tags: boolean;
  glossary: boolean;
};
type SidebarPreferences = Partial<SidebarDefaults & ProjectSetupSections>;
export type SidebarSection = Exclude<keyof SidebarPreferences, 'pushId'>;

/**
 * Sections of the sidebar. In order: the choice of the user, kept in
 * `localStorage`, then the pushed configuration, then the state of the project.
 * A push that changes the section defaults replaces the choices of the user.
 */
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

  /** Drops the choices of the user, back to the defaults of the project. */
  const resetSections = () => setPreferences({});

  const isCustomized = Object.keys(overrides).some((key) => key !== 'pushId');

  const flags = session?.permissions?.includes('flag:read')
    ? (overrides.flags ?? defaults?.flags ?? false)
    : undefined;

  // Unavailable sections have no control in the settings panel.
  const sections = {
    // Hidden until usable. Enabled by hand, their page explains what is missing
    editor: overrides.editor ?? defaults?.editor ?? Boolean(applicationURL),
    scanner:
      overrides.scanner ??
      Boolean(applicationURL && !isLocalUrl(applicationURL)),
    // `analytics.enabled` often depends on `NODE_ENV`: a push from a computer
    // must not hide the visits collected in production
    analytics: overrides.analytics ?? (defaults?.analytics || usage.analytics),
    assets: overrides.assets ?? usage.assets,
    collections: overrides.collections ?? usage.collections,
    tags: overrides.tags ?? usage.tags,
    dictionaries: overrides.dictionaries ?? true,
    translate: overrides.translate ?? true,
    // Hidden until the user asks for it
    glossary: session?.permissions?.includes('glossary:read')
      ? (overrides.glossary ?? false)
      : undefined,
    ide: overrides.ide ?? project?.repository?.provider === 'github',
    database: session?.permissions?.includes('databaseSchema:read')
      ? (overrides.database ?? defaults?.database ?? false)
      : undefined,
    variants: overrides.variants ?? defaults?.variants ?? false,
    flags,
    // An older CLI only pushes the flags, which the experiments then follow
    experiments:
      flags === undefined
        ? undefined
        : (overrides.experiments ?? defaults?.experiments ?? flags),
  };

  return { sections, setSection, resetSections, isCustomized };
};
