import type { Meta, StoryObj } from '@storybook/react';
import { Popover } from '.';
import { Button } from '../Button';
import { Container } from '../Container';
import { H3 } from '../Headers';

/**
 * Popover Component Stories
 *
 * Interactive popover component with hover/focus triggering and multiple positioning options.
 * Perfect for tooltips, context menus, help text, and contextual information.
 */
const meta: Meta<typeof Popover> = {
  title: 'Components/Popover',
  component: Popover,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A versatile popover component with accessibility features, smooth animations, and flexible positioning options. Supports hover and focus interactions.',
      },
    },
  },
  argTypes: {
    identifier: {
      control: 'text',
      description:
        'Unique identifier linking trigger and popover for accessibility',
    },
    children: {
      description: 'Trigger content (button, text, etc.)',
    },
    className: {
      control: 'text',
      description: 'Additional CSS classes for trigger styling',
    },
  },
};

export default meta;
type Story = StoryObj<typeof Popover>;

/**
 * Basic Popover
 * Simple hover-triggered popover with default settings
 */
export const Basic: Story = {
  args: {
    identifier: 'basic-popover',
  },
  render: (args) => (
    <Container className="flex items-center justify-center p-16">
      <Popover {...args} identifier="basic-popover">
        <Button variant="outline" label="Hover for info">
          Hover for info
        </Button>

        <Popover.Detail identifier="basic-popover">
          <Container className="p-3">
            <p className="text-sm">
              This is a basic popover with helpful information!
            </p>
          </Container>
        </Popover.Detail>
      </Popover>
    </Container>
  ),
};

/**
 * Focus Triggered
 * Popover that appears when the trigger receives focus
 */
export const FocusTriggered: Story = {
  render: () => (
    <Container className="flex items-center justify-center p-16">
      <Popover identifier="focus-popover">
        <input
          className="rounded border border-neutral-300 px-3 py-2"
          placeholder="Focus me to see popover"
        />

        <Popover.Detail
          identifier="focus-popover"
          isFocusable
          isOverable={false}
        >
          <Container className="p-3">
            <p className="text-sm">This appears when the input is focused!</p>
          </Container>
        </Popover.Detail>
      </Popover>
    </Container>
  ),
};

/**
 * Positioning Variants
 * Demonstrates all positioning combinations
 */
export const PositioningVariants: Story = {
  render: () => (
    <Container className="grid grid-cols-2 gap-8 p-16">
      {/* Below Start */}
      <div className="flex justify-center">
        <Popover identifier="below-start">
          <Button size="sm" label="Below Start" color="text">
            Below Start
          </Button>
          <Popover.Detail
            identifier="below-start"
            xAlign="start"
            yAlign="below"
          >
            <Container className="p-2">
              <p className="text-xs">Below, Start aligned</p>
            </Container>
          </Popover.Detail>
        </Popover>
      </div>

      {/* Below End */}
      <div className="flex justify-center">
        <Popover identifier="below-end">
          <Button size="sm" label="Below End" color="error">
            Below End
          </Button>
          <Popover.Detail identifier="below-end" xAlign="end" yAlign="below">
            <Container className="p-2">
              <p className="text-xs">Below, End aligned</p>
            </Container>
          </Popover.Detail>
        </Popover>
      </div>

      {/* Above Start */}
      <div className="flex justify-center">
        <Popover identifier="above-start">
          <Button size="sm" label="Above Start" color="text">
            Above Start
          </Button>
          <Popover.Detail
            identifier="above-start"
            xAlign="start"
            yAlign="above"
          >
            <Container className="p-2">
              <p className="text-xs">Above, Start aligned</p>
            </Container>
          </Popover.Detail>
        </Popover>
      </div>

      {/* Above End */}
      <div className="flex justify-center">
        <Popover identifier="above-end">
          <Button size="sm" label="Above End" color="text">
            Above End
          </Button>
          <Popover.Detail identifier="above-end" xAlign="end" yAlign="above">
            <Container className="p-2">
              <p className="text-xs">Above, End aligned</p>
            </Container>
          </Popover.Detail>
        </Popover>
      </div>
    </Container>
  ),
};

/**
 * Rich Content Popover
 * Popover with complex content including headings, buttons, and formatting
 */
export const RichContent: Story = {
  render: () => (
    <Container className="flex items-center justify-center p-16">
      <Popover identifier="rich-popover">
        <Button color="text" label="User Profile">
          User Profile
        </Button>

        <Popover.Detail identifier="rich-popover" xAlign="end">
          <Container className="w-64 p-4">
            <div className="mb-3 flex items-center gap-3">
              <div className="size-10 rounded-full bg-primary"></div>
              <div>
                <H3 className="text-sm font-semibold">John Doe</H3>
                <p className="text-xs text-neutral-600">john@example.com</p>
              </div>
            </div>

            <div className="space-y-2">
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                label="Edit Profile"
              >
                Edit Profile
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                label="Settings"
              >
                Settings
              </Button>
              <Button
                color="error"
                variant="outline"
                size="sm"
                className="w-full"
                label="Sign Out"
              >
                Sign Out
              </Button>
            </div>
          </Container>
        </Popover.Detail>
      </Popover>
    </Container>
  ),
};

