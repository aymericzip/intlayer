import type { Dictionary } from '@intlayer/types/dictionary';
import type { FC } from 'react';
import { CopyableId } from '#components/Database/CopyableId';
import { formatShortId } from '#components/Database/utils/shortId';
import { DictionaryLocationBadge } from '../DictionaryLocation/DictionaryLocationBadge';
import {
  getDictionaryIdentifier,
  getDictionaryQualifierLabel,
} from './getDictionaryIdentity';

type DictionaryIdentityProps = {
  dictionary: Dictionary;
};

/** Location icon, variant or item, and copyable ID of a dictionary. */
export const DictionaryIdentity: FC<DictionaryIdentityProps> = ({
  dictionary,
}) => {
  const identifier = getDictionaryIdentifier(dictionary);
  const qualifierLabel = getDictionaryQualifierLabel(dictionary);

  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 text-xs text-neutral">
      <DictionaryLocationBadge
        location={dictionary.location}
        showLabel={false}
      />
      {qualifierLabel && <bdi className="text-text">{qualifierLabel}</bdi>}
      {identifier && <CopyableId id={identifier} display={identifier} />}
    </span>
  );
};

/**
 * Tells apart the dictionaries sharing a key inside a row: location icon, then
 * the variant or item, or the shortened ID when the dictionary has neither.
 */
export const DictionaryRowMarker: FC<DictionaryIdentityProps> = ({
  dictionary,
}) => {
  const identifier = getDictionaryIdentifier(dictionary);

  return (
    <span className="flex items-center gap-1.5 text-xs text-neutral">
      <DictionaryLocationBadge
        location={dictionary.location}
        showLabel={false}
      />
      <bdi title={identifier}>
        {getDictionaryQualifierLabel(dictionary) ??
          (identifier && formatShortId(identifier))}
      </bdi>
    </span>
  );
};
