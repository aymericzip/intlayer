import { useLingui } from '@lingui/react/macro';

const LOCALE_NAMES = { en: 'English', fr: 'Français', es: 'Español' };

export const LocaleSwitcher = () => {
  const { i18n, t } = useLingui();

  return (
    <div className="locale-switcher">
      <select
        aria-label={t({ id: 'common.language', message: 'Language' })}
        value={i18n.locale}
        onChange={(event) => i18n.activate(event.target.value)}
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
