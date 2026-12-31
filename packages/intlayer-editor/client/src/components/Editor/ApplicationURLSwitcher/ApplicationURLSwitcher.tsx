import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { DropDown } from '@intlayer/design-system/drop-down';
import { Check, ChevronsUpDown } from '@intlayer/design-system/icons';
import type { FunctionComponent } from 'preact';
import { useIntlayer } from 'preact-intlayer';
import { useApplicationURL } from '../../../hooks/useApplicationURL';

const DROPDOWN_IDENTIFIER = 'application-url-switcher';

/** Host and path of a URL, without the protocol. */
const getDisplayedUrl = (url: string): string =>
  url.replace(/^https?:\/\//, '').replace(/\/$/, '');

/**
 * Selects the URL the editor opens among those of `auth.applicationURL`.
 * Nothing for an application served on a single URL.
 */
export const ApplicationURLSwitcher: FunctionComponent = () => {
  const { applicationURL, applicationURLs, selectApplicationURL } =
    useApplicationURL();
  const { triggerLabel, listLabel } = useIntlayer('application-url-switcher');

  if (!applicationURL || applicationURLs.length <= 1) return null;

  return (
    <DropDown identifier={DROPDOWN_IDENTIFIER}>
      <DropDown.Trigger
        identifier={DROPDOWN_IDENTIFIER}
        label={triggerLabel.value}
        variant="outline"
        color="text"
        // Matches the `sm` locale switcher trigger of the top bar
        size="custom"
        roundedSize="full"
        className="min-h-0 max-w-52 px-2 py-0.5 text-xs"
        IconRight={ChevronsUpDown}
        iconClassName="size-3"
      >
        <bdi dir="ltr" className="block truncate">
          {getDisplayedUrl(applicationURL)}
        </bdi>
      </DropDown.Trigger>
      <DropDown.Panel
        identifier={DROPDOWN_IDENTIFIER}
        isFocusable
        isOverable
        align="end"
      >
        <Container
          className="max-h-[80vh] min-w-48 p-1"
          transparency="xs"
          roundedSize="2xl"
          border
          borderColor="neutral"
          isScrollable
        >
          <ul aria-label={listLabel.value}>
            {applicationURLs.map((url) => (
              <li key={url}>
                <Button
                  label={url}
                  onClick={() => selectApplicationURL(url)}
                  isActive={url === applicationURL}
                  variant="hoverable"
                  color="text"
                  size="sm"
                  textAlign="left"
                  isFullWidth
                  IconRight={url === applicationURL ? Check : undefined}
                >
                  <bdi dir="ltr" className="whitespace-nowrap">
                    {getDisplayedUrl(url)}
                  </bdi>
                </Button>
              </li>
            ))}
          </ul>
        </Container>
      </DropDown.Panel>
    </DropDown>
  );
};
