'use client';

import { usePersistedStore } from '@hooks/usePersistedStore';
import type { LocalesValues } from 'intlayer';
import {
  createContext,
  type Dispatch,
  type FC,
  type PropsWithChildren,
  type SetStateAction,
  useCallback,
  useContext,
  useEffect,
  useMemo,
} from 'react';
import { useLocale } from 'react-intlayer';
import { resolveSelectedLocales } from './resolveSelectedLocales';

type LocaleSwitcherContentContextProps = {
  availableLocales: LocalesValues[];
  selectedLocales: LocalesValues[];
  setSelectedLocales: Dispatch<SetStateAction<LocalesValues[]>>;
};

const LocaleSwitcherContentContext =
  createContext<LocaleSwitcherContentContextProps>({
    availableLocales: [],
    selectedLocales: [],
    setSelectedLocales: () => {},
  });

export const useLocaleSwitcherContent = () =>
  useContext(LocaleSwitcherContentContext);

type LocaleSwitcherContentProviderProps = {
  availableLocales: LocalesValues[];
  defaultSelectedLocales?: LocalesValues[];
  /** Optional selection from a shareable view, ahead of stored preferences. */
  selectedLocales?: LocalesValues[];
  onSelectedLocalesChange?: (locales: LocalesValues[]) => void;
};

export const LocaleSwitcherContentProvider: FC<
  PropsWithChildren<LocaleSwitcherContentProviderProps>
> = ({
  availableLocales,
  defaultSelectedLocales,
  selectedLocales: controlledLocales,
  onSelectedLocalesChange,
  children,
}) => {
  const { locale } = useLocale();

  const [storedLocales, setStoredLocales] = usePersistedStore<LocalesValues[]>(
    'locale-content-selector-selected-locales',
    defaultSelectedLocales ?? [locale]
  );

  // A stored `[]` (written while the available locales were still loading, or
  // by another provider sharing the key) rendered every translation empty
  const selectedLocales = useMemo(
    () =>
      resolveSelectedLocales(
        controlledLocales ?? storedLocales,
        availableLocales,
        defaultSelectedLocales,
        locale
      ),
    [
      controlledLocales,
      storedLocales,
      availableLocales,
      defaultSelectedLocales,
      locale,
    ]
  );

  // Heal the store so updaters (toggle, reorder) start from the visible list
  useEffect(() => {
    if (controlledLocales || !availableLocales.length) return;
    if (JSON.stringify(selectedLocales) === JSON.stringify(storedLocales)) {
      return;
    }

    setStoredLocales(selectedLocales);
  }, [
    controlledLocales,
    availableLocales,
    selectedLocales,
    storedLocales,
    setStoredLocales,
  ]);

  const setSelectedLocales = useCallback<
    LocaleSwitcherContentContextProps['setSelectedLocales']
  >(
    (update) => {
      if (!onSelectedLocalesChange && !controlledLocales) {
        setStoredLocales(update);
        return;
      }
      const next =
        typeof update === 'function' ? update(selectedLocales) : update;
      const resolved = resolveSelectedLocales(
        next,
        availableLocales,
        defaultSelectedLocales,
        locale
      );
      setStoredLocales(resolved);
      onSelectedLocalesChange?.(resolved);
    },
    [
      controlledLocales,
      selectedLocales,
      availableLocales,
      defaultSelectedLocales,
      locale,
      setStoredLocales,
      onSelectedLocalesChange,
    ]
  );

  const contextValue = useMemo(
    () => ({ availableLocales, selectedLocales, setSelectedLocales }),
    [availableLocales, selectedLocales, setSelectedLocales]
  );

  return (
    <LocaleSwitcherContentContext value={contextValue}>
      {children}
    </LocaleSwitcherContentContext>
  );
};
