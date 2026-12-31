import type {
  DatabaseTableOptionsAPI,
  DatabaseVariantValue,
} from '@intlayer/backend-contract/database';
import { getVariantKey } from '@intlayer/db/core';
import { Button } from '@intlayer/design-system/button';
import {
  type IconComponent,
  Layers,
  Plus,
  Tag,
  X,
} from '@intlayer/design-system/icons';
import { Input } from '@intlayer/design-system/input';
import { PopoverHint } from '@intlayer/design-system/popover';
import { Select } from '@intlayer/design-system/select';
import { replaceSpacesOnInput } from '@intlayer/design-system/utils';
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

const KIND_ICONS: Record<VariantKind, IconComponent> = {
  named: Tag,
  composed: Layers,
};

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

  const addButton = (
    <PopoverHint
      className="shrink-0"
      hint={
        isDuplicate
          ? content.nameIssues.exists
          : kind === 'named' && nameIssue && name
            ? content.nameIssues[nameIssue]
            : undefined
      }
    >
      <Button
        type="submit"
        label={content.add.value}
        color="text"
        size="custom"
        className="h-10 px-5 text-sm"
        disabled={!canAdd}
      >
        {content.add}
      </Button>
    </PopoverHint>
  );

  return (
    <form
      className="flex flex-col gap-3"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (canAdd) void add();
      }}
    >
      {kinds.length > 1 && (
        <DatabaseTabs
          label={content.kind.value}
          selected={kind}
          tabs={kinds.map((variantKind) => {
            const Icon = KIND_ICONS[variantKind];

            return (
              <button
                key={variantKind}
                type="button"
                className={databaseTabClassName}
                onClick={() => setKind(variantKind)}
              >
                <Icon className="size-4" aria-hidden />
                {content[variantKind]}
              </button>
            );
          })}
        />
      )}
      {kind === 'named' && (
        <div className="flex items-start gap-2">
          {names ? (
            <Select value={name} onValueChange={setName}>
              <Select.Trigger
                aria-label={content.newName.value}
                className="h-10 w-48"
              >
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
              className="h-10 min-w-0 flex-1 py-0 text-sm md:py-0"
              value={name}
              onInput={replaceSpacesOnInput}
              onChange={(event) => setName(event.target.value)}
              // oxlint-disable-next-line jsx-a11y/no-autofocus -- the user just asked to add a variant
              autoFocus
            />
          )}
          {addButton}
        </div>
      )}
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
                // oxlint-disable-next-line jsx-a11y/no-autofocus -- the user just asked to add a variant
                autoFocus={index === dimensions.length - 1}
                onInput={replaceSpacesOnInput}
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
          <div className="flex items-center justify-between gap-2">
            <Button
              label={content.addDimension.value}
              variant="hoverable"
              color="text"
              size="sm"
              Icon={Plus}
              onClick={() =>
                setDimensions((previous) => [...previous, EMPTY_DIMENSION])
              }
            >
              {content.addDimension}
            </Button>
            {addButton}
          </div>
        </div>
      )}
      {isDuplicate && (
        <p role="alert" className="text-sm text-error">
          {content.nameIssues.exists}
        </p>
      )}
    </form>
  );
};
