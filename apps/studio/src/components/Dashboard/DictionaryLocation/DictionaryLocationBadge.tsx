import {
  Cloud,
  Database,
  Laptop,
  type IconComponent,
} from '@intlayer/design-system/icons';
import type { DictionaryLocation } from '@intlayer/types/dictionary';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  type DictionaryLocationKind,
  getDictionaryLocationKind,
} from './getDictionaryLocationKind';

/** Icon of each location kind: laptop (local), cloud (remote), database (hybrid). */
export const DICTIONARY_LOCATION_ICONS: Record<
  DictionaryLocationKind,
  IconComponent
> = {
  local: Laptop,
  remote: Cloud,
  hybrid: Database,
};

type DictionaryLocationBadgeProps = {
  /** Dictionary location; unset and `plugin` render as remote. */
  location?: DictionaryLocation;
  /** Renders the text next to the icon. Defaults to true. */
  showLabel?: boolean;
  className?: string;
};

/** Icon (and optional label) of a dictionary location. */
export const DictionaryLocationBadge: FC<DictionaryLocationBadgeProps> = ({
  location,
  showLabel = true,
  className,
}) => {
  const content = useIntlayer('dictionary-location');
  const kind = getDictionaryLocationKind(location);
  const Icon = DICTIONARY_LOCATION_ICONS[kind];
  const label = content[kind].value;

  return (
    <span
      className={`inline-flex items-center gap-1.5 ${className ?? ''}`}
      title={showLabel ? undefined : label}
    >
      <Icon className="size-4 shrink-0" aria-hidden={showLabel} />
      {showLabel ? (
        <span>{label}</span>
      ) : (
        <span className="sr-only">{label}</span>
      )}
    </span>
  );
};
