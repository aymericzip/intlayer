'use client';

import {
  type ItemSelectorOrientation,
  useItemSelector,
} from '@hooks/useItemSelector';
import { type KeyboardEvent, useEffect, useRef, useState } from 'react';
import type { SwitchSelectorBaseProps } from './SwitchSelector';

export const useSwitchSelector = <T>(
  {
    choices = [],
    value,
    defaultValue,
    onChange,
    hoverable = true,
    disabled = false,
  }: SwitchSelectorBaseProps<T>,
  orientation: ItemSelectorOrientation
) => {
  const [valueState, setValue] = useState<T>(
    value ?? defaultValue ?? choices[0]!.value
  );
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const optionsRefs = useRef<HTMLButtonElement[]>([]);
  const indicatorRef = useRef<HTMLDivElement | null>(null);
  const { choiceIndicatorPosition } = useItemSelector(optionsRefs, {
    selector: (el) => el?.getAttribute('data-indicator') === 'true',
    isHoverable: false,
    orientation,
  });

  const selectedIndex = choices.findIndex(
    (choice) => choice.value === valueState
  );

  // The indicator follows hover if hoverable, otherwise the selected option
  const indicatorIndex =
    hoverable && hoveredIndex !== null ? hoveredIndex : selectedIndex;

  const handleChange = (newValue: T) => {
    setValue(newValue);
    onChange?.(newValue);
  };

  /** Arrow keys select the choice beside the focused one, as in a tab list. */
  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    const isRightToLeft =
      getComputedStyle(event.currentTarget).direction === 'rtl';
    const offsetsByKey: Record<string, number> = {
      ArrowRight: isRightToLeft ? -1 : 1,
      ArrowLeft: isRightToLeft ? 1 : -1,
      ArrowDown: 1,
      ArrowUp: -1,
    };
    const offset = offsetsByKey[event.key];
    if (offset === undefined || disabled) return;

    event.preventDefault();
    const nextIndex = (index + offset + choices.length) % choices.length;
    handleChange(choices[nextIndex]!.value);
    optionsRefs.current[nextIndex]?.focus();
  };

  useEffect(() => {
    if (value === undefined) return;
    setValue(value);
  }, [value]);

  return {
    valueState,
    hoveredIndex,
    setHoveredIndex,
    optionsRefs,
    indicatorRef,
    choiceIndicatorPosition,
    selectedIndex,
    indicatorIndex,
    handleChange,
    handleKeyDown,
    disabled,
  };
};
