import { Button } from '@intlayer/design-system/button';
import type { FunctionComponent } from 'preact';
import { useIntlayer } from 'preact-intlayer';
import type { PageDetectionResult } from '../../detector/types';
import { getShowcaseSubmitUrl } from '../../showcase/getShowcaseSubmitUrl';
import { PanelSection } from './PanelSection';

/** Invites the user to submit a site built with Intlayer to the showcase. */
export const ShowcaseSuggestion: FunctionComponent<{
  detection: PageDetectionResult;
}> = ({ detection }) => {
  const { title, description, submitButton } = useIntlayer(
    'showcase-suggestion'
  );

  const openSubmitPage = (): void => {
    void chrome.tabs.create({
      url: getShowcaseSubmitUrl(detection.url, detection.siteName),
    });
  };

  return (
    <PanelSection title={title}>
      <p className="m-0 leading-relaxed text-muted-foreground">{description}</p>
      <Button
        label={submitButton.value}
        variant="outline"
        color="text"
        roundedSize="full"
        isFullWidth
        onClick={openSubmitPage}
      >
        {submitButton}
      </Button>
    </PanelSection>
  );
};
