import { MaxHeightSmoother } from '@intlayer/design-system/max-height-smoother';
import { cn } from '@intlayer/design-system/utils';
import type { FC, PropsWithChildren, ReactNode } from 'react';

type SettingsHeaderProps = {
  title: ReactNode;
  description?: ReactNode;
  /** Quiet number next to the title, e.g. the members. */
  count?: number;
  /** Short marks next to the title, e.g. the plan. */
  tag?: ReactNode;
  /** Buttons at the end of the row. */
  actions?: ReactNode;
  className?: string;
};

/** Title of a settings card, with its actions. */
export const SettingsHeader: FC<SettingsHeaderProps> = ({
  title,
  description,
  count,
  tag,
  actions,
  className,
}) => (
  <header
    className={cn(
      'flex w-full flex-wrap items-start justify-between gap-x-6 gap-y-3',
      className
    )}
  >
    <div className="flex min-w-0 flex-1 basis-60 flex-col gap-1">
      <h3 className="flex min-h-8 items-center gap-2 text-lg font-medium text-text">
        {title}
        {count !== undefined && (
          <span className="text-sm font-normal text-neutral tabular-nums">
            {count}
          </span>
        )}
        {tag}
      </h3>
      {description && (
        <p className="max-w-prose text-sm text-neutral">{description}</p>
      )}
    </div>
    {actions && (
      <div className="flex shrink-0 flex-wrap items-center gap-1">
        {actions}
      </div>
    )}
  </header>
);

/** List of `SettingsRow`, separated by hairlines. */
export const SettingsRows: FC<PropsWithChildren<{ className?: string }>> = ({
  children,
  className,
}) => (
  <div
    className={cn(
      'flex w-full flex-col divide-y divide-neutral/20 border-t border-neutral/20',
      className
    )}
  >
    {children}
  </div>
);

type SettingsRowProps = {
  title: ReactNode;
  description?: ReactNode;
  /** Switch or button at the end of the row. */
  control: ReactNode;
  /** Shown under the row, e.g. the fields that the switch reveals. */
  children?: ReactNode;
};

/** One option: what it does, then its control. */
export const SettingsRow: FC<SettingsRowProps> = ({
  title,
  description,
  control,
  children,
}) => (
  <div className="flex flex-col py-4">
    <div className="flex items-center justify-between gap-6">
      <div className="flex min-w-0 flex-col gap-1">
        <h4 className="text-sm font-medium text-text">{title}</h4>
        {description && (
          <p className="max-w-md text-sm text-neutral">{description}</p>
        )}
      </div>
      <div className="shrink-0">{control}</div>
    </div>
    {children}
  </div>
);

type SettingsCollapseProps = PropsWithChildren<{ isOpen: boolean }>;

/**
 * Fields revealed by a switch. The animation clips its content: the fields are
 * inset by the width of their focus ring, which stays visible.
 */
export const SettingsCollapse: FC<SettingsCollapseProps> = ({
  isOpen,
  children,
}) => (
  <div className="-mx-2" inert={!isOpen}>
    <MaxHeightSmoother isHidden={!isOpen}>
      <div className="flex flex-col gap-4 px-2 pt-4 pb-2">{children}</div>
    </MaxHeightSmoother>
  </div>
);

/** Row of buttons that ends a settings form. */
export const SettingsActions: FC<PropsWithChildren> = ({ children }) => (
  <div className="flex w-full flex-wrap justify-end gap-2">{children}</div>
);

type SettingsDetailProps = PropsWithChildren<{ label: ReactNode }>;

/** Read-only value of a `<dl>`: its label, then the value. */
export const SettingsDetail: FC<SettingsDetailProps> = ({
  label,
  children,
}) => (
  <div className="grid gap-x-6 gap-y-1.5 py-3 text-sm sm:grid-cols-[10rem_minmax(0,1fr)]">
    <dt className="text-neutral">{label}</dt>
    <dd className="min-w-0 wrap-anywhere text-text">{children}</dd>
  </div>
);
