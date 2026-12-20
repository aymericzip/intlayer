import type { DatabaseVariantValue } from '@intlayer/backend-contract/database';
import { Tag } from '@intlayer/design-system/tag';
import type { FC } from 'react';

/**
 * Label of a variant: its name, or one chip per criterion of an object
 * variant (`country fr`, `target MARKETING`).
 */
export const VariantLabel: FC<{ variant: DatabaseVariantValue }> = ({
  variant,
}) =>
  typeof variant === 'string' ? (
    <span dir="ltr">{variant}</span>
  ) : (
    <span dir="ltr" className="inline-flex flex-wrap items-center gap-1">
      {Object.entries(variant).map(([key, value]) => (
        <Tag key={key} color="neutral" size="xs">
          <span className="text-neutral">{key}</span> {String(value)}
        </Tag>
      ))}
    </span>
  );
