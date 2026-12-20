import { useState } from 'react';
import { IntlProvider } from 'use-intl';
import { Home } from './components/Home';
import { LocaleSwitcher } from './components/LocaleSwitcher';

/** No `messages`: they come from the dictionaries Intlayer compiles. */
export const App = () => {
  const [locale, setLocale] = useState('en');

  return (
    <IntlProvider locale={locale}>
      <LocaleSwitcher onLocaleChange={setLocale} />
      <Home />
    </IntlProvider>
  );
};
