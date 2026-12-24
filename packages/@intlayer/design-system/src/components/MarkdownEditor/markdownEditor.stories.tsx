import './markdown-editor.css';
import type { Meta, StoryObj } from '@storybook/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MarkdownEditor } from './MarkdownEditor';

const queryClient = new QueryClient();

const meta: Meta<typeof MarkdownEditor> = {
  title: 'Components/MarkdownEditor',
  component: MarkdownEditor,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <QueryClientProvider client={queryClient}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  args: {
    enableAI: false,
    enableAssetLibrary: false,
    'aria-label': 'Markdown editor',
  },
};

export default meta;
type Story = StoryObj<typeof MarkdownEditor>;

const recipe = `# Pour-over coffee

Good coffee needs **fresh beans**, \`clean water\` and [three minutes](https://intlayer.org).

\`\`\`mdx
<BrewTimer minutes="3" />
\`\`\`

1. Rinse the filter with hot water.
2. Add the coffee and level it.
3. Pour slowly, in circles.

> Grind just before you brew.

## Equipment

- Dripper
  - Paper filter
  - Metal filter
- Kettle

### Checklist

- [x] Boil the water
- [ ] Weigh the beans

---

Enjoy.`;

export const Default: Story = {
  args: { defaultValue: recipe },
};

/** A blurred or transformed ancestor changes what `position: fixed` is relative to. */
export const InsideBlurredContainer: Story = {
  args: { defaultValue: recipe },
  render: (args) => (
    <div className="ms-40 mt-20 rounded-xl border bg-card/40 p-6 backdrop-blur">
      <MarkdownEditor {...args} />
    </div>
  ),
};
