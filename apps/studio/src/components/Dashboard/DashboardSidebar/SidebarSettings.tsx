import { Button, buttonVariants } from '@intlayer/design-system/button';
import { RotateCcw, Settings } from '@intlayer/design-system/icons';
import { Checkbox } from '@intlayer/design-system/input';
import { Popover, PopoverHint } from '@intlayer/design-system/popover';
import { type ReactNode, useId } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  type SidebarSection,
  useSidebarSections,
} from '#hooks/useSidebarSections';
import { NAV_SECTIONS } from './navItems';

/** Controls the optional navigation links available to this project member. */
export const SidebarSettings = () => {
  const identifier = useId();
  const {
    visibleSections,
    resetSections,
    navigation,
    sections: headings,
  } = useIntlayer('dashboard-sidebar');
  const {
    sections,
    setSection,
    resetSections: handleReset,
    isCustomized,
  } = useSidebarSections();
  const labels: Record<SidebarSection, ReactNode> = {
    editor: navigation.editor.title,
    dictionaries: navigation.dictionaries.title,
    translate: navigation.translate.title,
    ide: navigation.ide.title,
    database: navigation.database.title,
    collections: navigation.collections.title,
    tags: navigation.tags.title,
    glossary: navigation.glossary.title,
    variants: navigation.variants.title,
    flags: navigation.flags.title,
    experiments: navigation.experiments.title,
    assets: navigation.assets.title,
    scanner: navigation.scanner.title,
    analytics: navigation.analytics.title,
  };

  const isAvailable = (id: string): id is SidebarSection =>
    id in labels && sections[id as SidebarSection] !== undefined;

  // Same groups and order as the sidebar
  const groups = NAV_SECTIONS.flatMap(({ headingKey, items }) => {
    const sectionIds = items.map(({ id }) => id).filter(isAvailable);

    return headingKey && sectionIds.length > 0
      ? [{ headingKey, sectionIds }]
      : [];
  });

  return (
    <Popover identifier={identifier}>
      <Popover.Trigger
        identifier={identifier}
        aria-label={visibleSections.value}
        className={buttonVariants({
          variant: 'hoverable',
          color: 'text',
          size: 'icon-md',
          className: 'text-text/70',
        })}
      >
        <Settings className="size-4" aria-hidden />
      </Popover.Trigger>
      <Popover.Panel
        identifier={identifier}
        aria-label={visibleSections.value}
        className="w-60 gap-1 p-2 shadow-lg"
        roundedSize="2xl"
        xAlign="center"
        displayArrow
      >
        <div className="flex items-center justify-between gap-2">
          <p className="px-2 py-1 text-sm font-medium text-text">
            {visibleSections}
          </p>
          <PopoverHint hint={resetSections} xAlign="end" className="shrink-0">
            <Button
              variant="hoverable"
              color="text"
              size="icon-sm"
              Icon={RotateCcw}
              label={resetSections.value}
              onClick={handleReset}
              disabled={!isCustomized}
            />
          </PopoverHint>
        </div>
        {groups.map(({ headingKey, sectionIds }) => (
          <fieldset
            key={headingKey}
            className="flex min-w-0 flex-col border-t border-neutral/15 pt-1"
          >
            <legend className="float-start w-full px-2 py-1 text-xs text-neutral">
              {headings[headingKey]}
            </legend>
            {sectionIds.map((section) => (
              <Checkbox
                key={section}
                name={`${identifier}-${section}`}
                label={labels[section]}
                labelClassName="rounded-xl [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-2xl p-2 hover:bg-text/5"
                size="md"
                checked={sections[section]}
                onChange={(event) => setSection(section, event.target.checked)}
              />
            ))}
          </fieldset>
        ))}
      </Popover.Panel>
    </Popover>
  );
};
