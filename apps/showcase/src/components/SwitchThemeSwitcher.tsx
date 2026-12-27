import {
  Moon as MoonIcon,
  Sun as SunIcon,
} from '@intlayer/design-system/icons';
import {
  SwitchSelector,
  type SwitchSelectorChoices,
} from '@intlayer/design-system/switch-selector';
import type { Modes } from '@intlayer/design-system/theme-switcher-drop-down';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useTheme } from './ThemeProvider';

export const SwitchThemeSwitcher: FC = () => {
  const { switchToLightMode, switchToDarkMode } = useIntlayer(
    'switch-theme-switcher'
  );
  const { resolvedTheme, setTheme } = useTheme();

  const themeSwitcher = [
    {
      content: (
        <SunIcon
          size={20}
          data-mode="light"
          aria-label={switchToLightMode.value}
        />
      ),
      value: 'light',
    },
    {
      content: (
        <MoonIcon
          size={20}
          data-mode="dark"
          aria-label={switchToDarkMode.value}
        />
      ),
      value: 'dark',
    },
  ] as SwitchSelectorChoices<Modes>;

  return (
    <SwitchSelector
      choices={themeSwitcher}
      value={resolvedTheme as Modes}
      onChange={setTheme}
      color="text"
      size="sm"
    />
  );
};
