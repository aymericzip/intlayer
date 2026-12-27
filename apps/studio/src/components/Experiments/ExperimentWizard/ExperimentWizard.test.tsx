// @vitest-environment jsdom
import { beforeEach, expect, it, onTestFinished, vi } from 'bun:test';
import { fireEvent, within } from '@testing-library/dom';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { IntlayerProvider } from 'react-intlayer';
import { ExperimentWizard } from './ExperimentWizard';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

// jsdom has none, and the scroll area observes its size
vi.stubGlobal(
  'ResizeObserver',
  class {
    observe = vi.fn();
    unobserve = vi.fn();
    disconnect = vi.fn();
  }
);

const addExperiment = { mutate: vi.fn(), isPending: false };
const preflight = { mutate: vi.fn(), isError: false };

const flag = {
  key: 'cta-copy',
  type: 'string',
  values: ['default', 'urgent'],
  value: 'default',
  isDeclared: true,
};

vi.mock('@intlayer/design-system/api', () => ({
  useAddExperiment: () => addExperiment,
  useTransitionExperiment: () => ({ mutate: vi.fn(), isPending: false }),
  usePreflightExperiment: () => preflight,
  useGetAnalyticsReport: () => ({ data: undefined }),
  useGetFlags: () => ({
    data: { data: [flag] },
    isPending: false,
    isError: false,
  }),
}));

// These packages load their own React: their components cannot render here
vi.mock('@intlayer/design-system/icons', async (importOriginal) =>
  Object.fromEntries(
    Object.keys(await importOriginal<object>()).map((name) => [
      name,
      () => null,
    ])
  )
);

vi.mock('@intlayer/design-system/select', () => ({
  Select: Object.assign(() => null, {
    Trigger: () => null,
    Value: () => null,
    Content: () => null,
    Group: () => null,
    Label: () => null,
    Item: () => null,
  }),
}));

vi.mock('#hooks/useLocalizedNavigate', () => ({
  useLocalizedNavigate: () => vi.fn(),
}));

vi.mock('#components/Link/Link', () => ({ Link: () => null }));

vi.mock('#components/EmptyState/SetupSteps', () => ({
  CopyableCode: ({ code }: { code: string }) => <code>{code}</code>,
}));

beforeEach(() => {
  vi.clearAllMocks();
});

const renderWizard = () => {
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  onTestFinished(() => {
    act(() => root.unmount());
    container.remove();
  });
  const onCancel = vi.fn();

  act(() =>
    root.render(
      <IntlayerProvider locale="en">
        <ExperimentWizard initialFlagKey="cta-copy" onCancel={onCancel} />
      </IntlayerProvider>
    )
  );

  const wizard = within(container);

  return {
    wizard,
    onCancel,
    click: (name: string) =>
      act(() => {
        fireEvent.click(wizard.getByRole('button', { name }));
      }),
    fill: (label: string, value: string) =>
      act(() => {
        fireEvent.change(wizard.getByLabelText(label), { target: { value } });
      }),
  };
};

it('shows the problems of a step only once it is submitted', () => {
  const { wizard, click } = renderWizard();

  expect(wizard.queryByRole('alert')).toBeNull();
  click('Continue');
  expect(wizard.getByRole('alert').textContent).toBe('Enter a name');
});

it('goes through the steps and checks the draft on review', () => {
  const { wizard, click, fill } = renderWizard();

  fill('Name', 'Urgent button');
  click('Continue');
  expect(wizard.getByText(/An arm is one of the versions/)).toBeTruthy();
  click('Continue');
  click('Continue');
  fill('Goal key', 'signup');
  click('Continue');

  expect(preflight.mutate).toHaveBeenCalledTimes(1);
  click('Save as draft');
  expect(addExperiment.mutate.mock.calls[0]?.[0]).toMatchObject({
    key: 'urgent-button',
    flagKey: 'cta-copy',
    allocation: 1,
    goals: [{ key: 'signup', isPrimary: true }],
  });
});

it('reopens a completed step and keeps the incomplete ones closed', () => {
  const { wizard, click, fill } = renderWizard();
  const isDisabled = (name: string) =>
    wizard.getByRole<HTMLButtonElement>('button', { name }).disabled;

  expect(isDisabled('Arms')).toBe(true);
  fill('Name', 'Urgent button');
  click('Goals');
  expect(isDisabled('Review')).toBe(true);
  click('What to test');
  expect(wizard.getByLabelText<HTMLInputElement>('Name').value).toBe(
    'Urgent button'
  );
});

it('keeps the list criteria when the step is submitted without a blur', () => {
  const { wizard, click, fill } = renderWizard();

  fill('Name', 'Urgent button');
  click('Audience');
  fill('Languages', 'fr, en');
  click('Continue');
  click('Audience');
  expect(wizard.getByLabelText<HTMLInputElement>('Languages').value).toBe(
    'fr, en'
  );
});

it('cancels from the first step', () => {
  const { click, onCancel } = renderWizard();

  click('Cancel');
  expect(onCancel).toHaveBeenCalledTimes(1);
});
