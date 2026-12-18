import type { FC, ReactNode } from 'react';
import { SettingsCard } from '#components/Dashboard/SettingsSectionLayout/SettingsCard';

type ExperimentCardProps = {
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
};

/** Titled card grouping one subject of an experiment page. */
export const ExperimentCard: FC<ExperimentCardProps> = ({
  title,
  description,
  children,
}) => (
  <SettingsCard>
    <section className="flex w-full min-w-0 flex-col gap-5 p-2">
      <header className="flex flex-col gap-1">
        <h3 className="text-base font-medium">{title}</h3>
        {description && (
          <p className="max-w-2xl text-sm text-neutral">{description}</p>
        )}
      </header>
      {children}
    </section>
  </SettingsCard>
);
