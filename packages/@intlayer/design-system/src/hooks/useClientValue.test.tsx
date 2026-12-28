import { describe, expect, it } from 'bun:test';
import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { useClientValue } from './useClientValue';

const Probe = () => (
  <p data-testid="probe">{useClientValue(() => 'client', 'server')}</p>
);

describe('useClientValue', () => {
  it('renders the server value on the server', () => {
    expect(renderToString(<Probe />)).toContain('server');
  });

  it('hydrates with the server value, then shows the client one', () => {
    const container = document.createElement('div');
    container.innerHTML = renderToString(<Probe />);
    document.body.append(container);
    const recoverableErrors: unknown[] = [];

    render(<Probe />, {
      container,
      hydrate: true,
      onRecoverableError: (error) => recoverableErrors.push(error),
    });

    expect(screen.getByTestId('probe').textContent).toBe('client');
    expect(recoverableErrors).toEqual([]);
  });
});
