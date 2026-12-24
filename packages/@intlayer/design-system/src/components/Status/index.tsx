import { useHasBecomeVisible } from '@hooks/useHasBecomeVisible';
import { useTheme } from '@providers/ThemeProvider';
import { cn } from '@utils/cn';
import type { FC } from 'react';

/**
 * Status page badge, themed to match the page.
 *
 * The `src` waits for the resolved theme (unknown during SSR): starting from
 * `theme=undefined` and swapping it after hydration loaded the badge twice.
 * It also waits for the badge to come near: `loading="lazy"` starts thousands
 * of pixels ahead, which costs a third-party page to visitors who never get there.
 */
export const Status: FC<{ className?: string }> = ({ className, ...props }) => {
  const { resolvedTheme } = useTheme();
  const { elementRef, hasBecomeVisible } =
    useHasBecomeVisible<HTMLDivElement>();

  return (
    <div
      ref={elementRef}
      {...props}
      className={cn('w-full max-w-[200px] overflow-hidden rounded', className)}
    >
      <iframe
        title="Badge"
        src={
          resolvedTheme && hasBecomeVisible
            ? `https://status.intlayer.org/badge?theme=${resolvedTheme}`
            : undefined
        }
        loading="lazy"
        height="30"
        style={{
          width: '100%',
          colorScheme: 'light',
        }}
      />
    </div>
  );
};
