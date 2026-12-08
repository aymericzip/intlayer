import { Button } from '@intlayer/design-system/button';
import { H3 } from '@intlayer/design-system/headers';
import { Plus } from 'lucide-react';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { GitImportPrompt } from './GitImportPrompt';

type NoProjectViewProps = {
  onClickCreateProject: () => void;
};

/**
 * Empty state of the project list: import from a Git repository first,
 * create a blank project as the fallback.
 */
export const NoProjectView: FC<NoProjectViewProps> = ({
  onClickCreateProject,
}) => {
  const {
    createProjectButton,
    createProjectTitle,
    createProjectDescription,
    orSeparator,
  } = useIntlayer('project-form');

  return (
    <div className="flex size-full max-w-120 flex-1 flex-col items-center justify-center gap-8 py-2">
      <div className="flex flex-col items-center gap-1 text-center">
        <H3 className="mb-0">{createProjectTitle}</H3>
        <p className="text-sm text-balance text-neutral">
          {createProjectDescription}
        </p>
      </div>

      <GitImportPrompt mode="create" />

      <div className="flex w-full items-center gap-3 text-sm text-neutral">
        <span className="h-px flex-1 bg-neutral/20" aria-hidden="true" />
        <span>{orSeparator}</span>
        <span className="h-px flex-1 bg-neutral/20" aria-hidden="true" />
      </div>

      <Button
        color="text"
        label={createProjectButton.ariaLabel.value}
        isFullWidth={false}
        variant="fade"
        roundedSize="xl"
        onClick={onClickCreateProject}
        Icon={Plus}
      >
        {createProjectButton.text}
      </Button>
    </div>
  );
};
