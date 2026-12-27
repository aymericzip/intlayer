import { Button } from '@intlayer/design-system/button';
import { Info } from '@intlayer/design-system/icons';
import { Popover } from '@intlayer/design-system/popover';
import type { FC, ReactNode } from 'react';
import { Link } from '~/components/Link/Link';
import { InlineCommands } from '~/components/ProductLanding/InlineCommands';

type DetailPopoverProps = {
  /** Unique on the page. */
  identifier: string;
  /** Accessible name of the info button. */
  label: string;
  title: ReactNode;
  description: ReactNode;
  link: { to: string; label: string };
};

/** Info button showing the full explanation of a short phrase. */
export const DetailPopover: FC<DetailPopoverProps> = ({
  identifier,
  label,
  title,
  description,
  link,
}) => (
  <Popover identifier={identifier} className="-my-1 shrink-0">
    <Button
      type="button"
      variant="hoverable"
      size="icon-md"
      color="text"
      roundedSize="full"
      label={label}
      Icon={Info}
      // Safari does not focus a pressed button, and touch screens have no hover
      onClick={(event) => event.currentTarget.focus()}
    />
    <Popover.Detail
      identifier={identifier}
      xAlign="end"
      isFocusable
      className="flex w-80 flex-col gap-3 p-4 text-start text-sm leading-relaxed font-normal group-focus-within/popover:delay-0"
    >
      <strong className="text-foreground">{title}</strong>
      <p className="text-muted-foreground">
        <InlineCommands>{description}</InlineCommands>
      </p>
      <Link to={link.to} label={link.label} color="text" className="w-fit">
        {link.label}
      </Link>
    </Popover.Detail>
  </Popover>
);
