// @vitest-environment jsdom
import { expect, it, onTestFinished, vi } from 'bun:test';
import { fireEvent, screen, waitFor } from '@testing-library/dom';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { RepositoryBranchForm } from './RepositoryBranchForm';

vi.mock('react-intlayer', () => ({
  useIntlayer: () => ({
    branch: 'Branch',
    save: { value: 'Save' },
    description: 'Hint',
    configNotFound: 'Not found',
  }),
}));
vi.mock('@intlayer/design-system/button', () => ({
  Button: ({ label, disabled }: { label: string; disabled: boolean }) => (
    <button type="submit" disabled={disabled}>
      {label}
    </button>
  ),
}));

const renderForm = (onSave: (branch: string) => Promise<boolean>) => {
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  onTestFinished(() => {
    root.unmount();
    container.remove();
  });
  flushSync(() =>
    root.render(<RepositoryBranchForm branch="main" onSave={onSave} />)
  );
};

const changeBranch = (branch: string) =>
  flushSync(() =>
    fireEvent.change(screen.getByLabelText('Branch'), {
      target: { value: branch },
    })
  );

const getSaveButton = () =>
  screen.getByRole<HTMLButtonElement>('button', { name: 'Save' });

it('saves only a branch that changed', async () => {
  const onSave = vi.fn(async () => true);
  renderForm(onSave);
  expect(getSaveButton().disabled).toBe(true);

  changeBranch(' develop ');
  fireEvent.click(getSaveButton());

  await waitFor(() =>
    expect(onSave).toHaveBeenCalledExactlyOnceWith('develop')
  );
  expect(screen.queryByRole('alert')).toBeNull();
});

it('explains that the configuration is missing on the branch', async () => {
  renderForm(async () => false);
  changeBranch('unknown');
  fireEvent.click(getSaveButton());

  expect((await screen.findByRole('alert')).textContent).toBe('Not found');
});
