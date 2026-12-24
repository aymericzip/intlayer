import { afterEach, describe, expect, test } from 'bun:test';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { PresenceCollapse } from './PresenceCollapse';

afterEach(cleanup);

describe('PresenceCollapse', () => {
  test('does not render its content while closed', () => {
    render(<PresenceCollapse isOpen={false}>content</PresenceCollapse>);

    expect(screen.queryByText('content')).toBeNull();
  });

  test('removes its content once closed', async () => {
    const { rerender } = render(
      <PresenceCollapse isOpen>content</PresenceCollapse>
    );

    expect(screen.queryByText('content')).not.toBeNull();

    rerender(<PresenceCollapse isOpen={false}>content</PresenceCollapse>);

    await waitFor(() => expect(screen.queryByText('content')).toBeNull());
  });
});
