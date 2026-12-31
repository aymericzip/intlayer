import {
  ChartColumn as BarChart3,
  Book,
  BookText,
  Building2,
  Database,
  Flag,
  FlaskConical,
  FolderKanban,
  Globe,
  Image,
  Layers,
  LayoutDashboard,
  type IconComponent,
  ScanLine,
  Shapes,
  Shield,
  SquareCode,
  SquareMousePointer,
  Tags,
} from '@intlayer/design-system/icons';
import {
  App_Admin_Users_Path,
  App_Dashboard_Analytics_Path,
  App_Dashboard_Assets_Path,
  App_Dashboard_Collections_Path,
  App_Dashboard_Database_Path,
  App_Dashboard_Dictionaries_Path,
  App_Dashboard_Editor_Path,
  App_Dashboard_Experiments_Path,
  App_Dashboard_Flags_Path,
  App_Dashboard_Glossary_Path,
  App_Dashboard_IDE_Path,
  App_Dashboard_Organization_Path,
  App_Dashboard_Projects_Path,
  App_Dashboard_Scanner_Path,
  App_Dashboard_Tags_Path,
  App_Dashboard_Translate_Path,
  App_Dashboard_Variants_Path,
  App_Home_Path,
} from '@intlayer/design-system/routes';

/** Context an item may require to be shown (resolved from the session). */
export type NavItemRequirement =
  | 'organization'
  | 'project'
  | 'superAdmin'
  | 'githubRepository';

/** Keys of `navigation.<key>.title` in the `dashboard-sidebar` dictionary. */
export type NavItemLabelKey =
  | 'overview'
  | 'editor'
  | 'translate'
  | 'dictionaries'
  | 'collections'
  | 'variants'
  | 'tags'
  | 'glossary'
  | 'assets'
  | 'database'
  | 'flags'
  | 'experiments'
  | 'ide'
  | 'scanner'
  | 'analytics'
  | 'projects'
  | 'organization'
  | 'admin';

/** Keys of `sections.<key>` in the `dashboard-sidebar` dictionary. */
export type NavSectionLabelKey =
  | 'content'
  | 'development'
  | 'insights'
  | 'settings';

export type NavItem = {
  /** Matches the sidebar item key built by the dashboard route. */
  id: NavItemLabelKey;
  /** Key of the translated label in `navigation`. */
  labelKey: NavItemLabelKey;
  icon: IconComponent;
  href: string;
  /** Every requirement must hold for the item to be available. */
  requires?: NavItemRequirement[];
  /** Hidden unless the matching dashboard section is enabled. */
  isOptional?: boolean;
};

export type NavSection = {
  id: 'overview' | NavSectionLabelKey;
  /** Absent for the unlabeled leading section. */
  headingKey?: NavSectionLabelKey;
  items: NavItem[];
};

/**
 * Dashboard navigation, grouped in sections. Shared by the sidebar and any
 * command palette so both list the same destinations.
 */
export const NAV_SECTIONS: NavSection[] = [
  {
    id: 'overview',
    items: [
      {
        id: 'overview',
        labelKey: 'overview',
        icon: LayoutDashboard,
        href: App_Home_Path,
        requires: ['project'],
      },
    ],
  },
  {
    id: 'content',
    headingKey: 'content',
    items: [
      {
        id: 'editor',
        labelKey: 'editor',
        icon: SquareMousePointer,
        href: App_Dashboard_Editor_Path,
        requires: ['project'],
      },
      {
        id: 'dictionaries',
        labelKey: 'dictionaries',
        icon: Book,
        href: App_Dashboard_Dictionaries_Path,
        requires: ['project'],
      },
      {
        id: 'collections',
        labelKey: 'collections',
        icon: Layers,
        href: App_Dashboard_Collections_Path,
        requires: ['project'],
        isOptional: true,
      },
      {
        id: 'variants',
        labelKey: 'variants',
        icon: Shapes,
        href: App_Dashboard_Variants_Path,
        requires: ['project'],
        isOptional: true,
      },
      {
        id: 'tags',
        labelKey: 'tags',
        icon: Tags,
        href: App_Dashboard_Tags_Path,
        requires: ['organization', 'project'],
        isOptional: true,
      },
      {
        id: 'translate',
        labelKey: 'translate',
        icon: Globe,
        href: App_Dashboard_Translate_Path,
        requires: ['project'],
      },
      {
        id: 'glossary',
        labelKey: 'glossary',
        icon: BookText,
        href: App_Dashboard_Glossary_Path,
        requires: ['project'],
        isOptional: true,
      },
      {
        id: 'assets',
        labelKey: 'assets',
        icon: Image,
        href: App_Dashboard_Assets_Path,
        requires: ['project'],
        isOptional: true,
      },
      {
        id: 'database',
        labelKey: 'database',
        icon: Database,
        href: App_Dashboard_Database_Path,
        requires: ['project'],
        isOptional: true,
      },
    ],
  },
  {
    id: 'development',
    headingKey: 'development',
    items: [
      {
        id: 'flags',
        labelKey: 'flags',
        icon: Flag,
        href: App_Dashboard_Flags_Path,
        requires: ['project'],
        isOptional: true,
      },
      {
        id: 'ide',
        labelKey: 'ide',
        icon: SquareCode,
        href: App_Dashboard_IDE_Path,
        requires: ['project', 'githubRepository'],
      },
      {
        id: 'scanner',
        labelKey: 'scanner',
        icon: ScanLine,
        href: App_Dashboard_Scanner_Path,
        requires: ['project'],
        isOptional: true,
      },
    ],
  },
  {
    id: 'insights',
    headingKey: 'insights',
    items: [
      {
        id: 'analytics',
        labelKey: 'analytics',
        icon: BarChart3,
        href: App_Dashboard_Analytics_Path,
        requires: ['project'],
        isOptional: true,
      },
      {
        id: 'experiments',
        labelKey: 'experiments',
        icon: FlaskConical,
        href: App_Dashboard_Experiments_Path,
        requires: ['project'],
        isOptional: true,
      },
    ],
  },
  {
    id: 'settings',
    headingKey: 'settings',
    items: [
      {
        id: 'projects',
        labelKey: 'projects',
        icon: FolderKanban,
        href: App_Dashboard_Projects_Path,
      },
      {
        id: 'organization',
        labelKey: 'organization',
        icon: Building2,
        href: App_Dashboard_Organization_Path,
      },
      {
        id: 'admin',
        labelKey: 'admin',
        icon: Shield,
        href: App_Admin_Users_Path,
        requires: ['superAdmin'],
      },
    ],
  },
];

/** Index from sidebar item id to the id of the section it belongs to. */
const SECTION_ID_BY_ITEM_ID: ReadonlyMap<string, NavSection['id']> = new Map(
  NAV_SECTIONS.flatMap((section) =>
    section.items.map((item) => [item.id, section.id] as const)
  )
);

/** Section a top-level sidebar item belongs to (`settings` when unknown). */
export const getNavSectionId = (itemId: string): NavSection['id'] =>
  SECTION_ID_BY_ITEM_ID.get(itemId) ?? 'settings';

/** Display order of the sections. */
export const getNavSectionRank = (sectionId: NavSection['id']): number =>
  NAV_SECTIONS.findIndex((section) => section.id === sectionId);
