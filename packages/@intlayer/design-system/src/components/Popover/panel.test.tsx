import { afterEach, describe, expect, it, vi } from 'bun:test';
import { positionPanel } from './panel';

/** Places a 200x100 panel against a 20x20 trigger, in a 1000x800 viewport. */
const placePanel = (triggerLeft: number, triggerTop: number) => {
  vi.stubGlobal('innerWidth', 1000);
  vi.stubGlobal('innerHeight', 800);

  const trigger = document.createElement('button');
  const panel = document.createElement('div');
  document.body.append(trigger, panel);

  trigger.getBoundingClientRect = () =>
    new DOMRect(triggerLeft, triggerTop, 20, 20);
  Object.defineProperties(panel, {
    offsetWidth: { value: 200 },
    offsetHeight: { value: 100 },
  });

  positionPanel(trigger, panel, 'center', 'below');

  return {
    left: panel.style.left,
    top: panel.style.top,
    arrowLeft: panel.style.getPropertyValue('--popover-arrow-left'),
    side: panel.dataset.side,
  };
};

describe('positionPanel', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.replaceChildren();
  });

  it('centers the panel and its arrow under the trigger', () => {
    expect(placePanel(490, 100)).toEqual({
      left: '400px',
      top: '128px',
      arrowLeft: '100px',
      side: 'below',
    });
  });

  it('keeps the arrow on the trigger when the viewport shifts the panel', () => {
    expect(placePanel(40, 100)).toMatchObject({
      left: '8px',
      arrowLeft: '42px',
    });
  });

  it('keeps the arrow clear of the rounded corners', () => {
    expect(placePanel(0, 100).arrowLeft).toBe('22px');
    expect(placePanel(980, 100).arrowLeft).toBe('178px');
  });

  it('flips above the trigger when there is no room below', () => {
    expect(placePanel(490, 760)).toMatchObject({ top: '652px', side: 'above' });
  });
});
