import {
  ArrowRight as ArrowRightIcon,
  Download as DownloadIcon,
  Heart as HeartIcon,
  Play as PlayIcon,
  Plus as PlusIcon,
  Save as SaveIcon,
  Settings as SettingsIcon,
  Trash2 as TrashIcon,
} from '@components/Icons';
import type { Meta, StoryObj } from '@storybook/react';
import { expect, userEvent, within } from 'storybook/test';
import { Button } from './Button';

/**
 * Button Component Stories
 *
 * The Button component is a fundamental interactive element that triggers actions
 * when clicked or activated. It supports multiple variants, sizes, colors, and
 * accessibility features to cover various use cases in your application.
 *
 * ## Key Features
 * - **Accessibility**: Full ARIA support with keyboard navigation and screen reader compatibility
 * - **Variants**: Multiple visual styles (default, outline, link, hoverable)
 * - **Sizes**: From small icons to extra-large call-to-action buttons
 * - **States**: Loading, active, disabled, and focus states
 * - **Icons**: Support for left and right icon positioning
 * - **Responsive**: Adaptive sizing for different screen sizes
 *
 * ## When to Use
 * - Primary actions (save, submit, create)
 * - Secondary actions (cancel, edit, delete)
 * - Navigation (back, next, learn more)
 * - Toggle states (like, favorite, bookmark)
 * - Icon-only actions (settings, menu, close)
 */
