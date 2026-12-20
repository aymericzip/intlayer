import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { PopoverHint } from './hint';

describe('PopoverHint', () => {
  let isOpen = false;

  beforeEach(() => {
    vi.useFakeTimers();
    isOpen = false;
    HTMLElement.prototype.showPopover = vi.fn(() => {
      isOpen = true;
    });
    HTMLElement.prototype.hidePopover = vi.fn(() => {
      isOpen = false;
    });
    const originalMatches = HTMLElement.prototype.matches;
    vi.spyOn(HTMLElement.prototype, 'matches').mockImplementation(function (
      this: HTMLElement,
      selector: string
    ) {
      return selector === ':popover-open'
        ? isOpen
        : originalMatches.call(this, selector);
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('mounts the hint on the first hover and describes the trigger', () => {
    render(
      <PopoverHint hint="View details">
        <button type="button">Open</button>
      </PopoverHint>
    );
    const trigger = screen.getByRole('button').parentElement as HTMLElement;
    expect(screen.queryByRole('tooltip', { hidden: true })).toBeNull();

    fireEvent.pointerEnter(trigger);
    act(() => {
      vi.advanceTimersByTime(300);
    });

    const tooltip = screen.getByRole('tooltip', { hidden: true });
    expect(tooltip.textContent).toBe('View details');
    expect(trigger.getAttribute('aria-describedby')).toBe(tooltip.id);
  });

  it('opens after a short hover and closes on leave', () => {
    render(
      <PopoverHint hint="View details">
        <button type="button">Open</button>
      </PopoverHint>
    );
    const trigger = screen.getByRole('button').parentElement as HTMLElement;

    fireEvent.pointerEnter(trigger);
    expect(isOpen).toBe(false);

    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(isOpen).toBe(true);

    fireEvent.pointerLeave(trigger);
    expect(isOpen).toBe(false);
  });

  it('never opens when the pointer leaves before the delay', () => {
    render(
      <PopoverHint hint="View details">
        <button type="button">Open</button>
      </PopoverHint>
    );
    const trigger = screen.getByRole('button').parentElement as HTMLElement;

    fireEvent.pointerEnter(trigger);
    fireEvent.pointerLeave(trigger);
    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(isOpen).toBe(false);
  });
});
