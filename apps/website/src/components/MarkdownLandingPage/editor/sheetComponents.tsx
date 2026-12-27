import { Lightbulb } from '@intlayer/design-system/icons';
import type { ComponentProps, FC, PropsWithChildren } from 'react';
import { DOCUMENT_COMPONENTS } from '../documentComponents';
import { BrewTimer } from './BrewTimer';
import { DripperDrawing } from './DripperDrawing';

const SAMPLE_IMAGE = '/dripper.svg';

/** The sample image is drawn inline, to follow the theme. */
const SheetImage: FC<ComponentProps<'img'>> = ({ src, alt }) =>
  src === SAMPLE_IMAGE ? (
    <DripperDrawing label={alt} />
  ) : (
    <img
      src={src}
      alt={alt ?? ''}
      loading="lazy"
      className="my-6 max-w-full rounded-xl"
    />
  );

/** Framed advice, called by its tag from the Markdown page. */
const Tip: FC<PropsWithChildren> = ({ children }) => (
  <div className="my-6 flex items-start gap-3 rounded-xl bg-card px-5 py-4 text-base leading-7 text-foreground [&_p]:my-0 [&_p]:text-inherit">
    <Lightbulb
      aria-hidden
      className="mt-1 size-5 shrink-0 text-muted-foreground"
    />
    <div className="min-w-0">{children}</div>
  </div>
);

/** Components the visitor can call from the sheet. */
export const SHEET_COMPONENTS = {
  ...DOCUMENT_COMPONENTS,
  img: SheetImage,
  BrewTimer,
  Tip,
};
