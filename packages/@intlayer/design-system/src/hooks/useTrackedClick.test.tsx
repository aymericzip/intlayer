import { afterEach, describe, expect, it, vi } from 'bun:test';
import { fireEvent, render, screen } from '@testing-library/react';
import type { FC } from 'react';

const track = vi.fn();

vi.mock('react-intlayer/analytics', () => ({ useTracker: () => ({ track }) }));

import { useTrackedClick } from './useTrackedClick';

const onClick = vi.fn();

const TrackedButton: FC<{ signal?: string }> = ({ signal }) => (
  <button type="button" onClick={useTrackedClick(signal, onClick)}>
    Save
  </button>
);

describe('useTrackedClick', () => {
  afterEach(() => {
    track.mockClear();
    onClick.mockClear();
  });

  it('tracks the goal and runs the original handler', () => {
    render(<TrackedButton signal="cta_click" />);
    fireEvent.click(screen.getByRole('button'));

    expect(track).toHaveBeenCalledWith('cta_click');
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('only runs the original handler without a goal', () => {
    render(<TrackedButton />);
    fireEvent.click(screen.getByRole('button'));

    expect(track).not.toHaveBeenCalled();
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
