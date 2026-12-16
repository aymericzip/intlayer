import type {
  DatabaseTableOptionsAPI,
  DatabaseVariantValue,
} from '@intlayer/backend-contract/database';
import { getVariantKey } from '@intlayer/db/core';
import { Button } from '@intlayer/design-system/button';
import { Input } from '@intlayer/design-system/input';
import { PopoverHint } from '@intlayer/design-system/popover';
import { Select } from '@intlayer/design-system/select';
import { Plus, X } from 'lucide-react';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { DatabaseTabs, databaseTabClassName } from '../DatabaseTabs';
import {
  getVariantNameIssue,
  toObjectVariant,
  type VariantDimension,
} from '../utils/variantFields';

/** A variant added in the form, saved with its first override. */
export type DraftVariant = {
  variant: DatabaseVariantValue;
  variantKey: string;
};

type VariantKind = 'named' | 'composed';

type NewVariantFormProps = {
  options: Pick<DatabaseTableOptionsAPI, 'variants'>;
  /** Keys of the variants the record already has. */
  existingKeys: string[];
  onAdd: (variant: DraftVariant) => void;
};

const EMPTY_DIMENSION: VariantDimension = { key: '', value: '' };

/**
 * Adds a variant to a record (UI-41): a name (`short_title`), or criteria
 * composing an object variant (`{ country: 'fr', target: 'MARKETING' }`)
 * when the table allows them.
 */
export const NewVariantForm: FC<NewVariantFormProps> = ({
  options,
  existingKeys,
  onAdd,
}) => {
  const { variants: content } = useIntlayer('database-record-form');
  const { names, objects } = options.variants;
  const allowedNewNames = (names ?? []).filter(
    (name) => !existingKeys.includes(name)
  );
  const kinds: VariantKind[] = [
    ...(!names || allowedNewNames.length > 0 ? (['named'] as const) : []),
    ...(objects ? (['composed'] as const) : []),
  ];
  const [kind, setKind] = useState<VariantKind>(kinds[0] ?? 'named');
  const [name, setName] = useState('');
  const [dimensions, setDimensions] = useState<VariantDimension[]>([
    EMPTY_DIMENSION,
  ]);
  const [isDuplicate, setIsDuplicate] = useState(false);

  const nameIssue = getVariantNameIssue(name, options, existingKeys);
  const objectVariant = toObjectVariant(dimensions);
  const canAdd = kind === 'named' ? nameIssue === null : objectVariant !== null;

  const updateDimension = (
    index: number,
    update: Partial<VariantDimension>
  ) => {
    setIsDuplicate(false);
    setDimensions((previous) =>
      previous.map((dimension, dimensionIndex) =>
        dimensionIndex === index ? { ...dimension, ...update } : dimension
      )
    );
  };

  const add = async () => {
    if (kind === 'named') {
      onAdd({ variant: name.trim(), variantKey: name.trim() });
      return;
    }
    if (!objectVariant) return;

    const variantKey = await getVariantKey(objectVariant);

    if (existingKeys.includes(variantKey)) {
      setIsDuplicate(true);
      return;
    }
    onAdd({ variant: objectVariant, variantKey });
  };

  return (
    <div className="flex flex-col gap-3">
      {kinds.length > 1 && (
        <DatabaseTabs
          label={content.kind.value}
          selected={kind}
          tabs={kinds.map((variantKind) => (
            <button
              key={variantKind}
              type="button"
              className={databaseTabClassName}
              onClick={() => setKind(variantKind)}
            >
              {content[variantKind]}
            </button>
          ))}
        />
      )}
      {kind === 'named' &&
        (names ? (
          <Select value={name} onValueChange={setName}>
            <Select.Trigger aria-label={content.newName.value} className="w-48">
              <Select.Value placeholder={content.newName.value} />
            </Select.Trigger>
            <Select.Content>
              {allowedNewNames.map((allowedName) => (
                <Select.Item key={allowedName} value={allowedName}>
                  {allowedName}
                </Select.Item>
              ))}
            </Select.Content>
          </Select>
        ) : (
          <Input
            aria-label={content.newName.value}
            placeholder={content.newName.value}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        ))}
      {kind === 'composed' && (
        <div className="flex flex-col gap-2">
          {dimensions.map((dimension, index) => (
            // Rows have no identity of their own: a key may be empty or repeated
            // oxlint-disable-next-line react/no-array-index-key -- see above
            <div key={index} className="flex items-center gap-2">
              <Input
                dir="ltr"
                aria-label={content.dimensionKey.value}
                placeholder={content.dimensionKey.value}
                value={dimension.key}
                onChange={(event) =>
                  updateDimension(index, { key: event.target.value })
                }
              />
              <Input
                dir="ltr"
                aria-label={content.dimensionValue.value}
                placeholder={content.dimensionValue.value}
                value={dimension.value}
                onChange={(event) =>
                  updateDimension(index, { value: event.target.value })
                }
              />
              <Button
                label={content.removeDimension.value}
                variant="hoverable"
                color="text"
                size="icon-sm"
                Icon={X}
                disabled={dimensions.length === 1}
                onClick={() =>
                  setDimensions((previous) =>
                    previous.filter(
                      (_dimension, dimensionIndex) => dimensionIndex !== index
                    )
                  )
                }
              />
            </div>
          ))}
          <Button
            label={content.addDimension.value}
            variant="hoverable"
            color="text"
            size="sm"
            Icon={Plus}
            className="self-start"
            onClick={() =>
              setDimensions((previous) => [...previous, EMPTY_DIMENSION])
            }
          >
            {content.addDimension}
          </Button>
        </div>
      )}
      <PopoverHint
        className="self-start"
        hint={
          isDuplicate
            ? content.nameIssues.exists
            : kind === 'named' && nameIssue && name
              ? content.nameIssues[nameIssue]
              : undefined
        }
      >
        <Button
          label={content.add.value}
          variant="outline"
          color="text"
          size="sm"
          Icon={Plus}
          disabled={!canAdd}
          onClick={() => void add()}
        >
          {content.add}
        </Button>
      </PopoverHint>
      {isDuplicate && (
        <p role="alert" className="text-sm text-error">
          {content.nameIssues.exists}
        </p>
      )}
    </div>
  );
};
