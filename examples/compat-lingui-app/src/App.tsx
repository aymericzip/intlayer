import { I18nProvider } from '@lingui/react';
import { Home } from './components/Home';
import { LocaleSwitcher } from './components/LocaleSwitcher';
import { i18n } from './i18n';

export const App = () => (
  <I18nProvider i18n={i18n}>
    <LocaleSwitcher />
    <Home />
  </I18nProvider>
);
