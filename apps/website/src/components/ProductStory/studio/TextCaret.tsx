import type { FC } from 'react';

/** Text cursor at the end of a value being typed. */
export const TextCaret: FC = () => (
  <span className="ms-px inline-block h-[1.1em] w-px translate-y-[0.2em] bg-current" />
);
