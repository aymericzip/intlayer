import { useSession } from '@intlayer/design-system/api';
import { useDevice } from '@intlayer/design-system/hooks';
import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import { SETTINGS_WIDTH_CLASS_NAME } from '@intlayer/design-system/studio';
import { TabSelector } from '@intlayer/design-system/tab-selector';
import { cn } from '@intlayer/design-system/utils';
import type { ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';
import { MOBILE_MAX_WIDTH } from '#utils/breakpoints';
import { iconMap } from '../DashboardSidebar/DashboardSidebar';
import {
  getSettingsSections,
  type SettingsScope,
  type SettingsSectionId,
} from './settingsSections';
import { useHashSection } from './useHashSection';

type SettingsSectionLayoutProps<Scope extends SettingsScope> = {
  scope: Scope;
  /** Content of each section. Only the active one is rendered. */
  contents: Record<SettingsSectionId<Scope>, ReactNode>;
};

/**
 * Settings page split into sections, navigated from the dashboard sidebar, or
 * from a horizontally scrolling row on mobile, where the sidebar is hidden.
 * The active section lives in the URL hash so it survives reloads and can be
 * linked to.
 */
export const SettingsSectionLayout = <Scope extends SettingsScope>({
  scope,
  contents,
}: SettingsSectionLayoutProps<Scope>) => {
  const { navigationLabel, sections: labels } = useIntlayer(
    'settings-section-layout'
  );
  const { session } = useSession();
  // Same breakpoint as the sidebar, so exactly one navigation is displayed.
  const { isMobile } = useDevice(MOBILE_MAX_WIDTH);
  const sections = getSettingsSections(scope, session?.roles);
  const [activeSectionId, setActiveSectionId] = useHashSection(
    sections.map((section) => section.id)
  );
  const activeSection = sections.find(
    (section) => section.id === activeSectionId
  );

  if (!activeSection) return null;

  return (
    <div className="flex w-full min-w-0 flex-col gap-6">
      {isMobile && (
        <nav aria-label={navigationLabel.value} className="min-w-0">
          <ScrollFade
            orientation="horizontal"
            className="[scrollbar-width:none]"
          >
            <TabSelector
              // The selector observes the tabs it mounted with: remount on change.
              key={sections.map((section) => section.id).join()}
              selectedChoice={activeSection.id}
              tabs={sections.map((section) => {
                const Icon = iconMap[section.icon];

                return (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => setActiveSectionId(section.id)}
                    className={cn(
                      'relative flex shrink-0 cursor-pointer items-center justify-start gap-3 rounded-lg px-4 py-2 text-start text-sm whitespace-nowrap transition-colors',
                      section.tone === 'danger'
                        ? 'text-error/80 hover:text-error aria-selected:text-error'
                        : 'text-text/80 hover:text-text aria-selected:text-text'
                    )}
                  >
                    <Icon className="size-4 shrink-0" aria-hidden />
                    <span>{labels[section.labelKey]}</span>
                  </button>
                );
              })}
              hoverable
              color="text"
              orientation="horizontal"
              className="w-max gap-1"
            />
          </ScrollFade>
        </nav>
      )}

      <section
        aria-label={labels[activeSection.labelKey].value}
        className={cn(SETTINGS_WIDTH_CLASS_NAME, 'flex flex-col gap-4')}
      >
        {contents[activeSection.id]}
      </section>
    </div>
  );
};
