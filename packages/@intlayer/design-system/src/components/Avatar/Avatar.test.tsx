import { afterEach, expect, it } from 'bun:test';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Avatar } from '.';

afterEach(cleanup);

it('shows the initials when the image cannot be loaded', () => {
  const { container, rerender } = render(
    <Avatar src="/missing.jpg" fullname="Ada Lovelace" />
  );

  fireEvent.error(container.querySelector('img')!);
  expect(container.querySelector('img')).toBeNull();
  expect(screen.getByText('A')).toBeDefined();

  rerender(<Avatar src="/new.jpg" fullname="Ada Lovelace" />);
  expect(container.querySelector('img')).not.toBeNull();
});
