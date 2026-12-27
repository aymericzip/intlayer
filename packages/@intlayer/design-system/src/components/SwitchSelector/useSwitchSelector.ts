'use client';

import {
  type ItemSelectorOrientation,
  useItemSelector,
} from '@hooks/useItemSelector';
import { playSound } from '@utils/playSound';
import { squashIndicator } from '@utils/squashIndicator';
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
  const squashAnimationRef = useRef<Animation | undefined>(undefined);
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

  /** Index of the choice the indicator was last placed on. */
  const placedIndexRef = useRef<number | null>(null);

  const squash = (kind: 'move' | 'press') => {
    if (!indicatorRef.current) return;

    squashAnimationRef.current?.cancel();
    squashAnimationRef.current = squashIndicator(
      indicatorRef.current,
      kind,
      orientation
    );
  };

  const handleChange = (newValue: T) => {
    // Already under the pointer, the indicator will not move
    if (newValue !== valueState && placedIndexRef.current === indicatorIndex) {
      squash('press');
    }

    setValue(newValue);
    onChange?.(newValue);

    // After `onChange`, which may play a more specific sound
    if (newValue !== valueState) playSound('select');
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

  // The position follows the index a frame later, and also changes on a resize
  useEffect(() => {
    if (!choiceIndicatorPosition) return;

    const previousIndex = placedIndexRef.current;
    placedIndexRef.current = indicatorIndex;

    if (
      previousIndex !== null &&
      previousIndex !== -1 &&
      indicatorIndex !== -1 &&
      previousIndex !== indicatorIndex
    ) {
      squash('move');
    }
  }, [choiceIndicatorPosition]);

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
