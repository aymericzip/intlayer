import { Tag } from '@intlayer/design-system/tag';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import type { LanguagePair, ReviewerCategory } from '#/types/reviewer';

/** `EN → FR`, left to right in every locale. */
export const formatLanguagePair = (from: string, ...to: string[]): string =>
  `${from.toUpperCase()} → ${to.map((locale) => locale.toUpperCase()).join(', ')}`;

/** Language pairs a reviewer works on. */
export const LanguagePairTags: FC<{ languagePairs: LanguagePair[] }> = ({
  languagePairs,
}) => {
  const { languagePairsLabel } = useIntlayer('reviewer-card');

  if (languagePairs.length === 0) return null;

  return (
    <ul
      aria-label={languagePairsLabel.value}
      className="flex list-none flex-wrap gap-1.5 p-0"
    >
      {languagePairs.map(({ from, to }) => (
        <li key={`${from}-${to}`}>
          <Tag color="neutral" size="xs" dir="ltr">
            {formatLanguagePair(from, to)}
          </Tag>
        </li>
      ))}
    </ul>
  );
};

/** Skills of a reviewer. */
export const CategoryTags: FC<{ categories: ReviewerCategory[] }> = ({
  categories,
}) => {
  const { categories: categoriesLabel, categoryLabels } =
    useIntlayer('reviewer-filters');

  if (categories.length === 0) return null;

  return (
    <ul
      aria-label={categoriesLabel.value}
      className="flex list-none flex-wrap gap-1.5 p-0"
    >
      {categories.map((category) => (
        <li key={category}>
          <Tag color="text" size="xs">
            {categoryLabels[category]}
          </Tag>
        </li>
      ))}
    </ul>
  );
};
