import { Button } from '@intlayer/design-system/button';
import { App_Dashboard_Experiments_Path } from '@intlayer/design-system/routes';
import type { FunctionComponent } from 'preact';
import { useIntlayer } from 'preact-intlayer';
import {
  clearForcedArms,
  getForcedArm,
  getForcedArmUrl,
  getUnforcedUrl,
} from '../../features/forcedArm';
import { useStudioData } from '../../features/useStudioData';
import { FeatureRow } from './FeatureRow';
import type { StudioFeatureProps } from './studioFeatureProps';

/** A/B tests of the site, each arm shown in the inspected tab on demand. */
export const ExperimentPreview: FunctionComponent<
  StudioFeatureProps & {
    tabId: number | null;
    pageUrl: string;
    onNavigate: (url: string) => void;
  }
> = ({
  backendUrl,
  studioUrl,
  scope,
  isOpen,
  onOpen,
  tabId,
  pageUrl,
  onNavigate,
}) => {
  const { names, experiments: content } = useIntlayer('site-features');
  const { state, reload } = useStudioData('getSiteExperiments', {
    backendUrl,
    scope,
    isEnabled: isOpen,
  });
  const experiments = state.step === 'ready' ? state.data : [];

  const stopPreview = async (): Promise<void> => {
    if (tabId === null) return;

    await clearForcedArms(tabId);

    const unforcedUrl = getUnforcedUrl(pageUrl);
    if (unforcedUrl === pageUrl) await chrome.tabs.reload(tabId);
    else onNavigate(unforcedUrl);
  };

  return (
    <FeatureRow
      label={names.experiments}
      onTest={isOpen ? reload : onOpen}
      state={state}
      studioUrl={`${studioUrl}${App_Dashboard_Experiments_Path}`}
    >
      <p className="m-0 text-xs text-muted-foreground">
        {experiments.length === 0 ? content.empty : content.note}
      </p>
      {experiments.length > 0 && (
        <>
          <ul className="m-0 flex max-h-72 list-none flex-col gap-4 overflow-y-auto p-0 text-xs">
            {experiments.map(({ key, name, status, flagKey, arms }) => (
              <li key={key} className="flex flex-col gap-2">
                <span className="flex justify-between gap-3">
                  <bdi className="min-w-0 truncate text-text">{name}</bdi>
                  <span className="shrink-0 text-muted-foreground">
                    {content.statuses[status]}
                  </span>
                </span>
                <span className="flex flex-wrap gap-2" dir="ltr">
                  {arms.map(({ value }) => {
                    const isShown = getForcedArm(pageUrl, flagKey) === value;

                    return (
                      <Button
                        key={String(value)}
                        label={`${name}: ${value}`}
                        variant={isShown ? 'default' : 'outline'}
                        color="text"
                        size="sm"
                        roundedSize="full"
                        aria-pressed={isShown}
                        onClick={() =>
                          onNavigate(getForcedArmUrl(pageUrl, flagKey, value))
                        }
                      >
                        {String(value)}
                      </Button>
                    );
                  })}
                </span>
              </li>
            ))}
          </ul>
          <Button
            label={content.stop.value}
            variant="link"
            color="text"
            size="sm"
            className="self-start px-0!"
            onClick={() => void stopPreview()}
          >
            {content.stop}
          </Button>
        </>
      )}
    </FeatureRow>
  );
};
