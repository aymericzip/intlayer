// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from 'bun:test';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

const pushConfiguration = vi.fn();
let roles: string[] = [];

const configuration = {
  editor: { applicationURL: 'https://example.com' },
  ai: {
    provider: 'openai',
    model: 'gpt-5.6-terra',
    apiKey: 'sk-ant-u...lAAA',
    isOwnAPIKeyEnabled: false,
  },
};

vi.mock('@intlayer/design-system/api', () => ({
  useSession: () => ({ session: { roles, project: { configuration } } }),
  usePushProjectConfiguration: () => ({
    mutate: pushConfiguration,
    isPending: false,
  }),
}));

const { AIConfigurationDetails } = await import('./AIConfigurationDetails');
const { useProjectOwnAIKey } = await import('./AIUsageSections');

const Details = () => (
  <AIConfigurationDetails ownAIKey={useProjectOwnAIKey()} />
);

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('AIConfigurationDetails', () => {
  test('saves the model without the masked key, keeping the other options', () => {
    roles = ['project_admin'];
    render(<Details />);
    fireEvent.click(screen.getByRole('button', { name: 'Change model' }));
    const input = screen.getByRole('textbox', { name: 'Change model' });
    fireEvent.change(input, { target: { value: ' gpt-5.6-mini ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(pushConfiguration.mock.calls[0][0]).toEqual({
      ...configuration,
      ai: { ...configuration.ai, model: 'gpt-5.6-mini', apiKey: undefined },
    });
  });

  test('cancels the edition with Escape', () => {
    roles = ['project_admin'];
    render(<Details />);
    fireEvent.click(screen.getByRole('button', { name: 'Change model' }));
    fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Escape' });

    expect(screen.queryByRole('textbox')).toBeNull();
    expect(pushConfiguration).not.toHaveBeenCalled();
  });

  test('is read-only for a member', () => {
    roles = ['project_user'];
    render(<Details />);

    expect(screen.getByText('gpt-5.6-terra')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Change model' })).toBeNull();
  });
});
