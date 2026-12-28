import { useIsMounted } from '@intlayer/design-system/hooks';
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
import { useTheme } from '#/providers/ThemeProvider';

/** Theme switch sized like the `sm` locale switcher next to it. */
export const SwitchThemeSwitcher: FC = () => {
  const { switchToLightMode, switchToDarkMode } = useIntlayer(
    'switch-theme-switcher'
  );
  const { resolvedTheme, setTheme } = useTheme();
  const isMounted = useIsMounted();

  if (!isMounted) {
    return null;
  }

  const themeSwitcher = [
    {
      content: (
        <SunIcon
          className="size-4"
          data-mode="light"
          aria-label={switchToLightMode.value}
        />
      ),
      value: 'light',
    },
    {
      content: (
        <MoonIcon
          className="size-4"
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
      size="xs"
      className="h-8 border-text/20 transition-colors duration-300 hover:border-text/40 motion-reduce:transition-none"
      itemClassName="flex h-full items-center px-2.5 py-0"
    />
  );
};