const meta = {
  title: 'Components/Button',
  component: Button,
  parameters: {
    docs: {
      description: {
        component: `
A versatile button component that handles user interactions with full accessibility support.

### Accessibility Features:
- **Keyboard Navigation**: Full support for Tab, Enter, and Space key interactions
- **Screen Readers**: Proper ARIA labels, descriptions, and state announcements
- **Focus Management**: Visible focus indicators with customizable ring colors
- **Loading States**: Announces loading status to assistive technologies
- **Icon Buttons**: Accessible labels for icon-only buttons

### Visual Variants:
- **Default**: Solid background with hover effects
- **Outline**: Border with transparent background
- **Link**: Text-only with underline on hover
- **Hoverable**: Subtle background on hover
- **Invisible Link**: Link without underline

### Use Cases:
- Form submissions and data actions
- Navigation and routing
- Toggles and state changes
- Modal triggers and confirmations
- Toolbar and menu actions
        `,
      },
    },
    a11y: {
      config: {
        rules: [
          {
            id: 'color-contrast',
            enabled: true,
          },
          {
            id: 'focus-order-semantics',
            enabled: true,
          },
        ],
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    children: {
      description: 'The visible text content of the button',
      control: 'text',
    },
    label: {
      description: 'Accessible label for screen readers (required)',
      control: 'text',
    },
    variant: {
      description: 'Visual style variant of the button',
      control: 'select',
      options: [
        'default',
        'none',
        'outline',
        'outline-subtle',
        'link',
        'invisible-link',
        'hoverable',
        'fade',
        'input',
      ],
    },
    size: {
      description: 'Size variant affecting padding and text size',
      control: 'select',
      options: [
        'xs',
        'sm',
        'md',
        'lg',
        'xl',
        'icon-sm',
        'icon-md',
        'icon-lg',
        'icon-xl',
      ],
    },
    color: {
      description: 'Color theme that determines text and focus ring colors',
      control: 'select',
      options: ['text-inverse', 'neutral', 'text', 'card', 'error', 'success'],
    },
    textAlign: {
      description: 'Text alignment within the button',
      control: 'select',
      options: ['left', 'center', 'right'],
    },
    isLoading: {
      description: 'Shows loading spinner and disables interaction',
      control: 'boolean',
    },
    isActive: {
      description: 'Marks button as active/current (for navigation)',
      control: 'boolean',
    },
    disabled: {
      description: 'Disables the button and prevents interaction',
      control: 'boolean',
    },
    isFullWidth: {
      description: 'Makes button span full container width',
      control: 'boolean',
    },
    Icon: {
      description: 'Icon component displayed on the left side',
      control: 'select',
      options: ['None', 'PlayIcon', 'SaveIcon', 'DownloadIcon', 'PlusIcon'],
      mapping: {
        None: undefined,
        PlayIcon,
        SaveIcon,
        DownloadIcon,
        PlusIcon,
      },
    },
    IconRight: {
      description: 'Icon component displayed on the right side',
      control: 'select',
      options: ['None', 'ArrowRightIcon', 'DownloadIcon', 'HeartIcon'],
      mapping: {
        None: undefined,
        ArrowRightIcon,
        DownloadIcon,
        HeartIcon,
      },
    },
    'aria-describedby': {
      description: 'ID of element providing additional description',
      control: 'text',
    },
    'aria-expanded': {
      description: 'Indicates if controlled element is expanded',
      control: 'boolean',
    },
    'aria-haspopup': {
      description: 'Indicates button has popup/menu',
      control: 'select',
      options: [false, true, 'menu', 'listbox', 'tree', 'grid', 'dialog'],
    },
    type: {
      description: 'HTML button type attribute',
      control: 'select',
      options: ['button', 'submit', 'reset'],
    },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof Button>;

/**
 * ## Basic Examples
 *
 * These stories demonstrate the core functionality and appearance of the Button component
 * in its most common configurations.
 */

/**
 * ### Default State
 *
 * The basic button with default styling. This is the most common button variant
 * used for primary actions throughout your application.
 */
export const Default: Story = {
  args: {
    children: 'Click me',
    label: 'Click me',
    variant: 'default',
    size: 'md',
    color: 'text',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: /click me/i });

    // Test initial state
    await expect(button).toBeInTheDocument();
    await expect(button).not.toBeDisabled();
    await expect(button).toHaveAccessibleName('Click me');

    // Test interaction
    await userEvent.click(button);
    await expect(button).toHaveFocus();

    // Test keyboard navigation
    await userEvent.keyboard('{Tab}');
  },
};

/**
 * ### All Variants
 *
 * Showcase of all available button variants to help choose the right style
 * for different use cases and hierarchies.
 */
export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <Button variant="default" label="Default button" color="text">
        Default
      </Button>
      <Button variant="outline" label="Outline button" color="text">
        Outline
      </Button>
      <Button variant="outline-subtle" label="Subtle button">
        Subtle
      </Button>
      <Button variant="link" label="Link button" color="text">
        Link
      </Button>
      <Button variant="hoverable" label="Hoverable button" color="text">
        Hoverable
      </Button>
      <Button
        variant="invisible-link"
        label="Invisible link button"
        color="text"
      >
        Invisible Link
      </Button>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // Find buttons (role="button")
    const buttons = canvas.getAllByRole('button');
    // Find links (role="link") - for LINK and INVISIBLE_LINK variants
    const links = canvas.getAllByRole('link');

    // Total should be 6 elements (4 buttons + 2 links)
    const totalElements = buttons.length + links.length;
    await expect(totalElements).toBe(6);

    // Test each element is accessible
    [...buttons, ...links].forEach(async (element) => {
      await expect(element).toBeInTheDocument();
      await expect(element).not.toBeDisabled();
      await expect(element).toHaveAccessibleName();
    });

    // Test that each variant renders correctly
    const defaultButton = canvas.getByRole('button', { name: /default/i });
    const outlineButton = canvas.getByRole('button', { name: /outline/i });
    const hoverableButton = canvas.getByRole('button', { name: /hoverable/i });

    const linkButton = canvas.getByRole('link', { name: /^link$/i });
    const invisibleLinkButton = canvas.getByRole('link', {
      name: /^invisible link$/i,
    });

    // Verify all elements are distinct and present
    await expect(defaultButton).toBeInTheDocument();
    await expect(outlineButton).toBeInTheDocument();
    await expect(hoverableButton).toBeInTheDocument();
    await expect(linkButton).toBeInTheDocument();
    await expect(invisibleLinkButton).toBeInTheDocument();
  },
};

/**
 * ### Size Variations
 *
 * Different button sizes for various contexts - from compact icon buttons
 * to large call-to-action buttons.
 */
