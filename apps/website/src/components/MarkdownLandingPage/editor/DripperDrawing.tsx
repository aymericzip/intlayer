import type { FC } from 'react';

type DripperDrawingProps = { label?: string };

/** Line drawing of a coffee dripper on its carafe, for the sample image. */
export const DripperDrawing: FC<DripperDrawingProps> = ({ label }) => (
  <span className="my-6 flex justify-center rounded-xl bg-card py-8 text-foreground">
    <svg
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- inline drawing
      role="img"
      aria-label={label}
      viewBox="0 0 160 180"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-44"
    >
      <path d="M40 18h80L94 68H66Z" />
      <path d="M50 18l18 50M80 18v50M110 18 92 68" opacity="0.35" />
      <path d="M120 26c16-2 18 20-4 20" />
      <path d="M54 72h52" />
      <path d="M62 72v14c0 6-26 24-26 50 0 16 10 26 24 26h40c14 0 24-10 24-26 0-26-26-44-26-50V72" />
      <path d="M38 126c14-6 28 6 42 0s28-6 42 0" />
      <path d="M80 82v8M80 100v6" />
    </svg>
  </span>
);
