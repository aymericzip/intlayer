import { DropDown } from '@intlayer/design-system/drop-down';
import { ChevronsUpDown, Globe } from '@intlayer/design-system/icons';
import type { ComponentProps, FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useApplicationURL } from '#hooks/useApplicationURL';
import { getDisplayedUrl } from '../ProjectForm/projectUrl';
import { focusSelectorMenu } from './focusSelectorMenu';
import { SelectorMenu } from './SelectorMenu';

type ApplicationDropdownProps = Partial<ComponentProps<typeof DropDown.Panel>>;

/**
 * Selects the URL that Studio opens: visual editor, scanner and visit link.
 * Nothing for an application served on a single URL.
 */
export const ApplicationDropdown: FC<ApplicationDropdownProps> = (props) => {
  const { applicationURL, applicationURLs, selectApplicationURL } =
    useApplicationURL();
  const {
    applicationTrigger,
    switchApplication,
    searchApplication,
    noApplicationFound,
  } = useIntlayer('dashboard-navbar');

  if (!applicationURL || applicationURLs.length <= 1) return null;

  return (
    <DropDown identifier="application-dropdown">
      <DropDown.Trigger
        identifier="application-dropdown"
        onClick={focusSelectorMenu}
        label={applicationTrigger.label.value}
        variant="hoverable"
        color="text"
        size="custom"
        textAlign="left"
        className="min-h-8 max-w-52 gap-1.5 rounded-lg! bg-transparent! px-2.5! py-1! text-sm font-medium transition-colors hover:bg-text/10!"
        IconRight={ChevronsUpDown}
        iconClassName="ms-1 size-3.5 opacity-70"
      >
        <span className="flex min-w-0 items-center gap-1.5">
          <Globe className="size-3.5 shrink-0" aria-hidden />
          <bdi className="truncate">{getDisplayedUrl(applicationURL)}</bdi>
        </span>
      </DropDown.Trigger>

      <DropDown.Panel isFocusable {...props} identifier="application-dropdown">
        <SelectorMenu
          title={switchApplication}
          items={applicationURLs.map((url) => ({
            id: url,
            name: getDisplayedUrl(url),
            icon: <Globe className="size-4 shrink-0" aria-hidden />,
          }))}
          selectedId={applicationURL}
          onSelect={selectApplicationURL}
          search={{
            placeholder: searchApplication.value,
            emptyMessage: noApplicationFound,
          }}
        />
      </DropDown.Panel>
    </DropDown>
  );
};