export const SizeVariations: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <Button size="icon-lg" label="Extra small button" color="text">
        LG
      </Button>
      <Button size="sm" label="Small button" color="text">
        Small
      </Button>
      <Button size="md" label="Medium button" color="text">
        Medium
      </Button>
      <Button size="lg" label="Large button" color="text">
        Large
      </Button>
      <Button size="xl" label="Extra large button" color="text">
        XL
      </Button>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const buttons = canvas.getAllByRole('button');

    await expect(buttons).toHaveLength(5);

    for (let i = 0; i < buttons.length; i++) {
      const button = buttons[i];
      await expect(button).toBeInTheDocument();

      await expect(button).toHaveAccessibleName();
    }
  },
};

/**
 * ### Color Themes
 *
 * Available color themes that can be applied to buttons for different
 * semantic meanings and visual hierarchies.
 */
export const ColorThemes: Story = {
  render: () => (
    <div className="grid max-w-2xl grid-cols-2 gap-4">
      {['text-inverse', 'neutral', 'text', 'card', 'error', 'success'].map(
        (color) => (
          <div key={color} className="space-y-2">
            <h4 className="text-sm font-medium capitalize">
              {color.replace('_', ' ')}
            </h4>
            <div className="flex gap-2">
              <Button
                color={color}
                variant="default"
                label={`${color} default button`}
                size="sm"
              >
                Default
              </Button>
              <Button
                color={color}
                variant="outline"
                label={`${color} outline button`}
                size="sm"
              >
                Outline
              </Button>
            </div>
          </div>
        )
      )}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const buttons = canvas.getAllByRole('button');

    // Should have 2 buttons per color (default + outline)
    const expectedCount =
      ['text-inverse', 'neutral', 'text', 'card', 'error', 'success'].length *
      2;
    await expect(buttons).toHaveLength(expectedCount);

    // Test color accessibility
    for (const button of buttons) {
      await expect(button).toBeInTheDocument();
      await expect(button).toHaveAccessibleName();
    }
  },
};

/**
 * ## Interactive States
 *
 * These stories demonstrate button behavior in different states and interactive scenarios.
 */

/**
 * ### Loading State
 *
 * Shows the loading spinner and prevents interaction while an async operation
 * is in progress. The button remains accessible to screen readers.
 */
export const LoadingState: Story = {
  args: {
    children: 'Save Changes',
    label: 'Save changes',
    isLoading: true,
    variant: 'default',
    color: 'text',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: /save changes/i });

    // Test loading state
    await expect(button).toBeInTheDocument();
    await expect(button).toBeDisabled();
    await expect(button).toHaveAttribute('aria-busy', 'true');

    // Loading spinner should be present
    const loader = canvas.getByTestId('loader');
    await expect(loader).toBeInTheDocument();

    // Button should not respond to clicks
    await expect(button).toBeDisabled();
    await expect(button).not.toHaveFocus();
  },
};

/**
 * ### Disabled State
 *
 * Button in disabled state - visually dimmed and not interactive.
 * Properly communicated to assistive technologies.
 */
export const DisabledState: Story = {
  args: {
    children: 'Disabled',
    label: 'Disabled button',
    disabled: true,
    variant: 'default',
    color: 'text',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: /disabled/i });

    await expect(button).toBeDisabled();
    await expect(button).toHaveAttribute('disabled');

    await expect(button).not.toHaveFocus();
  },
};

/**
 * ### Active State
 *
 * Button in active/pressed state, typically used for navigation
 * or toggle scenarios to show current selection.
 */
export const ActiveState: Story = {
  args: {
    children: 'Active',
    label: 'Active button',
    isActive: true,
    variant: 'default',
    color: 'text',
    'aria-current': 'true',
    'aria-label': 'Active button',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: /active/i });

    await expect(button).toBeInTheDocument();
    await expect(button).not.toBeDisabled();
    await expect(button).toHaveAttribute('aria-current', 'true');
    await expect(button).toHaveAttribute('aria-label', 'Active button');

    // Active button should still be interactive
    await userEvent.click(button);
  },
};

/**
 * ## Icon Buttons
 *
 * Buttons with icons for enhanced visual communication and compact interfaces.
 */

