import type { ButtonProps } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { DropDown } from '@intlayer/design-system/drop-down';
import type { ComponentChildren, FunctionComponent } from 'preact';

/** Icon button of the header opening a panel until the focus leaves it. */
export const HeaderMenu: FunctionComponent<{
  /** Unique id of the menu on the page. */
  identifier: string;
  label: string;
  Icon: ButtonProps['Icon'];
  children: ComponentChildren;
}> = ({ identifier, label, Icon, children }) => (
  <DropDown identifier={identifier} aria-label={label}>
    <DropDown.Trigger
      identifier={identifier}
      label={label}
      Icon={Icon}
      variant="hoverable"
      color="text"
      size="icon-md"
    />
    <DropDown.Panel identifier={identifier} align="end" isFocusable>
      <Container
        // Keeps the focus, so a click between two controls leaves it open
        tabIndex={-1}
        roundedSize="xl"
        border
        borderColor="neutral"
        padding="md"
        className="bg-background outline-none"
      >
        {children}
      </Container>
    </DropDown.Panel>
  </DropDown>
);
