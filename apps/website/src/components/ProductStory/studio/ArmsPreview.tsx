import { AnimatedNumber } from '@intlayer/design-system/animated-number';
import { Button } from '@intlayer/design-system/button';
import { cn } from '@intlayer/design-system/utils';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ArmName } from './ArmName';
import { BrowserFrame } from './BrowserFrame';
import { SAMPLE_ARMS, type SampleArm } from './experimentSample';

const PERCENT_FORMAT = { style: 'percent' } as const;

type ArmsPreviewProps = {
  /** Whether everyone gets the winner. */
  isPromoted: boolean;
};

/**
 * Both versions of the page, side by side, as visitors get them. The button of
 * each page counts its clicks, as the goal of the experiment does.
 */
export const ArmsPreview: FC<ArmsPreviewProps> = ({ isPromoted }) => {
  const [clicks, setClicks] = useState<Record<SampleArm, number>>({
    default: 0,
    black_friday: 0,
  });
  const { headlines, pageText, pageAction, visitorsLabel, goalLabel } =
    useIntlayer('experiment-studio');
  const getShare = (arm: SampleArm) => {
    if (isPromoted) return arm === 'black_friday' ? 1 : 0;
    return 1 / SAMPLE_ARMS.length;
  };

  return (
    <div className="grid min-h-0 flex-1 grid-cols-2 gap-3 pb-3 md:gap-4 md:pb-5">
      {SAMPLE_ARMS.map((arm) => (
        <div
          key={arm}
          className={cn(
            'flex min-h-0 flex-col gap-2.5 transition-opacity duration-300',
            getShare(arm) === 0 && 'opacity-40'
          )}
        >
          <span className="flex h-6 items-center justify-between gap-2">
            <ArmName arm={arm} />
            <span className="text-xs text-muted-foreground">
              <AnimatedNumber value={getShare(arm)} format={PERCENT_FORMAT} />{' '}
              {visitorsLabel}
            </span>
          </span>
          <BrowserFrame url="storefront.example">
            <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 text-center md:gap-4 md:px-8">
              <span className="text-xl leading-tight font-medium text-balance md:text-3xl">
                {headlines[arm]}
              </span>
              <span className="text-xs text-balance text-muted-foreground md:text-sm">
                {pageText}
              </span>
              <Button
                label={pageAction.value}
                color="text"
                size="md"
                onClick={() =>
                  setClicks((current) => ({
                    ...current,
                    [arm]: current[arm] + 1,
                  }))
                }
              >
                {pageAction}
              </Button>
              <span
                dir="ltr"
                className="font-mono text-xs text-muted-foreground tabular-nums"
              >
                {goalLabel}: {clicks[arm]}
              </span>
            </div>
          </BrowserFrame>
        </div>
      ))}
    </div>
  );
};
