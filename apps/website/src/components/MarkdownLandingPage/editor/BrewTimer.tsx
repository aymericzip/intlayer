import { Button } from '@intlayer/design-system/button';
import { type FC, useEffect, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { formatSeconds, toBrewSeconds } from './brewTime';

type BrewTimerProps = {
  /** Attribute of the tag in the text, so a string. */
  minutes?: string;
};

/** Working countdown, called by its tag from the Markdown page. */
export const BrewTimer: FC<BrewTimerProps> = ({ minutes }) => {
  const { timer, start, pause, restart } = useIntlayer(
    'markdown-landing-editor'
  );
  const duration = toBrewSeconds(minutes);
  const [elapsed, setElapsed] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const remaining = Math.max(0, duration - elapsed);
  const isDone = remaining === 0;
  const isTicking = isRunning && !isDone;

  useEffect(() => {
    if (!isTicking) return;

    const interval = setInterval(
      () => setElapsed((previousElapsed) => previousElapsed + 1),
      1000
    );

    return () => clearInterval(interval);
  }, [isTicking]);

  const handleClick = () => {
    if (isDone) setElapsed(0);
    setIsRunning(!isTicking);
  };

  const action = isDone ? restart : isTicking ? pause : start;

  return (
    <div className="my-6 flex items-center justify-between gap-4 rounded-xl border border-text/10 bg-card py-3 ps-5 pe-3">
      <div className="flex flex-wrap items-baseline gap-x-4">
        <span
          role="timer"
          className="text-3xl font-medium text-foreground tabular-nums"
        >
          {formatSeconds(remaining)}
        </span>
        <span className="text-sm text-muted-foreground">{timer}</span>
      </div>
      <Button
        type="button"
        variant="outline"
        color="text"
        size="sm"
        roundedSize="full"
        label={action.value}
        onClick={handleClick}
      >
        {action}
      </Button>
    </div>
  );
};
