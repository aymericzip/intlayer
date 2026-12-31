// @vitest-environment jsdom
import { afterEach, describe, expect, test } from 'bun:test';
import { cleanup, render, screen } from '@testing-library/react';
import { DashboardContentLayout } from '../DashboardContentLayout';

afterEach(cleanup);

describe('PageHelp', () => {
  test('explains the page and links to its guide', () => {
    render(<DashboardContentLayout title="Flags" help="flags" />);

    const trigger = screen.getByRole('button', { name: 'About this page' });
    const panel = document.getElementById(
      trigger.getAttribute('popovertarget') ?? ''
    );

    expect(panel?.textContent).toContain('without rebuilding it');
    expect(panel?.querySelector('a')?.getAttribute('href')).toBe(
      'https://intlayer.org/doc/concept/feature-flags'
    );
  });

  test('keeps the icon out of the name of the title', () => {
    render(<DashboardContentLayout title="Flags" help="flags" />);

    expect(screen.getByRole('heading', { name: 'Flags' })).toBeTruthy();
  });

  test('shows no icon without help', () => {
    render(<DashboardContentLayout title="Management" />);

    expect(screen.queryByRole('button')).toBeNull();
  });
});
