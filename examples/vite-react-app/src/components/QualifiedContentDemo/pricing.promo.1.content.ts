import { type Dictionary, t } from 'intlayer';

const pricingPromo1 = {
  key: 'pricing',
  variant: 'promo',
  item: 1,

  content: {
    plan: t({ en: 'Starter', es: 'Inicial', fr: 'Débutant' }),
    price: t({
      en: '$4.50 / mo (-50%)',
      es: '4,50 $ / mes (-50%)',
      fr: '4,50 € / mois (-50%)',
    }),
  },

  id: '6b218ee85fc16c1e8844e938',
} satisfies Dictionary;

export default pricingPromo1;
