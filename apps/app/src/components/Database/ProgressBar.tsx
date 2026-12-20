type ProgressBarProps = { processed: number; total: number; label: string };

/** Show indeterminate progress until the job or migration reports a total. */
export const ProgressBar = ({ processed, total, label }: ProgressBarProps) => (
  <progress
    aria-label={label}
    max={total > 0 ? total : undefined}
    value={total > 0 ? processed : undefined}
    className="h-2 w-full appearance-none overflow-hidden rounded-full border-0 bg-neutral/20 accent-text [&::-moz-progress-bar]:bg-text [&::-webkit-progress-bar]:bg-transparent [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-text [&::-webkit-progress-value]:transition-[width]"
  />
);
