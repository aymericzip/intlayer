import { type MotionValue, useMotionValueEvent } from 'framer-motion';
import { useRef, useState } from 'react';

/**
 * State the visitor changed by hand. It wins over the story until the next
 * step, where the scroll takes over again.
 *
 * @param position - Position of the story.
 * @returns The changes made during this step, and a function to add some.
 */
export const useStoryOverrides = <Overrides extends object>(
  position: MotionValue<number>
) => {
  const stepRef = useRef(Math.round(position.get()));
  const [overrides, setOverrides] = useState<Partial<Overrides>>({});

  useMotionValueEvent(position, 'change', (value) => {
    const step = Math.round(value);
    if (step === stepRef.current) return;

    stepRef.current = step;
    setOverrides((current) =>
      Object.keys(current).length === 0 ? current : {}
    );
  });

  const override = (changes: Partial<Overrides>) =>
    setOverrides((current) => ({ ...current, ...changes }));

  return [overrides, override] as const;
};
