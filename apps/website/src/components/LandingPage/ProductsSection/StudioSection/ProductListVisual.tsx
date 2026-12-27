import { ArrowRight } from '@intlayer/design-system/icons';
import {
  Website_ABTesting_Path,
  Website_Analytics_Path,
  Website_CMS_Path,
  Website_Database_Path,
  Website_FeatureFlags_Path,
  Website_TMS_Path,
} from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Link } from '~/components/Link/Link';

/** Products found in Studio, by key of their label in `landing-list`. */
const STUDIO_PRODUCTS = [
  { contentKey: 'cms', path: Website_CMS_Path },
  { contentKey: 'tms', path: Website_TMS_Path },
  { contentKey: 'featureFlags', path: Website_FeatureFlags_Path },
  { contentKey: 'abTest', path: Website_ABTesting_Path },
  { contentKey: 'analytics', path: Website_Analytics_Path },
  { contentKey: 'database', path: Website_Database_Path },
] as const;

/** Products of Studio, each linking to its own page. */
export const ProductListVisual: FC = () => {
  const content = useIntlayer('landing-list');

  return (
    <ul className="divide-y divide-text/10">
      {STUDIO_PRODUCTS.map(({ contentKey, path }) => (
        <li key={contentKey}>
          <Link
            to={path}
            label={content[contentKey].value}
            color="custom"
            underlined={false}
            className="group/product flex w-full items-center justify-between gap-4 py-2.5 text-sm text-foreground hover:no-underline md:py-3"
          >
            <span className="decoration-[1.5] underline-offset-4 group-hover/product:underline group-focus-visible/product:underline">
              {content[contentKey]}
            </span>
            <ArrowRight
              aria-hidden
              className="size-4 shrink-0 text-muted-foreground transition-transform duration-300 group-hover/product:translate-x-1 motion-reduce:transition-none rtl:rotate-180 rtl:group-hover/product:-translate-x-1"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
};
