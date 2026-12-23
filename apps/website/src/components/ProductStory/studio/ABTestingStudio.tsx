import { SwitchSelector } from '@intlayer/design-system/switch-selector';
import type { MotionValue } from 'framer-motion';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ArmsPreview } from './ArmsPreview';
import { ExperimentResults, type ResultDetail } from './ExperimentResults';
import { StudioFrame, StudioView } from './StudioFrame';
import { useStoryCount, useStoryReached } from './useStoryCount';
import { useStoryOverrides } from './useStoryOverrides';

type ExperimentView = 'versions' | ResultDetail;

const EXPERIMENT_VIEWS = [
  'versions',
  'chart',
  'languages',
  'promotion',
] as const satisfies readonly ExperimentView[];

type ExperimentOverrides = {
  view: ExperimentView;
  isPromoted: boolean;
  isMerged: boolean;
};

type ABTestingStudioProps = {
  /** Position in the steps of the story, from 0 to 6. The IDE covers 0 to 2. */
  position: MotionValue<number>;
};

/**
 * Studio rebuilt in HTML with sample data, following the A/B testing story:
 * two versions, their results, then the winner for everyone.
 */
export const ABTestingStudio: FC<ABTestingStudioProps> = ({ position }) => {
  const { experimentName, runningLabel, viewsLabel, views } =
    useIntlayer('experiment-studio');

  // 4. Visitors are counted until a version wins
  const isResultsOpened = useStoryReached(position, 3.5);
  const progress = useStoryCount(position, [3.55, 3.92], 100);

  // 5. Then compared by language
  const isLanguagesOpened = useStoryReached(position, 4.5);

  // 6. The winner is served to everyone
  const isPromotionOpened = useStoryReached(position, 5.5);
  const isPromoted = useStoryReached(position, 5.85);

  const [overrides, override] =
    useStoryOverrides<ExperimentOverrides>(position);

  const getSceneView = (): ExperimentView => {
    if (isPromotionOpened) return 'promotion';
    if (isLanguagesOpened) return 'languages';
    return isResultsOpened ? 'chart' : 'versions';
  };
  const view = overrides.view ?? getSceneView();
  const isWinnerServed = overrides.isPromoted ?? isPromoted;

  return (
    <StudioFrame activePage="experiments">
      <div className="flex h-full flex-col px-3 md:px-6">
        <div className="flex h-14 shrink-0 items-center gap-3 md:h-16">
          <span className="truncate text-lg font-medium max-md:hidden">
            {experimentName}
          </span>
          <span className="rounded-full bg-success/15 px-2.5 py-0.5 text-xs max-md:hidden">
            {runningLabel}
          </span>
          <span className="ms-auto shrink-0">
            <SwitchSelector
              size="xs"
              aria-label={viewsLabel.value}
              value={view}
              choices={EXPERIMENT_VIEWS.map((experimentView) => ({
                content: views[experimentView].value,
                value: experimentView,
              }))}
              onChange={(nextView: ExperimentView) =>
                override({ view: nextView })
              }
            />
          </span>
        </div>
        <div className="relative min-h-0 flex-1">
          <StudioView isVisible={view === 'versions'}>
            <ArmsPreview isPromoted={isWinnerServed} />
          </StudioView>
          <StudioView isVisible={view !== 'versions'}>
            <ExperimentResults
              progress={isResultsOpened ? progress : 100}
              detail={view === 'versions' ? 'chart' : view}
              isPromoted={isWinnerServed}
              isMerged={overrides.isMerged ?? false}
              onPromote={() => override({ isPromoted: !isWinnerServed })}
              onMerge={() => override({ isMerged: !overrides.isMerged })}
            />
          </StudioView>
        </div>
      </div>
    </StudioFrame>
  );
};
