import { Tag } from '@components/Tag';
import type { Dictionary } from '@intlayer/types/dictionary';
import type { FC } from 'react';
import { getDictionaryVariantTags } from './dictionaryVariant';

type DictionaryVariantTagsProps = {
  variant: Dictionary['variant'];
};

/** Tags of a dictionary variant, with one color per field or name. */
export const DictionaryVariantTags: FC<DictionaryVariantTagsProps> = ({
  variant,
}) => (
  <div className="flex flex-wrap gap-1" dir="ltr">
    {getDictionaryVariantTags(variant).map(({ label, color }) => (
      <Tag key={label} color={color} size="xs">
        {label}
      </Tag>
    ))}
  </div>
);
