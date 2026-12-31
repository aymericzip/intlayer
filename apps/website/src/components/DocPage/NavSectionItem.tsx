import { Accordion } from '@intlayer/design-system/accordion';
import { usePersistedStore } from '@intlayer/design-system/hooks';
import type { IconComponent } from '@intlayer/design-system/icons';
import { cn } from '@intlayer/design-system/utils';
import {
  type ComponentProps,
  type FC,
  type MouseEvent,
  type ReactNode,
  useEffect,
} from 'react';
import { useLocale, usePathname } from 'react-intlayer';
import { Link } from '~/components/Link/Link';
import { useLocalizedNavigate } from '~/hooks/useLocalizedNavigate';
import { ACTIVE_NAV_ITEM_ATTRIBUTE } from '~/hooks/useRevealActiveNavItem';
import { isolateTechnicalTokens } from '~/utils/isolateTechnicalTokens';
import {
  type FrameworkLogoKey,
  FrameworkLogoReference,
} from './FrameworkFilter';

type OptionalLinkProps = Omit<ComponentProps<typeof Link>, 'to'> & {
  to?: string;
  frameworks?: string[];
  inAccordion?: boolean;
  Icon?: IconComponent;
  isLevel1?: boolean;
};

export const OptionalLink: FC<OptionalLinkProps> = ({
  to,
  isActive,
  className,
  frameworks,
  children,
  inAccordion = false,
  Icon,
  isLevel1 = false,
  ...props
}) => {
  const { locale } = useLocale();
  const logoFrameworks = frameworks?.filter((f) => f !== 'all') ?? [];
  const hasLeftIcon = Boolean(logoFrameworks.length > 0 || Icon);

  const content = (
    <span
      className={cn(
        'flex w-full min-w-0 items-center',
        hasLeftIcon ? 'gap-3' : 'gap-2'
      )}
    >
      {Icon && <Icon className="size-4 shrink-0" />}
      {logoFrameworks.length > 0 && (
        <span className="flex shrink-0 items-center">
          {logoFrameworks.slice(0, 1).map((framework, index) => (
            <FrameworkLogoReference
              key={framework}
              logoKey={framework as FrameworkLogoKey}
              className="size-3.5 shrink-0"
              style={{ zIndex: index }}
            />
          ))}
        </span>
      )}
      {/* Block (not flex) so text-overflow can render the ellipsis */}
      <span
        className="min-w-0 flex-1 truncate whitespace-nowrap"
        title={typeof children === 'string' ? children : undefined}
      >
        {typeof children === 'string'
          ? isolateTechnicalTokens(children, locale)
          : children}
      </span>
    </span>
  );

  if (!to || inAccordion) {
    return (
      <span
        className={cn(
          inAccordion
            ? 'flex min-w-0 flex-1 items-center truncate text-start text-sm font-medium text-nowrap'
            : cn(
                'flex w-full min-w-0 items-center truncate px-2.5 py-1.5 text-start text-sm text-nowrap',
                isLevel1
                  ? 'font-medium text-text'
                  : 'font-medium text-muted-foreground'
              ),
          className
        )}
        {...props}
      >
        {content}
      </span>
    );
  }

  return (
    <Link
      to={to}
      variant="hoverable"
      color={isLevel1 || isActive ? 'text' : 'neutral'}
      isActive={isActive}
      className={cn(
        'block w-full truncate px-2.5 py-1.5 text-start text-sm text-nowrap',
        isLevel1 ? 'font-medium text-text' : 'text-muted-foreground',
        isActive && 'font-medium text-text aria-[current]:bg-current/10',
        className
      )}
      {...(isActive && { [ACTIVE_NAV_ITEM_ATTRIBUTE]: '' })}
      {...props}
    >
      {content}
    </Link>
  );
};

type NavAccordionProps = {
  label: string;
  identifier?: string;
  title: ReactNode;
  to?: string;
  isActive: boolean;
  isSelfActive: boolean;
  isSubSectionActive: boolean;
  /** Path of the displayed page: a new one reopens the active sections. */
  activePath?: string;
  defaultIsOpen?: boolean;
  frameworks?: string[];
  children: ReactNode;
  isLevel1?: boolean;
  headerClassName?: string;
  hasDefaultSection?: boolean;
};

export const NavAccordion: FC<NavAccordionProps> = ({
  label,
  identifier,
  title,
  to,
  isActive,
  isSelfActive: isSelfActiveProp,
  isSubSectionActive,
  activePath,
  defaultIsOpen = false,
  frameworks,
  children,
  isLevel1 = false,
  headerClassName,
  hasDefaultSection = false,
}) => {
  const navigate = useLocalizedNavigate();
  const pathname = usePathname();
  const isSelfActive = isSelfActiveProp || (to ? pathname === to : false);

  const storeKey = identifier ?? `nav-section-${label}`;
  const [isOpen, setIsOpen] = usePersistedStore<boolean>(
    storeKey,
    defaultIsOpen || isActive
  );

  // Runs on load too: a section persisted as closed would hide the page.
  useEffect(() => {
    if (isActive) {
      setIsOpen(true);
    }
  }, [isActive, activePath, setIsOpen]);

  const handleToggle = (nextIsOpen: boolean) => {
    if (hasDefaultSection) {
      setIsOpen(nextIsOpen);
      return;
    }

    if (isOpen || !nextIsOpen) {
      setIsOpen(false);
    } else if (to && !isSelfActive) {
      navigate({ to });
      setIsOpen(true);
    } else {
      setIsOpen(nextIsOpen);
    }
  };

  const handleTitleClick = (e: MouseEvent<HTMLSpanElement>) => {
    if (!hasDefaultSection) return;
    e.stopPropagation();
    if (isSelfActive) {
      setIsOpen(!isOpen);
      return;
    }
    if (to) {
      navigate({ to });
    }
    setIsOpen(true);
  };

  const isDeployed = isLevel1 || isOpen;

  return (
    <Accordion
      label={label}
      isOpen={isOpen}
      onToggle={handleToggle}
      size="custom"
      variant="hoverable"
      color={isDeployed ? 'text' : 'neutral'}
      header={
        <OptionalLink
          label={label}
          frameworks={frameworks}
          inAccordion
          className={isDeployed ? undefined : 'text-muted-foreground'}
          onClick={handleTitleClick}
        >
          {title}
        </OptionalLink>
      }
      headerClassName={cn(
        'group flex w-full items-center justify-between px-2.5 py-1.5 text-start text-sm font-medium',
        isDeployed ? 'text-text' : 'text-muted-foreground',
        headerClassName
      )}
      // Lets the grid item shrink so long titles ellipsize instead of scrolling
      contentClassName="min-w-0"
      iconClassName="size-3 opacity-70 transition-[transform,opacity] duration-300 group-hover:opacity-100"
      isActive={isSelfActive && !isSubSectionActive}
    >
      {children}
    </Accordion>
  );
};

