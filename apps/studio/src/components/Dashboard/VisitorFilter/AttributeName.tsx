import { getUsualAttribute } from '@intlayer/backend-contract/analytics';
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
  const usualAttribute = getUsualAttribute(name);

  return usualAttribute ? (
    <>{attributes[usualAttribute]}</>
  ) : (
    <bdi>{formatFieldLabel(name)}</bdi>
  );
};
