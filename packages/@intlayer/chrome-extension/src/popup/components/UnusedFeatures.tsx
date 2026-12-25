import type { SiteFeature } from '@intlayer/backend-contract/siteFeatures';
import { Button } from '@intlayer/design-system/button';
import { Link } from '@intlayer/design-system/link';
import {
  Website_Doc_ABTesting_Path,
  Website_Doc_Analytics_Path,
  Website_Doc_Database_Path,
  Website_Doc_FeatureFlags_Path,
  Website_Origin,
} from '@intlayer/design-system/routes';
import type { FunctionComponent } from 'preact';
import { useIntlayer } from 'preact-intlayer';
import { useState } from 'preact/hooks';
import { DetailsPopover } from './DetailsPopover';

const DOC_PATHS: Readonly<Record<SiteFeature, string>> = {
  analytics: Website_Doc_Analytics_Path,
  liveContent: '/doc/concept/live-sync',
  flags: Website_Doc_FeatureFlags_Path,
  experiments: Website_Doc_ABTesting_Path,
  database: Website_Doc_Database_Path,
};

/** Features the project does not use, and how to set them up. */
export const UnusedFeatures: FunctionComponent<{
  features: SiteFeature[];
}> = ({ features }) => {
  const { unusedFeatures, unusedNote, documentation, names, test } =
    useIntlayer('site-features');
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="flex flex-col gap-3 border-t border-text/10 pt-4">
      <Button
        label={unusedFeatures.value}
        variant="link"
        color="text"
        size="sm"
        className="self-start px-0!"
        aria-expanded={isExpanded}
        aria-controls="unused-features"
        onClick={() => setIsExpanded((isCurrent) => !isCurrent)}
      >
        {unusedFeatures}
      </Button>
      {isExpanded && (
        <ul
          id="unused-features"
          className="m-0 flex list-none flex-col gap-3 p-0"
        >
          {features.map((feature) => (
            <li key={feature} className="flex items-center gap-2">
              <div className="min-w-0 flex-1">
                <DetailsPopover
                  identifier={`unused-${feature}`}
                  trigger={
                    <span className="text-sm text-muted-foreground underline decoration-dotted underline-offset-4">
                      {names[feature]}
                    </span>
                  }
                >
                  <p className="m-0">{unusedNote}</p>
                  <Link
                    href={`${Website_Origin}${DOC_PATHS[feature]}`}
                    label={documentation.value}
                    isExternalLink
                    color="text"
                  >
                    {documentation}
                  </Link>
                </DetailsPopover>
              </div>
              <Button
                variant="outline"
                color="text"
                size="sm"
                roundedSize="full"
                label={test.value}
                disabled
              >
                {test}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
