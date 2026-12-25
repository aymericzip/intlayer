// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from 'bun:test';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

const PRODUCTION = { id: 'production-id', name: 'production', isDefault: true };
const STAGING = { id: 'staging-id', name: 'staging', isDefault: false };

type Environment = typeof PRODUCTION;

const selectEnvironment = vi.fn();
const resetToProduction = vi.fn();
const updateEnvironment = vi.fn();
let session: Record<string, unknown> = {};

const mutation = (mutate = vi.fn()) => ({ mutate, isPending: false });

vi.mock('@intlayer/design-system/api', () => ({
  useSession: () => ({ session }),
  useAddEnvironment: () => mutation(),
  useDeleteEnvironment: () => mutation(),
  useUpdateEnvironment: () => mutation(updateEnvironment),
  useMigrateEnvironment: () => mutation(),
  useSelectEnvironment: () => mutation(selectEnvironment),
  useResetToProductionEnvironment: () => mutation(resetToProduction),
}));

const { EnvironmentsForm } = await import('./EnvironmentsForm');

const renderForm = (environments: Environment[], environment?: Environment) => {
  session = {
    roles: ['project_admin'],
    project: { environments },
    environment,
  };
  render(<EnvironmentsForm />);
};

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('EnvironmentsForm', () => {
  test('offers no switch with a single environment', () => {
    renderForm([PRODUCTION], PRODUCTION);

    expect(screen.getByText('production')).toBeTruthy();
    expect(screen.queryByRole('radio')).toBeNull();
  });

  test.each([
    ['the session names it', PRODUCTION],
    ['the session names none', undefined],
  ])('marks a stored production as active when %s', (_case, environment) => {
    renderForm([PRODUCTION, STAGING], environment);
    const [production, staging] =
      screen.getAllByRole<HTMLInputElement>('radio');

    expect(production.checked).toBe(true);
    expect(staging.checked).toBe(false);
  });

  test('switches to another environment, and back to production', () => {
    renderForm([PRODUCTION, STAGING], PRODUCTION);
    fireEvent.click(screen.getAllByRole('radio')[1]);
    expect(selectEnvironment).toHaveBeenCalledWith(STAGING.id);

    cleanup();
    renderForm([PRODUCTION, STAGING], STAGING);
    fireEvent.click(screen.getAllByRole('radio')[0]);
    expect(resetToProduction).toHaveBeenCalledTimes(1);
  });

  test('saves the URL of an environment and keeps its other settings', () => {
    const configuration = { ai: { model: 'model' } };
    renderForm([PRODUCTION, { ...STAGING, configuration } as Environment]);

    // Production uses the URL of the project
    const [editButton, ...otherButtons] = screen.getAllByRole('button', {
      name: /Application URL of/,
    });
    expect(otherButtons).toHaveLength(0);
    fireEvent.click(editButton);

    const input = screen.getByLabelText('Application URL');
    fireEvent.change(input, { target: { value: 'staging' } });
    fireEvent.submit(input);
    expect(updateEnvironment).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: 'https://staging.dev' } });
    fireEvent.submit(input);
    expect(updateEnvironment.mock.calls[0][0]).toEqual({
      environmentId: STAGING.id,
      configuration: {
        ...configuration,
        editor: { applicationURL: 'https://staging.dev' },
      },
    });
  });
});
