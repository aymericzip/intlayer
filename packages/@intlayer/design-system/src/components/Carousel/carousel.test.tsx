import { describe, expect, test, vi } from 'bun:test';
import { fireEvent, render, screen } from '@testing-library/react';
import { Carousel } from './index';

vi.mock('react-intlayer', () => ({
  useIntlayer: () => ({
    goToSlide: ({ index }: { index: number }) => ({ value: `Slide ${index}` }),
    previousSlide: { value: 'Previous slide' },
    nextSlide: { value: 'Next slide' },
  }),
}));

describe('Carousel.Indicators', () => {
  test('slides one indicator to the selected slide', () => {
    const { container } = render(
      <Carousel>
        <Carousel.Item>First</Carousel.Item>
        <Carousel.Item>Second</Carousel.Item>
        <Carousel.Item>Third</Carousel.Item>
        <Carousel.Indicators />
      </Carousel>
    );
    const indicator = screen.getByTestId('carousel-indicator');
    const dots = indicator.parentElement!.querySelectorAll('button');
    const getSelectedDots = () =>
      [...dots].map((dot) => dot.getAttribute('aria-current') === 'true');

    expect(getSelectedDots()).toEqual([true, false, false]);
    const initialPosition = indicator.getAttribute('style');

    fireEvent.click(dots[2]!);

    expect(getSelectedDots()).toEqual([false, false, true]);
    expect(screen.getByTestId('carousel-indicator')).toBe(indicator);
    expect(indicator.getAttribute('style')).not.toBe(initialPosition);
    expect(container.querySelectorAll('[aria-current="true"]')).toHaveLength(1);
  });
});
