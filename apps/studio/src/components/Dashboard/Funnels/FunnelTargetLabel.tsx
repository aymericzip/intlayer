import type { FunnelTarget } from '@intlayer/backend-contract/analytics';
import { FileText, Target } from '@intlayer/design-system/icons';
import type { FC } from 'react';

/** Page or signal: its icon, then its path or name. */
export const FunnelTargetLabel: FC<{ target: FunnelTarget }> = ({ target }) => {
  const Icon = target.type === 'goal' ? Target : FileText;

  return (
    <span className="flex min-w-0 items-center gap-1.5">
      <Icon className="size-3.5 shrink-0 text-neutral" aria-hidden />
      <bdi dir="ltr" className="truncate font-mono text-sm text-text">
        {target.value}
      </bdi>
    </span>
  );
};