/**
 * Context Menu Style
 * Popover styled as a context menu without arrows
 */
export const ContextMenu: Story = {
  render: () => (
    <Container className="flex items-center justify-center p-16">
      <Popover identifier="context-menu">
        <div className="cursor-pointer rounded border-2 border-dotted border-neutral-300 p-8 text-center transition-colors hover:border-primary">
          <p className="text-xs text-neutral-500">Hover for menu</p>
        </div>

        <Popover.Detail
          identifier="context-menu"
          displayArrow={false}
          xAlign="start"
        >
          <Container className="py-1" transparency="xl">
            <button
              type="button"
              className="flex w-full px-4 py-2 text-start text-sm transition-colors hover:bg-neutral-100"
            >
              Cut
            </button>
            <button
              type="button"
              className="flex w-full px-4 py-2 text-start text-sm transition-colors hover:bg-neutral-100"
            >
              Copy
            </button>
            <button
              type="button"
              className="flex w-full px-4 py-2 text-start text-sm transition-colors hover:bg-neutral-100"
            >
              Paste
            </button>
            <hr className="my-1 border-neutral-200" />
            <button
              type="button"
              className="flex w-full px-4 py-2 text-start text-sm text-error transition-colors hover:bg-error/10"
            >
              Delete
            </button>
          </Container>
        </Popover.Detail>
      </Popover>
    </Container>
  ),
};

/**
 * Help Tooltip
 * Simple tooltip-style popover for providing help text
 */
export const HelpTooltip: Story = {
  render: () => (
    <Container className="flex items-center justify-center p-16">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium">Password</span>

        <Popover identifier="help-tooltip">
          <div className="flex h-5 w-5 cursor-help items-center justify-center rounded-full bg-neutral-200 text-xs text-neutral-600">
            ?
          </div>

          <Popover.Detail
            identifier="help-tooltip"
            xAlign="start"
            yAlign="below"
          >
            <Container className="max-w-xs p-3">
              <p className="text-sm">
                Password must be at least 8 characters long and contain:
              </p>
              <ul className="mt-2 list-inside list-disc text-xs text-neutral-600">
                <li>One uppercase letter</li>
                <li>One lowercase letter</li>
                <li>One number</li>
                <li>One special character</li>
              </ul>
            </Container>
          </Popover.Detail>
        </Popover>
      </div>
    </Container>
  ),
};

/**
 * Interactive Controls
 * Simple interactive popover demonstration
 */
export const Interactive: Story = {
  render: () => (
    <Container className="flex items-center justify-center p-16">
      <Popover identifier="interactive-popover">
        <Button variant="outline" label="Interactive Popover">
          Interactive Popover
        </Button>

        <Popover.Detail identifier="interactive-popover">
          <Container className="p-3">
            <p className="text-sm">This is an interactive popover!</p>
          </Container>
        </Popover.Detail>
      </Popover>
    </Container>
  ),
};

/**
 * Multiple Popovers
 * Demonstrates multiple popovers on the same page without conflicts
 */
export const MultiplePopovers: Story = {
  render: () => (
    <Container className="space-y-8 p-16">
      <H3>Multiple Popovers Demo</H3>

      <div className="flex flex-wrap gap-4">
        <Popover identifier="popover-1">
          <Button size="sm" label="Popover 1">
            <span className="text-white">Popover 1</span>
          </Button>
          <Popover.Detail identifier="popover-1">
            <Container className="p-2">
              <p className="text-xs">First popover content</p>
            </Container>
          </Popover.Detail>
        </Popover>

        <Popover identifier="popover-2">
          <Button size="sm" label="Popover 2">
            <span className="text-white">Popover 2</span>
          </Button>
          <Popover.Detail identifier="popover-2" yAlign="above">
            <Container className="p-2">
              <p className="text-xs">Second popover (above)</p>
            </Container>
          </Popover.Detail>
        </Popover>

        <Popover identifier="popover-3">
          <Button size="sm" label="Popover 3">
            <span className="text-white">Popover 3</span>
          </Button>
          <Popover.Detail identifier="popover-3" xAlign="end">
            <Container className="p-2">
              <p className="text-xs">Third popover (end aligned)</p>
            </Container>
          </Popover.Detail>
        </Popover>
      </div>

      <p className="text-sm text-neutral-600">
        Each popover has a unique identifier and can be independently
        configured. Hover over the buttons to see different positioning options.
      </p>
    </Container>
  ),
};

/**
 * Click Panel
 * Click-toggled panel rendered in the top layer, so it escapes `overflow`
 * clipping; closes on outside click or Escape
 */
export const ClickPanel: Story = {
  render: () => (
    <Container className="h-40 overflow-auto p-16">
      <Popover identifier="click-panel" className="inline-flex">
        <Popover.Trigger
          identifier="click-panel"
          className="rounded-md border px-3 py-1 text-sm"
        >
          Toggle panel
        </Popover.Trigger>

        <Popover.Panel
          identifier="click-panel"
          className="w-64 p-3"
          xAlign="center"
          displayArrow
        >
          <p className="text-sm">Not clipped by the scrolling container.</p>
        </Popover.Panel>
      </Popover>
    </Container>
  ),
};
