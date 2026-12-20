import { useTranslation } from 'react-i18next';

const LOCALE_NAMES = { en: 'English', fr: 'Français', es: 'Español' };

export const LocaleSwitcher = () => {
  const { t, i18n } = useTranslation();

  return (
    <div className="locale-switcher">
      <select
        aria-label={t('language')}
        value={i18n.language}
        onChange={(event) => i18n.changeLanguage(event.target.value)}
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
