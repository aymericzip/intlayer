import { useDevice } from '@intlayer/design-system/hooks';
import { TabSelector } from '@intlayer/design-system/tab-selector';
import { cn } from '@intlayer/design-system/utils';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useHashSection } from './useHashSection';

export type SettingsSection<SectionId extends string> = {
  /** Stable id, also used as the URL hash (`#members`). */
  id: SectionId;
  label: string;
  icon: LucideIcon;
  content: ReactNode;
  /** `danger` renders the entry in the error color, set apart at the end. */
  tone?: 'default' | 'danger';
};

type SettingsSectionLayoutProps<SectionId extends string> = {
  sections: SettingsSection<SectionId>[];
  className?: string;
  /** Desktop-only: sections are navigated from the dashboard sidebar. */
  hideNavigation?: boolean;
};

/** Widest viewport showing the horizontal row: Tailwind's `md` starts at 768px. */
const HORIZONTAL_NAVIGATION_MAX_WIDTH = 767;

/**
 * Settings page split into sections: a vertical tab selector on desktop (a
 * horizontally scrolling row on mobile) and only the active section rendered.
 * The active section lives in the URL hash so it survives reloads and can be
 * linked to.
 */
export const SettingsSectionLayout = <SectionId extends string>({
  sections,
  className,
  hideNavigation = false,
}: SettingsSectionLayoutProps<SectionId>) => {
  const { navigationLabel } = useIntlayer('settings-section-layout');
  const { isMobileScreen } = useDevice(HORIZONTAL_NAVIGATION_MAX_WIDTH);
  const [activeSectionId, setActiveSectionId] = useHashSection(
    sections.map((section) => section.id)
  );
  const activeSection =
    sections.find((section) => section.id === activeSectionId) ?? sections[0];
  // The sidebar is hidden on mobile, so the horizontal tabs stay there.
  const showNavigation = !hideNavigation || isMobileScreen;

  if (!activeSection) return null;

  return (
    <div
      className={cn(
        showNavigation
          ? 'grid w-full min-w-0 items-start gap-6 md:grid-cols-[12rem_minmax(0,1fr)] lg:gap-12'
          : 'flex w-full min-w-0 justify-center',
        className
      )}
    >
      {showNavigation && (
        <nav
          aria-label={navigationLabel.value}
          className="min-w-0 md:sticky md:top-24"
        >
          <TabSelector
            // The selector observes the tabs it mounted with: remount on change.
            key={sections.map((section) => section.id).join()}
            selectedChoice={activeSection.id}
            tabs={sections.map((section) => {
              const isDanger = section.tone === 'danger';
              const Icon = section.icon;

              return (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => setActiveSectionId(section.id)}
                  title={section.label}
                  className={cn(
                    'relative flex shrink-0 cursor-pointer items-center justify-start gap-3 rounded-lg px-4 py-2 text-start text-sm whitespace-nowrap transition-colors md:w-full',
                    isDanger
                      ? 'text-error/80 hover:text-error aria-selected:text-error md:mt-5 md:before:absolute md:before:inset-x-0 md:before:-top-3 md:before:border-t md:before:border-dotted md:before:border-neutral/20'
                      : 'text-text/80 hover:text-text aria-selected:text-text'
                  )}
                >
                  <Icon className="size-4 shrink-0" aria-hidden />
                  {/* Ellipsis in the fixed-width column; the title shows it all. */}
                  <span className="min-w-0 truncate">{section.label}</span>
                </button>
              );
            })}
            hoverable
            color="text"
            orientation={isMobileScreen ? 'horizontal' : 'vertical'}
            className="gap-1 overflow-x-auto md:flex-col md:items-stretch md:overflow-visible"
          />
        </nav>
      )}

      <section
        aria-label={activeSection.label}
        className="mx-auto flex w-full max-w-3xl min-w-0 flex-col gap-4"
      >
        {activeSection.content}
      </section>
    </div>
  );
};
