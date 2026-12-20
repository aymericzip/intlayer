import { t } from 'intlayer';

const AboutPageContent = {
  key: 'about-page',

  content: {
    title: t({
      en: 'About',
      es: 'Acerca de',
      fr: 'À propos',
    }),

    loading: t({
      en: 'Loading...',
    }),
  },

  componentFilePath: 'app/[locale]/about/page.tsx',
};

export default AboutPageContent;