/**
 * ### With Left Icons
 *
 * Common pattern of icon + text for clear action indication.
 */
export const WithLeftIcons: Story = {
  render: () => (
    <div className="flex flex-wrap gap-4">
      <Button Icon={PlayIcon} label="Play video" color="text">
        Play
      </Button>
      <Button Icon={SaveIcon} label="Save document" color="success">
        Save
      </Button>
      <Button
        Icon={DownloadIcon}
        label="Download file"
        variant="outline"
        color="text"
      >
        Download
      </Button>
      <Button Icon={PlusIcon} label="Add new item" color="text">
        Add New
      </Button>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const buttons = canvas.getAllByRole('button');

    await expect(buttons).toHaveLength(4);

    for (const button of buttons) {
      await expect(button).toHaveAccessibleName();

      // Each button should have an icon
      const svgIcon = button.querySelector('svg');
      await expect(svgIcon).toBeInTheDocument();
    }
  },
};

/**
 * ### Expanding
 *
 * Icon at rest, label revealed on hover and keyboard focus. Suits toolbars,
 * where a familiar icon is enough at a glance.
 */
export const Expanding: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Button Icon={PlusIcon} label="Add new item" color="text" isExpanding>
        Add New
      </Button>
      <Button
        Icon={DownloadIcon}
        label="Download file"
        variant="outline-subtle"
        isExpanding
      >
        Download
      </Button>
    </div>
  ),
};

/**
 * ### With Right Icons
 *
 * Icons on the right side, typically used for directional actions
 * or external links.
 */
export const WithRightIcons: Story = {
  render: () => (
    <div className="flex flex-wrap gap-4">
      <Button
        IconRight={ArrowRightIcon}
        label="Continue to next step"
        color="text"
      >
        Continue
      </Button>
      <Button
        IconRight={DownloadIcon}
        label="Export data"
        variant="outline"
        color="text"
      >
        Export
      </Button>
      <Button
        IconRight={HeartIcon}
        label="Add to favorites"
        variant="hoverable"
        color="error"
      >
        Like
      </Button>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const buttons = canvas.getAllByRole('button');

    await expect(buttons).toHaveLength(3);

    for (const button of buttons) {
      await expect(button).toHaveAccessibleName();

      // Each button should have a right-side icon
      const svgIcon = button.querySelector('svg');
      await expect(svgIcon).toBeInTheDocument();
    }
  },
};

/**
 * ### Icon Only Buttons
 *
 * Compact buttons with only icons - requires proper labeling for accessibility.
 */
export const IconOnlyButtons: Story = {
  render: () => (
    <div className="flex flex-wrap gap-4">
      <Button
        Icon={SettingsIcon}
        label=""
        aria-label="Open settings"
        variant="outline"
        size="icon-lg"
        color="neutral"
      />
      <Button
        Icon={HeartIcon}
        label=""
        aria-label="Like this item"
        variant="outline"
        size="icon-md"
        color="error"
      />
      <Button
        Icon={DownloadIcon}
        label=""
        aria-label="Download file"
        variant="outline"
        size="icon-sm"
        color="text"
      />
      <Button
        Icon={TrashIcon}
        label=""
        aria-label="Delete item"
        variant="outline"
        size="icon-xl"
        color="error"
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const buttons = canvas.getAllByRole('button');

    await expect(buttons).toHaveLength(4);

    for (const button of buttons) {
      await expect(button).toHaveAccessibleName();

      const textContent = button.textContent?.trim();
      await expect(textContent).toBeFalsy();
      await expect(button).toHaveAttribute('aria-label');

      const svgIcon = button.querySelector('svg');
      await expect(svgIcon).toBeInTheDocument();
    }

    const firstButton = buttons[0];
    await userEvent.click(firstButton);
    await expect(firstButton).toHaveFocus();

    await userEvent.keyboard('{Tab}');
    await expect(buttons[1]).toHaveFocus();
  },
};

/**
 * ## Layout and Responsive
 *
 * Stories demonstrating button layout options and responsive behavior.
 */

