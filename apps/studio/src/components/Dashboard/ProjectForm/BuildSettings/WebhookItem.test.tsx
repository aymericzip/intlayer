// @vitest-environment jsdom
import { expect, it, onTestFinished, vi } from 'bun:test';
import { fireEvent, within } from '@testing-library/dom';
import { type ComponentProps } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { IntlayerProvider } from 'react-intlayer';
import { WebhookItem } from './WebhookItem';

const renderItem = (
  props: Partial<ComponentProps<typeof WebhookItem>> = {}
) => {
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  onTestFinished(() => {
    root.unmount();
    container.remove();
  });
  const onToggle = vi.fn();
  const onTrigger = vi.fn();
  flushSync(() =>
    root.render(
      <IntlayerProvider locale="en">
        <WebhookItem
          webhook={{
            name: 'Vercel',
            url: 'https://example.com/hook',
            enabled: true,
          }}
          isProjectAdmin
          isSaving={false}
          isTriggerable
          isTriggering={false}
          onToggle={onToggle}
          onTrigger={onTrigger}
          onEdit={vi.fn()}
          onDelete={vi.fn()}
          {...props}
        />
      </IntlayerProvider>
    )
  );
  const queries = within(container);

  return {
    onToggle,
    onTrigger,
    offChoice: queries.getByRole('tab', { name: 'Off' }),
    triggerButton: queries.getByRole('button', { name: 'Run this webhook' }),
  };
};

it('switches the webhook off', () => {
  const { offChoice, onToggle } = renderItem();

  fireEvent.click(offChoice);
  expect(onToggle).toHaveBeenCalledWith(false);
});

it('runs the webhook alone', () => {
  const { triggerButton, onTrigger } = renderItem();

  fireEvent.click(triggerButton);
  expect(onTrigger).toHaveBeenCalledTimes(1);
});

it('cannot run a webhook that is off or not saved', () => {
  const { triggerButton, onTrigger } = renderItem({ isTriggerable: false });

  fireEvent.click(triggerButton);
  expect(onTrigger).not.toHaveBeenCalled();
});
