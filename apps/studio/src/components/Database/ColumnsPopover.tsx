import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { Columns2 as Columns } from '@intlayer/design-system/icons';
import { PopoverStatic } from '@intlayer/design-system/popover';
import { TOOLBAR_BUTTON_CLASS_NAME } from '@intlayer/design-system/studio';
import type { FC, ReactNode } from 'react';

type ColumnsPopoverProps = {
  identifier: string;
  /** Name of the button and title of the panel. */
  title: string;
  /** One row per column. */
  children: ReactNode;
};

/** Column picker of the dictionary list: labelled button, popover on hover. */
export const ColumnsPopover: FC<ColumnsPopoverProps> = ({
  identifier,
  title,
  children,
}) => (
  <PopoverStatic identifier={identifier} className="shrink-0">
    <Button
      variant="hoverable"
      color="text"
      className={TOOLBAR_BUTTON_CLASS_NAME}
      isExpanding
      Icon={Columns}
      label={title}
    >
      {title}
    </Button>
    <PopoverStatic.Detail
      identifier={identifier}
      className="w-max max-w-[90vw] rounded-xl"
    >
      <Container
        className="flex max-h-[65vh] flex-col gap-2 overflow-auto p-3"
        roundedSize="xl"
      >
        <p className="mb-2 font-bold">{title}</p>
        {children}
      </Container>
    </PopoverStatic.Detail>
  </PopoverStatic>
);
