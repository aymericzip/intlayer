import { formatFieldLabel } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';

type AttributeNameProps = {
  /** Name given to `identify()`. */
  name: string;
};

/** Name of a user attribute: translated for the usual ones, else spaced. */
export const AttributeName: FC<AttributeNameProps> = ({ name }) => {
  const { attributes } = useIntlayer('visitor-filter');

  switch (name) {
    case 'age':
      return <>{attributes.age}</>;
    case 'gender':
      return <>{attributes.gender}</>;
    case 'region':
      return <>{attributes.region}</>;
    default:
      return <bdi>{formatFieldLabel(name)}</bdi>;
  }
};