/**
 * ### Full Width Button
 *
 * Button that spans the full width of its container, commonly used
 * in forms and mobile interfaces.
 */
export const FullWidthButton: Story = {
  args: {
    children: 'Submit Form',
    label: 'Submit form',
    isFullWidth: true,
    size: 'lg',
    color: 'success',
    variant: 'default',
    type: 'submit',
  },
  decorators: [
    (Story) => (
      <div className="mx-auto max-w-md rounded-lg border border-gray-200 p-4">
        <div className="mb-4">
          <label
            htmlFor="full-width-email"
            className="mb-2 block text-sm font-medium"
          >
            Email
          </label>
          <input
            id="full-width-email"
            type="email"
            className="w-full rounded border border-gray-300 p-2"
            placeholder="Enter your email"
          />
        </div>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: /submit form/i });

    await expect(button).toBeInTheDocument();
    await expect(button).not.toBeDisabled();
    await expect(button).toHaveProperty('type', 'submit');

    const parentContainer = button.parentElement;
    if (parentContainer) {
      const buttonRect = button.getBoundingClientRect();
      const containerRect = parentContainer.getBoundingClientRect();

      const widthRatio = buttonRect.width / containerRect.width;
      expect(widthRatio).toBeGreaterThan(0.9);
    }
  },
};

/**
 * ### Text Alignment
 *
 * Different text alignment options within buttons, useful for
 * full-width buttons or specific design requirements.
 */
export const TextAlignment: Story = {
  render: () => (
    <div className="max-w-md space-y-4">
      <Button
        isFullWidth
        textAlign="left"
        label="Left aligned button"
        color="text"
      >
        Left Aligned
      </Button>
      <Button
        isFullWidth
        textAlign="center"
        label="Center aligned button"
        color="text"
      >
        Center Aligned
      </Button>
      <Button
        isFullWidth
        textAlign="right"
        label="Right aligned button"
        color="text"
      >
        Right Aligned
      </Button>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const buttons = canvas.getAllByRole('button');

    await expect(buttons).toHaveLength(3);

    for (const button of buttons) {
      await expect(button).toBeInTheDocument();
      await expect(button).toHaveAccessibleName();
    }
  },
};

/**
 * ## Accessibility Testing
 *
 * Stories specifically designed to test and demonstrate accessibility features.
 */

/**
 * ### Keyboard Navigation
 *
 * Demonstrates proper keyboard navigation and focus management
 * across multiple buttons.
 */
export const KeyboardNavigation: Story = {
  render: () => (
    <div className="space-y-4">
      <div className="mb-4 text-sm text-gray-600">
        Use Tab to navigate between buttons, Enter or Space to activate them.
      </div>
      <div className="flex flex-wrap gap-4">
        <Button label="First button in sequence" color="text">
          First
        </Button>
        <Button
          label="Second button in sequence"
          variant="outline"
          color="text"
        >
          Second
        </Button>
        <Button label="Fourth button (disabled)" disabled color="text">
          Disabled
        </Button>
        <Button label="Last button in sequence" color="success">
          Last
        </Button>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const buttons = canvas.getAllByRole('button');

    // Test initial focus
    const firstButton = buttons[0];
    await userEvent.click(firstButton);
    await expect(firstButton).toHaveFocus();

    // sleep for a moment to simulate user pause
    await new Promise((r) => setTimeout(r, 100));

    // Test tab navigation (should skip disabled button)
    await userEvent.keyboard('{Tab}');
    await expect(buttons[1]).toHaveFocus();

    // sleep for a moment to simulate user pause
    await new Promise((r) => setTimeout(r, 100));
    await new Promise((r) => setTimeout(r, 100));

    await userEvent.keyboard('{Tab}');
    await expect(buttons[3]).toHaveFocus();

    await userEvent.keyboard('{Enter}');

    await userEvent.keyboard(' ');
  },
};

/**
 * ### ARIA Attributes
 *
 * Demonstrates proper ARIA attribute usage for complex button scenarios
 * like dropdowns, toggles, and expanded states.
 */
