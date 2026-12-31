import { Info } from '@intlayer/design-system/icons';
import {
  PopoverPanel,
  PopoverTrigger,
  usePopoverIds,
} from '@intlayer/design-system/popover';
import {
  Website_Doc_ABTesting,
  Website_Doc_Analytics,
  Website_Doc_CLI_Scan,
  Website_Doc_Collections,
  Website_Doc_Database,
  Website_Doc_FeatureFlags,
  Website_Doc_IntlayerStudio,
  Website_Doc_IntlayerVisualEditor,
  Website_Doc_StudioAccount,
  Website_Doc_StudioContent,
  Website_Doc_StudioOrganization,
  Website_Doc_StudioProjects,
  Website_Doc_Variants,
} from '@intlayer/design-system/routes';
import { getLocalizedUrl } from 'intlayer';
import type { FC } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { Link } from '#components/Link/Link';

const POPOVER_IDENTIFIER = 'page-help';

/** Guide of each page. */
const DOCUMENTATION_URLS = {
  overview: Website_Doc_IntlayerStudio,
  editor: Website_Doc_IntlayerVisualEditor,
  translate: Website_Doc_StudioContent,
  dictionaries: Website_Doc_StudioContent,
  collections: Website_Doc_Collections,
  variants: Website_Doc_Variants,
  tags: Website_Doc_StudioContent,
  glossary: Website_Doc_StudioContent,
  assets: Website_Doc_StudioContent,
  database: Website_Doc_Database,
  flags: Website_Doc_FeatureFlags,
  experiments: Website_Doc_ABTesting,
  analytics: Website_Doc_Analytics,
  scanner: Website_Doc_CLI_Scan,
  ide: Website_Doc_StudioProjects,
  projects: Website_Doc_StudioProjects,
  organization: Website_Doc_StudioOrganization,
  profile: Website_Doc_StudioAccount,
} as const;

export type PageHelpKey = keyof typeof DOCUMENTATION_URLS;

/** Info icon next to the title of a page, sized after it. */
export const PageHelpTrigger: FC = () => {
  const { label } = useIntlayer('page-help');
  const { triggerId } = usePopoverIds(POPOVER_IDENTIFIER);

  return (
    <PopoverTrigger
      identifier={POPOVER_IDENTIFIER}
      id={triggerId}
      aria-label={label.value}
      className="ms-[0.4em] inline-flex cursor-pointer rounded-full align-middle text-neutral transition-colors hover:text-text"
    >
      <Info className="size-[max(0.6em,1rem)]" aria-hidden />
    </PopoverTrigger>
  );
};

type PageHelpPanelProps = { page: PageHelpKey };

/** What the page is for, and the link to its guide. */
export const PageHelpPanel: FC<PageHelpPanelProps> = ({ page }) => {
  const { descriptions, docLink } = useIntlayer('page-help');
  const { locale } = useLocale();

  return (
    <PopoverPanel
      identifier={POPOVER_IDENTIFIER}
      className="w-80 max-w-[90vw] gap-3 p-4 text-sm text-text"
    >
      <div>{descriptions[page]}</div>
      <Link
        to={getLocalizedUrl(DOCUMENTATION_URLS[page], locale)}
        label={docLink.value}
        color="text"
        underlined
        isExternalLink
        className="self-start"
      >
        {docLink.value}
      </Link>
    </PopoverPanel>
  );
};
