import type { Meta, StoryObj } from '@storybook/react';
import { ScrollFade } from '.';

const meta: Meta<typeof ScrollFade> = {
  title: 'Components/ScrollFade',
  component: ScrollFade,
  tags: ['autodocs'],
  argTypes: {
    orientation: {
      description: 'Scroll axis',
      control: 'radio',
      options: ['vertical', 'horizontal', 'both'],
    },
    fadeSize: {
      description: 'Maximum length of each fade, in pixels',
      control: 'number',
    },
  },
};

export default meta;

type Story = StoryObj<typeof ScrollFade>;

export const Vertical: Story = {
  render: (args) => (
    <ScrollFade {...args} className="h-48 w-64 rounded-lg border">
      {Array.from({ length: 20 }, (_, index) => (
        <p key={index} className="px-4 py-2">
          Item {index + 1}
        </p>
      ))}
    </ScrollFade>
  ),
};

export const Horizontal: Story = {
  args: { orientation: 'horizontal' },
  render: (args) => (
    <ScrollFade {...args} className="w-64 rounded-lg border">
      <div className="flex w-max gap-4 p-4">
        {Array.from({ length: 12 }, (_, index) => (
          <span key={index}>Tab {index + 1}</span>
        ))}
      </div>
    </ScrollFade>
  ),
};

export const Both: Story = {
  args: { orientation: 'both' },
  render: (args) => (
    <ScrollFade {...args} className="h-48 w-64 rounded-lg border">
      <table className="border-separate border-spacing-0">
        <thead
          data-scroll-fade-inset="top"
          className="sticky top-0 bg-background"
        >
          <tr>
            {Array.from({ length: 8 }, (_, index) => (
              <th key={index} className="px-4 py-2 whitespace-nowrap">
                Column {index + 1}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: 20 }, (_, rowIndex) => (
            <tr key={rowIndex}>
              {Array.from({ length: 8 }, (_, columnIndex) => (
                <td key={columnIndex} className="px-4 py-2">
                  {rowIndex + 1}.{columnIndex + 1}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollFade>
  ),
};
