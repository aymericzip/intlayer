import { afterEach, describe, expect, test } from 'bun:test';
import { cleanup, render, screen } from '@testing-library/react';
import { createTunnel } from './createTunnel';

afterEach(cleanup);

describe('createTunnel', () => {
  test('renders the latest content in another root, until it unmounts', () => {
    const { In, Out } = createTunnel();
    const { container } = render(<Out />);
    const { rerender, unmount } = render(<In>first</In>);

    expect(container.textContent).toBe('first');

    rerender(<In>second</In>);
    expect(container.textContent).toBe('second');
    expect(screen.queryByText('first')).toBeNull();

    unmount();
    expect(container.textContent).toBe('');
  });
});