export const ARIAAttributes: Story = {
  render: () => (
    <div className="space-y-6">
      <div>
        <h3 className="mb-2 text-sm font-medium">Dropdown Button</h3>
        <Button
          label="Open menu options"
          color="text"
          aria-haspopup="menu"
          aria-expanded={false}
          IconRight={ArrowRightIcon}
        >
          Menu
        </Button>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-medium">Toggle Button</h3>
        <Button
          label="Toggle favorite status"
          variant="outline"
          color="error"
          aria-pressed={false}
          Icon={HeartIcon}
        >
          Favorite
        </Button>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-medium">Button with Description</h3>
        <div>
          <Button
            label="Delete selected items"
            color="error"
            aria-describedby="delete-help"
            Icon={TrashIcon}
          >
            Delete
          </Button>
          <div id="delete-help" className="mt-1 text-xs text-gray-500">
            This action cannot be undone
          </div>
        </div>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // Test dropdown button
    const menuButton = canvas.getByRole('button', {
      name: /menu/i,
    });
    await expect(menuButton).toHaveAttribute('aria-haspopup', 'menu');
    await expect(menuButton).toHaveAttribute('aria-expanded', 'false');

    // Test toggle button
    const toggleButton = canvas.getByRole('button', {
      name: /favorite/i,
    });
    await expect(toggleButton).toHaveAttribute('aria-pressed', 'false');

    // Test described button
    const deleteButton = canvas.getByRole('button', {
      name: /delete/i,
    });
    await expect(deleteButton).toHaveAttribute(
      'aria-describedby',
      'delete-help'
    );

    // Test that description is properly associated
    const description = canvasElement.querySelector('#delete-help');
    await expect(description).toBeInTheDocument();
  },
};

/**
 * ## Form Integration
 *
 * Stories showing button integration within forms and different submit scenarios.
 */

/**
 * ### Form Buttons
 *
 * Different button types within a form context - submit, reset, and regular buttons.
 */
export const FormButtons: Story = {
  render: () => (
    <form
      className="max-w-md space-y-4 rounded-lg border border-gray-200 p-4"
      onSubmit={(e) => {
        e.preventDefault();
        alert('Form submitted');
      }}
      onReset={(e) => {
        e.preventDefault();
        alert('Form reset');
      }}
    >
      <div>
        <label htmlFor="name" className="mb-2 block text-sm font-medium">
          Name
        </label>
        <input
          id="name"
          type="text"
          className="w-full rounded border border-gray-300 p-2"
          placeholder="Enter your name"
        />
      </div>

      <div>
        <label htmlFor="email" className="mb-2 block text-sm font-medium">
          Email
        </label>
        <input
          id="email"
          type="email"
          className="w-full rounded border border-gray-300 p-2"
          placeholder="Enter your email"
        />
      </div>

      <div className="flex gap-4 pt-4">
        <Button
          type="submit"
          label="Submit form"
          color="success"
          Icon={SaveIcon}
        >
          Submit
        </Button>
        <Button
          type="reset"
          label="Reset form"
          variant="outline"
          color="neutral"
        >
          Reset
        </Button>
        <Button
          type="button"
          label="Cancel form"
          variant="outline"
          color="error"
        >
          Cancel
        </Button>
      </div>
    </form>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // Test form buttons
    const submitButton = canvas.getByRole('button', { name: /submit/i });
    const resetButton = canvas.getByRole('button', { name: /reset/i });
    const cancelButton = canvas.getByRole('button', { name: /cancel/i });

    await expect(submitButton).toHaveAttribute('type', 'submit');
    await expect(resetButton).toHaveAttribute('type', 'reset');
    await expect(cancelButton).toHaveAttribute('type', 'button');

    // Test form interaction
    const nameInput = canvas.getByLabelText(/name/i);
    const emailInput = canvas.getByLabelText(/email/i);

    await userEvent.type(nameInput, 'John Doe');
    await userEvent.type(emailInput, 'john@example.com');

    // Test reset functionality
    await userEvent.click(resetButton);
    // Note: In a real form, this would reset the inputs

    // Test submit button focus and interaction
    await userEvent.click(submitButton);
  },
};
