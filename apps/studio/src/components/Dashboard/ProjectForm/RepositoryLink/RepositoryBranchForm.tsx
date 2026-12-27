import { Button } from '@intlayer/design-system/button';
import { GitBranch } from '@intlayer/design-system/icons';
import { Input } from '@intlayer/design-system/input';
import { type FC, type FormEvent, useState } from 'react';
import { useIntlayer } from 'react-intlayer';

type RepositoryBranchFormProps = {
  /** Branch currently connected. */
  branch: string;
  /** Resolves to `false` when the configuration is missing on the branch. */
  onSave: (branch: string) => Promise<boolean>;
  disabled?: boolean;
};

/** Changes the branch of the connected repository. */
export const RepositoryBranchForm: FC<RepositoryBranchFormProps> = ({
  branch,
  onSave,
  disabled,
}) => {
  const content = useIntlayer('repository-branch');
  const [editedBranch, setEditedBranch] = useState(branch);
  const [isSaving, setIsSaving] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);

  const newBranch = editedBranch.trim();
  const isUnchanged = newBranch === '' || newBranch === branch;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (isUnchanged || isSaving) return;

    setIsSaving(true);
    setHasFailed(false);

    try {
      setHasFailed(!(await onSave(newBranch)));
    } catch {
      // ReactQueryProvider displays the error of the request
      setHasFailed(true);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <label
        htmlFor="repositoryBranch"
        className="flex items-center gap-2 text-sm font-medium"
      >
        <GitBranch className="size-4" aria-hidden />
        {content.branch}
      </label>
      <div className="flex items-center gap-2">
        <Input
          id="repositoryBranch"
          name="repositoryBranch"
          dir="ltr"
          autoComplete="off"
          spellCheck={false}
          value={editedBranch}
          onChange={(event) => {
            setEditedBranch(event.target.value);
            setHasFailed(false);
          }}
          disabled={disabled || isSaving}
          aria-invalid={hasFailed}
          aria-describedby="repositoryBranchHint"
        />
        <Button
          type="submit"
          variant="outline"
          color="text"
          label={content.save.value}
          isLoading={isSaving}
          disabled={disabled || isUnchanged || isSaving}
        >
          {content.save}
        </Button>
      </div>
      <p
        id="repositoryBranchHint"
        role={hasFailed ? 'alert' : undefined}
        className={hasFailed ? 'text-xs text-error' : 'text-xs text-neutral'}
      >
        {hasFailed ? content.configNotFound : content.description}
      </p>
    </form>
  );
};
