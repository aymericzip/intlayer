import type { TechnologyUsage } from '@intlayer/backend-contract/scan';
import { AnimatedNumber } from '@intlayer/design-system/animated-number';
import { Button } from '@intlayer/design-system/button';
import { ChevronDown } from '@intlayer/design-system/icons';
import { Logo } from '@intlayer/design-system/logo';
import type { TechLogoName } from '@intlayer/design-system/tech-logo';
import { cn } from '@intlayer/design-system/utils';
import { type FC, useId, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useNumber } from 'react-intlayer/format';
import { EntityLogo } from '#components/EntityLogo/EntityLogo';
import { Skeleton } from '#components/Skeleton';

/** Logos of the detected technologies, by technology id. */
const TECHNOLOGY_LOGOS: Record<string, TechLogoName> = {
  nextjs: 'nextjs',
  nuxt: 'nuxt',
  remix: 'remix',
  'remix-3': 'remix',
  'tanstack-start': 'tanstack',
  'tanstack-router': 'tanstack',
  astro: 'astro',
  sveltekit: 'svelte',
  svelte: 'svelte',
  angular: 'angular',
  vue: 'vue',
  solid: 'solid',
  'solid-start': 'solid',
  react: 'react',
};

/** Technologies listed before the "show all" button. */
const COLLAPSED_COUNT = 5;

type TechnologyUsageListProps = {
  technologies: TechnologyUsage[];
  isPending: boolean;
  /** Technology filtering the hosts, if any. */
  selectedId: string | undefined;
  /** Called with `undefined` when the selected technology is clicked again. */
  onSelect: (technologyId: string | undefined) => void;
};

/** Technologies ranked by number of websites. A click filters the hosts. */
export const TechnologyUsageList: FC<TechnologyUsageListProps> = ({
  technologies,
  isPending,
  selectedId,
  onSelect,
}) => {
  const { websites, showAllTechnologies, showLessTechnologies } =
    useIntlayer('scans-admin-page');
  const listId = useId();
  const [isExpanded, setIsExpanded] = useState(false);
  const formatNumber = useNumber();
  const highestCount = Math.max(
    1,
    ...technologies.map(({ hostCount }) => hostCount)
  );

  // The selected technology stays visible once the list is folded
  const displayedTechnologies = technologies.filter(
    ({ id }, index) =>
      isExpanded || index < COLLAPSED_COUNT || id === selectedId
  );
  const toggleLabel = isExpanded
    ? showLessTechnologies.value
    : showAllTechnologies({ count: technologies.length }).value;

  return (
    <div className="flex w-full max-w-xl flex-col items-start gap-2">
      {/* The padding of the rows is outside: their logos line up with the title */}
      <ol
        id={listId}
        className="-mx-3 flex w-[calc(100%+1.5rem)] flex-col gap-1"
      >
        {isPending &&
          [1, 2, 3, 4, 5].map((technologyIndex) => (
            <li key={technologyIndex} className="px-3 py-2">
              <Skeleton className="h-9 w-full" />
            </li>
          ))}
        {displayedTechnologies.map(({ id, name, hostCount }) => (
          <li key={id} className="min-w-0">
            <Button
              label={`${name} (${websites.value}: ${formatNumber(hostCount)})`}
              variant="hoverable"
              color="text"
              size="custom"
              isFullWidth
              textAlign="left"
              isActive={id === selectedId}
              className="px-3 py-2"
              onClick={() => onSelect(id === selectedId ? undefined : id)}
            >
              <span className="flex w-full min-w-0 items-center gap-3">
                {id === 'intlayer' ? (
                  <span className="flex size-7 shrink-0 items-center justify-center">
                    <Logo aria-hidden className="size-4/5" />
                  </span>
                ) : (
                  <EntityLogo name={name} logo={TECHNOLOGY_LOGOS[id]} />
                )}
                <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="truncate font-medium" title={name}>
                      {name}
                    </span>
                    <span className="shrink-0 tabular-nums">
                      <AnimatedNumber value={hostCount} />
                    </span>
                  </span>
                  <span className="h-1 w-full overflow-hidden rounded-full bg-text/10">
                    <span
                      className="block h-full min-w-1 rounded-full bg-text/60"
                      style={{ width: `${(hostCount / highestCount) * 100}%` }}
                    />
                  </span>
                </span>
              </span>
            </Button>
          </li>
        ))}
      </ol>
      {technologies.length > COLLAPSED_COUNT && (
        <Button
          label={toggleLabel}
          variant="hoverable"
          color="text"
          size="sm"
          className="-ms-3"
          aria-expanded={isExpanded}
          aria-controls={listId}
          onClick={() => setIsExpanded((previous) => !previous)}
        >
          <span className="flex items-center gap-2">
            {toggleLabel}
            <ChevronDown
              aria-hidden
              className={cn(
                'size-4 transition-transform motion-reduce:transition-none',
                isExpanded && 'rotate-180'
              )}
            />
          </span>
        </Button>
      )}
    </div>
  );
};
