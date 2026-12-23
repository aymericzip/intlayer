import type { FC, ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProviderTabs } from '../RepositoryLink/ProviderTabs';
import type { RepositoryProvider } from '../RepositoryLink/types';

type GitImportOptionsProps = {
  selectedProvider?: RepositoryProvider | null;
  onSelectProvider: (provider: RepositoryProvider) => void;
  /** Overrides the default heading. */
  title?: ReactNode;
};

/** Provider choices of the project creation. */
export const GitImportOptions: FC<GitImportOptionsProps> = ({
  selectedProvider = null,
  onSelectProvider,
  title,
}) => {
  const content = useIntlayer('git-import-prompt');

  const steps = [
    content.create.steps.pickRepository,
    content.create.steps.detectConfig,
    content.create.steps.projectCreated,
  ];

  return (
    <div className="flex w-full flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <h2 className="pe-14 text-2xl font-bold tracking-tight sm:text-3xl">
          {title ?? content.create.firstProjectTitle}
        </h2>
        <p className="text-sm text-balance text-neutral">
          {content.create.firstProjectDescription}
        </p>
      </div>

      <ProviderTabs
        selectedProvider={selectedProvider}
        onSelectProvider={onSelectProvider}
        footer={
          <ol className="flex flex-col gap-1.5 text-xs text-neutral sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6 sm:gap-y-1 sm:text-sm">
            {steps.map((step, index) => (
              <li
                key={`step-${index + 1}`}
                className="flex items-center gap-1.5"
              >
                <span>{index + 1}.</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        }
      />
    </div>
  );
};
