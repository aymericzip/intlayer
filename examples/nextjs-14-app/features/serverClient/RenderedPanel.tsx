import type { FC, ReactNode } from 'react';
import { StatusDot } from '../../components/ui/StatusDot';

type RenderedPanelProps = {
  /** Where the panel rendered, such as "Rendered on the server". */
  badge: ReactNode;
  /** Lights the dot of the badge. */
  isLive: boolean;
  heading: ReactNode;
  /** Shown under the facts, such as a button. */
  action?: ReactNode;
  children: ReactNode;
};

/**
 * Frame shared by the two panels. Has no directive and no hook, so it renders
 * as a Server Component under `ServerPanel` and as a Client Component under
 * `ClientPanel`.
 */
export const RenderedPanel: FC<RenderedPanelProps> = ({
  badge,
  isLive,
  heading,
  action,
  children,
}) => (
  <div className="min-w-0 rounded-xl border border-border bg-card p-4">
    <p className="flex items-center gap-2 text-xs font-medium text-neutral">
      <StatusDot isActive={isLive} />
      {badge}
    </p>
    <h3 className="mt-3 text-lg font-medium">{heading}</h3>
    <dl className="mt-3">{children}</dl>
    {action && <div className="mt-3">{action}</div>}
  </div>
);

/** One label and its value in a panel. */
export const PanelFact: FC<{ label: ReactNode; children: ReactNode }> = ({
  label,
  children,
}) => (
  <div className="flex items-baseline justify-between gap-4 border-b border-border py-2 last:border-b-0">
    <dt className="shrink-0 text-sm text-neutral">{label}</dt>
    <dd className="min-w-0 text-end text-sm">{children}</dd>
  </div>
);
