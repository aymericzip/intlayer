import { buttonVariants } from '@intlayer/design-system/button';
import { Checkbox } from '@intlayer/design-system/input';
import { PopoverStatic } from '@intlayer/design-system/popover';
import { Settings } from 'lucide-react';
import { useId } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useSidebarSections } from '#hooks/useSidebarSections';

/** Controls the optional navigation links available to this project member. */
export const SidebarSettings = () => {
  const identifier = useId();
  const { visibleSections, navigation } = useIntlayer('dashboard-sidebar');
  const { sections, setSection } = useSidebarSections();
  const labels = {
    database: navigation.database.title,
    variants: (
      <span>
        {navigation.variants.title} <bdi dir="ltr">(A/B)</bdi>
      </span>
    ),
    flags: navigation.flags.title,
  };

  return (
    <PopoverStatic identifier={identifier}>
      <PopoverStatic.Trigger
        identifier={identifier}
        aria-label={visibleSections.value}
        title={visibleSections.value}
        className={buttonVariants({
          variant: 'hoverable',
          color: 'text',
          size: 'icon-md',
          className: 'text-text/70',
        })}
      >
        <Settings className="size-4" aria-hidden />
      </PopoverStatic.Trigger>
      <PopoverStatic.Detail
        identifier={identifier}
        aria-label={visibleSections.value}
        className="w-60 gap-1 p-2 shadow-lg"
        roundedSize="2xl"
        xAlign="end"
      >
        <p className="px-2 py-1 text-xs font-semibold text-text/70">
          {visibleSections}
        </p>
        {(['database', 'variants', 'flags'] as const).map((section) =>
          sections[section] === undefined ? null : (
            <Checkbox
              key={section}
              name={`${identifier}-${section}`}
              label={labels[section]}
              labelClassName="rounded-lg p-2 hover:bg-text/5"
              size="md"
              checked={sections[section]}
              onChange={(event) => setSection(section, event.target.checked)}
            />
          )
        )}
      </PopoverStatic.Detail>
    </PopoverStatic>
  );
};
