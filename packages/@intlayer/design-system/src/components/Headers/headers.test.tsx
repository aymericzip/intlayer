import { expect, it, vi } from 'bun:test';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { H2, H3 } from './';

vi.mock('react-intlayer', () => ({
  useIntlayer: () => ({
    title: 'Copy section link',
    label: ({ heading }: { heading: string }) => ({
      value: `Copy link to ${heading}`,
    }),
    description: 'Copy the section URL to the clipboard.',
  }),
}));

it('copies the step URL from the trailing button with the keyboard', async () => {
  const user = userEvent.setup();
  const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  const id = 'step-6-declare-your-content';

  try {
    render(
      <H3 id={id} isClickable>
        Declare <em>Your</em> Content
      </H3>
    );

    const heading = screen.getByRole('heading', {
      name: 'Declare Your Content',
    });
    const button = screen.getByRole('button', {
      name: 'Copy link to Declare Your Content',
    });
    // The popover text mounts on first hover or focus, never server-side.
    expect(heading.textContent).toBe('Declare Your Content');
    expect(heading.lastElementChild?.contains(button)).toBe(true);

    await user.tab();
    expect(document.activeElement).toBe(button);
    const detail = screen.getByRole('group', { hidden: true });
    expect(detail.textContent).toBe(
      'Copy section linkCopy the section URL to the clipboard.'
    );
    expect(heading.contains(detail)).toBe(true);
    expect(screen.getByRole('heading', { name: 'Declare Your Content' })).toBe(
      heading
    );
    expect(button.querySelector('.lucide-link')).not.toBeNull();
    await user.keyboard('{Enter}');

    // The link icon turns into a check once the URL is copied.
    await waitFor(() =>
      expect(button.querySelector('.lucide-check')).not.toBeNull()
    );
    expect(await navigator.clipboard.readText()).toBe(
      new URL(`#${id}`, window.location.href).href
    );
    expect(scrollTo).toHaveBeenCalled();
  } finally {
    scrollTo.mockRestore();
  }
});

it('only adds a copy button when the heading has an enabled section link', () => {
  render(
    <>
      <H2 isClickable>Go Further</H2>
      <H2>Plain title</H2>
      <H3 isClickable>
        <em>Title without an ID</em>
      </H3>
    </>
  );

  expect(screen.getByRole('heading', { name: 'Go Further' }).id).toBe(
    'go-further'
  );
  expect(screen.getAllByRole('button')).toHaveLength(1);
});
