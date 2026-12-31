import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { Pin, PinOff } from '@intlayer/design-system/icons';
import { PopoverStatic } from '@intlayer/design-system/popover';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';

type SidebarPinButtonProps = {
  /** Unique name of the pinned item, for its hint. */
  identifier: string;
  isPinned: boolean;
  onPin: () => void;
  onUnpin: () => void;
};

/** Pins the opened item (dictionary, tag, table, record) to the sidebar. */
export const SidebarPinButton: FC<SidebarPinButtonProps> = ({
  identifier,
  isPinned,
  onPin,
  onUnpin,
}) => {
  const { pinDictionary, unpinDictionary } = useIntlayer('dashboard-sidebar');
  const label = String(isPinned ? unpinDictionary : pinDictionary);

  return (
    <PopoverStatic identifier={`pin-${identifier}`}>
      <Button
        type="button"
        variant="hoverable"
        color="text"
        size="icon-md"
        Icon={isPinned ? PinOff : Pin}
        label={label}
        onClick={isPinned ? onUnpin : onPin}
      />
      <PopoverStatic.Detail identifier={`pin-${identifier}`} xAlign="end">
        <Container padding="sm" roundedSize="xl">
          <span className="text-nowrap">{label}</span>
        </Container>
      </PopoverStatic.Detail>
    </PopoverStatic>
  );
};
