import { Button } from '@intlayer/design-system/button';
import { Input } from '@intlayer/design-system/input';
import { type FC, useState } from 'react';
import { GuideCard } from '../GuideCard';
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
    <GuideCard title={title}>
      <Highlighted id="rename" className="flex flex-col gap-3">
        <label className="flex flex-col gap-2 text-xs font-medium">
          {label}
          <Input
            size="sm"
            value={draft}
            onChange={(event) => setDraft(event.currentTarget.value)}
          />
        </label>
        <Button
          label={editLabel}
          color="text"
          size="sm"
          isFullWidth
          disabled={draft.trim() === '' || draft === name}
          onClick={() => onRename(draft.trim())}
        >
          {editLabel}
        </Button>
      </Highlighted>
    </GuideCard>
  );
};
