import {
  Moon as MoonIcon,
  Sun as SunIcon,
} from '@intlayer/design-system/icons';
import { useTheme } from '@intlayer/design-system/providers';
import {
  SwitchSelector,
  type SwitchSelectorChoices,
} from '@intlayer/design-system/switch-selector';
import type { Modes } from '@intlayer/design-system/theme-switcher-drop-down';
import type { FunctionComponent } from 'preact';
import { useIntlayer } from 'preact-intlayer';

/** Light / dark toggle, same as the one of Intlayer Studio. */
export const SwitchThemeSwitcher: FunctionComponent = () => {
  const { switchToLightMode, switchToDarkMode } = useIntlayer(
    'switch-theme-switcher'
  );
  const { resolvedTheme, setTheme } = useTheme();

  const themeChoices = [
    {
      content: (
        <SunIcon
          size={13}
          data-mode="light"
          aria-label={switchToLightMode.value}
        />
      ),
      value: 'light',
    },
    {
      content: (
        <MoonIcon
          size={13}
          data-mode="dark"
          aria-label={switchToDarkMode.value}
        />
      ),
      value: 'dark',
    },
  ] as SwitchSelectorChoices<Modes>;

  return (
    <SwitchSelector
      choices={themeChoices}
      value={resolvedTheme}
      onChange={setTheme}
      color="text"
      size="xs"
    />
  );
};
