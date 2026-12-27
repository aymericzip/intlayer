import { Button } from '@intlayer/design-system/button';
import { Input } from '@intlayer/design-system/input';
import {
  SettingsActions,
  SettingsCard,
  SettingsHeader,
} from '@intlayer/design-system/studio';
import { type FC, useState } from 'react';
import { Highlighted } from '../Highlighted';

type NameFormProps = {
  title: string;
  label: string;
  editLabel: string;
  name: string;
  onRename: (name: string) => void;
};

/** Name of a project or an organization. */
export const NameForm: FC<NameFormProps> = ({
  title,
  label,
  editLabel,
  name,
  onRename,
}) => {
  const [draft, setDraft] = useState(name);

  return (
    <SettingsCard>
      <div className="w-full">
        <SettingsHeader title={title} className="mb-4" />
        <Highlighted id="rename">
          <form
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              if (draft.trim()) onRename(draft.trim());
            }}
          >
            <label className="flex flex-col gap-2 text-sm font-medium">
              {label}
              <Input
                value={draft}
                onChange={(event) => setDraft(event.currentTarget.value)}
              />
            </label>
            <SettingsActions>
              <Button type="submit" label={editLabel} color="text">
                {editLabel}
              </Button>
            </SettingsActions>
          </form>
        </Highlighted>
      </div>
    </SettingsCard>
  );
};