export type NavItemData = {
  title: string;
  default?: {
    slugs?: string[];
    relativeUrl?: string;
    url?: string;
  };
  subSections?: Record<string, NavItemData>;
  frameworks?: string[];
  deployed?: boolean;
};

/** Whether a section is the displayed page itself. */
export const isSectionSelfActive = (
  section: NavItemData,
  activeSlugs: string[]
): boolean => {
  const slugs = section.default?.slugs ?? [];
  return (
    slugs.length > 0 &&
    slugs.length === activeSlugs.length &&
    slugs.every((segment, index) => segment === activeSlugs[index])
  );
};

const hasActiveChild = (
  section: NavItemData,
  activeSlugs: string[]
): boolean => {
  if (!section.subSections) return false;
  return Object.values(section.subSections).some(
    (subSection) =>
      isSectionSelfActive(subSection, activeSlugs) ||
      hasActiveChild(subSection, activeSlugs)
  );
};

type NavSectionItemProps = {
  sectionKey: string;
  sectionData: NavItemData;
  activeSlugs: string[];
  level: number;
  parentPath?: string;
  overviewText?: string;
};

export const NavSectionItem: FC<NavSectionItemProps> = ({
  sectionKey,
  sectionData,
  activeSlugs,
  level,
  parentPath,
  overviewText = 'Overview',
}) => {
  const sectionDefault = sectionData.default;
  const subSections = sectionData.subSections;
  const hasSubSections = Boolean(
    subSections && Object.keys(subSections).length > 0
  );

  const isSelfActive = isSectionSelfActive(sectionData, activeSlugs);
  const isSubSectionActive = hasActiveChild(sectionData, activeSlugs);
  const isActive = isSelfActive || isSubSectionActive;
  const isDefaultDeployed = sectionData.deployed !== false;
  const pathKey = parentPath
    ? `${parentPath}-${sectionKey}`
    : `doc-nav-${sectionKey}`;

  if (!hasSubSections) {
    return (
      <OptionalLink
        to={sectionDefault?.relativeUrl ?? ''}
        label={sectionData.title}
        isActive={isSelfActive && !isSubSectionActive}
        frameworks={sectionData.frameworks}
        isLevel1={level === 1}
        title={sectionData.title}
      >
        {sectionData.title}
      </OptionalLink>
    );
  }

  const isDefaultShowed = Boolean(sectionDefault?.relativeUrl);
  const overviewHasIcon = Boolean(
    isDefaultShowed && sectionData.frameworks?.some((f) => f !== 'all')
  );

  return (
    <NavAccordion
      label={sectionData.title}
      identifier={pathKey}
      title={sectionData.title}
      to={sectionDefault?.relativeUrl ?? sectionDefault?.url}
      isActive={isActive}
      isSelfActive={isSelfActive}
      isSubSectionActive={isSubSectionActive}
      activePath={activeSlugs.join('/')}
      defaultIsOpen={level === 1 ? isDefaultDeployed : false}
      frameworks={sectionData.frameworks}
      isLevel1={level === 1}
      hasDefaultSection={isDefaultShowed}
    >
      <ul className="m-0 ms-3 mt-1.5 flex list-none flex-col gap-y-2 border-s border-border/60 p-0 ps-2 text-sm">
        {sectionDefault?.relativeUrl && (
          <li>
            <OptionalLink
              to={sectionDefault.relativeUrl}
              label={`${overviewText}: ${sectionData.title}`}
              isActive={isSelfActive}
              frameworks={sectionData.frameworks}
              title={sectionData.title}
            >
              {overviewText}
            </OptionalLink>
          </li>
        )}
        {Object.entries(subSections!).map(([subKey, subData]) => {
          const subDataWithInheritedFrameworks: NavItemData = {
            ...subData,
            frameworks:
              subData.frameworks && subData.frameworks.length > 0
                ? subData.frameworks
                : overviewHasIcon
                  ? sectionData.frameworks
                  : subData.frameworks,
          };

          return (
            <li key={subKey} className={cn(isDefaultShowed && 'ms-2')}>
              <NavSectionItem
                sectionKey={subKey}
                sectionData={subDataWithInheritedFrameworks}
                activeSlugs={activeSlugs}
                level={level + 1}
                parentPath={pathKey}
                overviewText={overviewText}
              />
            </li>
          );
        })}
      </ul>
    </NavAccordion>
  );
};
