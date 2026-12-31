import { getUsualAttribute } from '@intlayer/backend-contract/analytics';
import {
  countryToFlag,
  getCountryName,
} from '@intlayer/design-system/world-map';
import type { FC } from 'react';
import { useLocale } from 'react-intlayer';

type AttributeValueProps = {
  /** Name given to `identify()`. */
  name: string;
  value: string;
};

/** Value of a user attribute: the name of a country, else the text itself. */
export const AttributeValue: FC<AttributeValueProps> = ({ name, value }) => {
  const { locale } = useLocale();
  const isCountryCode =
    getUsualAttribute(name) === 'country' && /^[A-Z]{2}$/.test(value);

  if (!isCountryCode) return <bdi>{value}</bdi>;

  return (
    <>
      <span aria-hidden>{countryToFlag(value)}</span>{' '}
      {getCountryName(value, locale)}
    </>
  );
};
