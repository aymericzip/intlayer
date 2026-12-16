import { type Dictionary, t } from 'intlayer';

/**
 * Composite key `pricing` — collection (item) × variant.
 * Every declaration must carry BOTH dimensions.
 */
const pricingDefault1 = {
  key: 'pricing',
  variant: 'default',
  item: 1,

  content: {
    plan: t({ en: 'Starter', es: 'Inicial', fr: 'Débutant' }),
    price: t({ en: '$9 / mo', es: '9 $ / mes', fr: '9 € / mois' }),
  },

  id: '6b218ee85fc16c1e8844e8a1',
} satisfies Dictionary;

export default pricingDefault1;
