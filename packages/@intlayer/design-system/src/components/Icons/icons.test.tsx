import { describe, expect, it } from 'bun:test';
import { render } from '@testing-library/react';
import * as icons from './index';

const { ArrowRight, Info } = icons;

describe('Icons', () => {
  it('draws every icon with at least one path', () => {
    for (const Icon of Object.values(icons)) {
      const { container, unmount } = render(<Icon />);

      expect(container.querySelectorAll('svg.icon > path')).not.toHaveLength(0);
      unmount();
    }
  });

  it('is decorative unless it is labelled', () => {
    const { container, getByLabelText } = render(
      <>
        <Info />
        <Info aria-label="Details" />
      </>
    );

    expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe(
      'true'
    );
    expect(getByLabelText('Details').hasAttribute('aria-hidden')).toBe(false);
  });

  it('keeps the size, class name and motion', () => {
    const { container } = render(<ArrowRight size={16} className="me-1" />);
    const icon = container.querySelector('svg');

    expect(icon?.getAttribute('width')).toBe('16');
    expect(icon?.classList.contains('icon-arrow-right')).toBe(true);
    expect(icon?.classList.contains('me-1')).toBe(true);
    expect(icon?.getAttribute('data-motion')).toBe('slide-right');
  });
});
