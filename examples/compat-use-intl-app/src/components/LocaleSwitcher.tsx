import { useLocale, useTranslations } from 'use-intl';

const LOCALE_NAMES = { en: 'English', fr: 'Français', es: 'Español' };

type LocaleSwitcherProps = {
  onLocaleChange: (locale: string) => void;
};

export const LocaleSwitcher = ({ onLocaleChange }: LocaleSwitcherProps) => {
  const translate = useTranslations('common');
  const locale = useLocale();

  return (
    <div className="locale-switcher">
      <select
        aria-label={translate('language')}
        value={locale}
        onChange={(event) => onLocaleChange(event.target.value)}
      >
        {Object.entries(LOCALE_NAMES).map(([localeCode, name]) => (
          <option key={localeCode} value={localeCode}>
            {name}
          </option>
        ))}
      </select>
    </div>
  );
};
