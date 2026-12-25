import { TechnologyMark } from '@intlayer/design-system/scan-report';
import type { TechnologyCategory } from '@intlayer/engine/scan/detection';
import type { FunctionComponent } from 'preact';
import { useIntlayer } from 'preact-intlayer';
import type { DetectedTechnology } from '../../detector/types';
import { DetailsPopover } from './DetailsPopover';

/** Categories in display order: the translation stack first. */
const CATEGORY_ORDER: readonly TechnologyCategory[] = [
  'i18n-library',
  'tms',
  'translation-proxy',
  'framework',
  'cms',
];

/**
 * Detected technologies, by category. Each one shows its version and the signal
 * it was detected from in a popover. A missing i18n library or TMS is told.
 */
export const TechnologyList: FunctionComponent<{
  technologies: DetectedTechnology[];
}> = ({ technologies }) => {
  const { categories, noI18nLibrary, noTms, versionLabel, evidenceLabel } =
    useIntlayer('technology-list');

  const getCategoryLabel = (category: TechnologyCategory) =>
    category in categories
      ? categories[category as keyof typeof categories]
      : category;

  const hasCategory = (category: TechnologyCategory): boolean =>
    technologies.some((technology) => technology.category === category);

  const sortedTechnologies = CATEGORY_ORDER.flatMap((category) =>
    technologies.filter((technology) => technology.category === category)
  );

  return (
    <div className="flex flex-col gap-3">
      {sortedTechnologies.length > 0 && (
        <ul className="m-0 flex list-none flex-col gap-1 p-0">
          {sortedTechnologies.map(
            ({ id, name, version, category, evidence }) => (
              <li key={id}>
                <DetailsPopover
                  identifier={`technology-${id}`}
                  trigger={
                    <span className="flex items-center gap-3 py-1">
                      <TechnologyMark id={id} name={name} size="sm" />
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate font-medium text-text">
                          {name}
                        </span>
                        <span className="flex gap-2 truncate text-xs text-muted-foreground">
                          {getCategoryLabel(category)}
                          {version && (
                            <bdi dir="ltr" className="font-mono">
                              {version}
                            </bdi>
                          )}
                        </span>
                      </span>
                    </span>
                  }
                >
                  <p className="m-0 font-medium text-text">{name}</p>
                  {version && (
                    <p className="m-0 text-muted-foreground">
                      {versionLabel}{' '}
                      <bdi dir="ltr" className="font-mono text-text">
                        {version}
                      </bdi>
                    </p>
                  )}
                  <p className="m-0 text-muted-foreground">
                    {evidenceLabel}{' '}
                    <bdi dir="ltr" className="font-mono break-all text-text">
                      {evidence}
                    </bdi>
                  </p>
                </DetailsPopover>
              </li>
            )
          )}
        </ul>
      )}
      {!hasCategory('i18n-library') && (
        <p className="m-0 text-xs text-muted-foreground">{noI18nLibrary}</p>
      )}
      {!hasCategory('tms') && (
        <p className="m-0 text-xs text-muted-foreground">{noTms}</p>
      )}
    </div>
  );
};
