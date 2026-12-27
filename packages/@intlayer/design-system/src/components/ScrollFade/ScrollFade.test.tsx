import { beforeAll, describe, expect, test } from 'bun:test';
import { render } from '@testing-library/react';
import { ScrollFade } from './ScrollFade';

beforeAll(() => {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

/** Fades are written on the frame following their measurement. */
const waitForFrame = () =>
  new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

const setScrollMetrics = (
  element: HTMLElement,
  metrics: { scrollTop: number; scrollHeight: number; clientHeight: number }
) => {
  for (const [key, value] of Object.entries(metrics)) {
    Object.defineProperty(element, key, { value, configurable: true });
  }
};

describe('ScrollFade', () => {
  test('fades only the end while the scroll sits at the start', async () => {
    const { container } = render(<ScrollFade>content</ScrollFade>);
    const element = container.firstElementChild as HTMLElement;

    setScrollMetrics(element, {
      scrollTop: 0,
      scrollHeight: 500,
      clientHeight: 100,
    });
    element.dispatchEvent(new Event('scroll'));
    await waitForFrame();

    expect(element.style.getPropertyValue('--scroll-fade-start')).toBe('0px');
    expect(element.style.getPropertyValue('--scroll-fade-end')).toBe('32px');
  });

  test('fades both edges in the middle and caps at fadeSize', async () => {
    const { container } = render(
      <ScrollFade fadeSize={16}>content</ScrollFade>
    );
    const element = container.firstElementChild as HTMLElement;

    setScrollMetrics(element, {
      scrollTop: 200,
      scrollHeight: 500,
      clientHeight: 100,
    });
    element.dispatchEvent(new Event('scroll'));
    await waitForFrame();

    expect(element.style.getPropertyValue('--scroll-fade-start')).toBe('16px');
    expect(element.style.getPropertyValue('--scroll-fade-end')).toBe('16px');
  });

  test('removes the end fade once scrolled to the bottom', async () => {
    const { container } = render(<ScrollFade>content</ScrollFade>);
    const element = container.firstElementChild as HTMLElement;

    setScrollMetrics(element, {
      scrollTop: 400,
      scrollHeight: 500,
      clientHeight: 100,
    });
    element.dispatchEvent(new Event('scroll'));
    await waitForFrame();

    expect(element.style.getPropertyValue('--scroll-fade-end')).toBe('0px');
  });

  test('writes nothing while measuring', async () => {
    const { container } = render(<ScrollFade>content</ScrollFade>);
    const element = container.firstElementChild as HTMLElement;

    setScrollMetrics(element, {
      scrollTop: 0,
      scrollHeight: 500,
      clientHeight: 100,
    });
    element.dispatchEvent(new Event('scroll'));

    expect(element.style.getPropertyValue('--scroll-fade-end')).toBe('');

    await waitForFrame();

    expect(element.style.getPropertyValue('--scroll-fade-end')).toBe('32px');
  });

  test('fades both axes, next to the sticky header and column', async () => {
    const { container } = render(
      <ScrollFade orientation="both">
        <div data-scroll-fade-inset="top" />
        <div data-scroll-fade-inset="end" />
      </ScrollFade>
    );
    const element = container.firstElementChild as HTMLElement;
    const [header, lastColumn] = Array.from(element.children);

    Object.defineProperty(header, 'offsetHeight', { value: 40 });
    Object.defineProperty(lastColumn, 'offsetWidth', { value: 60 });
    setScrollMetrics(element, {
      scrollTop: 10,
      scrollHeight: 500,
      clientHeight: 100,
    });
    Object.defineProperty(element, 'scrollWidth', { value: 300 });
    Object.defineProperty(element, 'clientWidth', { value: 280 });
    element.dispatchEvent(new Event('scroll'));
    await waitForFrame();

    const readVariable = (name: string) =>
      element.style.getPropertyValue(`--scroll-fade-${name}`);

    expect(element.className).toContain('overflow-auto');
    expect(readVariable('start')).toBe('10px');
    expect(readVariable('end')).toBe('32px');
    expect(readVariable('inline-start')).toBe('0px');
    expect(readVariable('inline-end')).toBe('20px');
    expect(readVariable('top-inset')).toBe('40px');
    expect(readVariable('inline-end-inset')).toBe('60px');
  });

  test('ignores the sticky header of a nested container', async () => {
    const { container } = render(
      <ScrollFade>
        <ScrollFade orientation="both">
          <div data-scroll-fade-inset="top" />
        </ScrollFade>
      </ScrollFade>
    );
    const element = container.firstElementChild as HTMLElement;
    const header = element.querySelector('[data-scroll-fade-inset]')!;

    Object.defineProperty(header, 'offsetHeight', { value: 40 });
    element.dispatchEvent(new Event('scroll'));
    await waitForFrame();

    expect(element.style.getPropertyValue('--scroll-fade-top-inset')).toBe(
      '0px'
    );
  });

  test('keeps the consumer style and class', () => {
    const { container } = render(
      <ScrollFade className="max-h-10" style={{ color: 'red' }}>
        content
      </ScrollFade>
    );
    const element = container.firstElementChild as HTMLElement;

    expect(element.className).toContain('max-h-10');
    expect(element.className).toContain('overflow-y-auto');
    expect(element.style.color).toBe('red');
  });
});
