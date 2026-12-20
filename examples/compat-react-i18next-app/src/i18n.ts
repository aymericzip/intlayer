import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';

/**
 * Standard i18next setup, without `resources` nor backend: the messages come
 * from the dictionaries Intlayer compiles out of `src/locales`.
 */
i18next.use(initReactI18next).init({
  lng: 'en',
  fallbackLng: 'en',
  ns: ['common', 'home', 'counter'],
  defaultNS: 'common',
});

export default i18next;
