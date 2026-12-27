import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { render } from '@testing-library/react';
import type { FC } from 'react';
import { useTableAnimation } from './useTableAnimation';

const ROW_HEIGHT = 40;
const COLUMN_WIDTH = 100;

type AnimationCall = { element: Element; frames: Keyframe[] };

type TestTableProps = { rows: string[]; columns?: string[] };

const TestTable: FC<TestTableProps> = ({ rows, columns = ['a', 'b'] }) => {
  const animatedRef = useTableAnimation();

  return (
    <div ref={animatedRef} data-testid="container">
      <table>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column}>{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row}>
              {columns.map((column) => (
                <td key={column}>{`${row}-${column}`}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

let calls: AnimationCall[] = [];
let finishAnimations: (() => void)[] = [];
const restorers: (() => void)[] = [];

/** jsdom lays nothing out: boxes follow the position among the siblings. */
const defineOnElements = (name: string, descriptor: PropertyDescriptor) => {
  const original = Object.getOwnPropertyDescriptor(HTMLElement.prototype, name);
  Object.defineProperty(HTMLElement.prototype, name, {
    configurable: true,
    ...descriptor,
  });
  restorers.push(() => {
    if (original) {
      Object.defineProperty(HTMLElement.prototype, name, original);
    } else {
      Reflect.deleteProperty(HTMLElement.prototype, name);
    }
  });
};

const getIndex = (element: Element): number =>
  Array.from(element.parentElement?.children ?? []).indexOf(element);

beforeEach(() => {
  calls = [];
  finishAnimations = [];

  defineOnElements('offsetTop', {
    get(this: HTMLElement) {
      return this.tagName === 'TR' ? getIndex(this) * ROW_HEIGHT : 0;
    },
  });
  defineOnElements('offsetLeft', {
    get(this: HTMLElement) {
      return this.tagName === 'TH' ? getIndex(this) * COLUMN_WIDTH : 0;
    },
  });
  defineOnElements('offsetWidth', { get: () => COLUMN_WIDTH });
  defineOnElements('offsetHeight', {
    get(this: HTMLElement) {
      return this.querySelectorAll('tbody tr').length * ROW_HEIGHT;
    },
  });
  defineOnElements('getAnimations', { value: () => [], writable: true });
  defineOnElements('animate', {
    writable: true,
    value(this: HTMLElement, frames: Keyframe[]) {
      calls.push({ element: this, frames });
      const animation = {
        playState: 'running',
        onfinish: null as (() => void) | null,
        cancel: () => {},
      };
      finishAnimations.push(() => animation.onfinish?.());

      return animation;
    },
  });
});

afterEach(() => {
  for (const restore of restorers.splice(0)) restore();
});

const getTransforms = () =>
  calls
    .filter(({ frames }) => frames[0]?.transform)
    .map(({ element, frames }) => [element.textContent, frames[0]?.transform]);

describe('useTableAnimation', () => {
  test('animates nothing on mount or without a change', () => {
    const { rerender } = render(<TestTable rows={['1', '2']} />);
    rerender(<TestTable rows={['1', '2']} />);

    expect(calls).toHaveLength(0);
  });

  test('slides the sorted rows from their previous place', () => {
    const { rerender } = render(<TestTable rows={['1', '2']} />);
    rerender(<TestTable rows={['2', '1']} />);

    expect(getTransforms()).toEqual([
      ['2-a2-b', 'translateY(40px)'],
      ['1-a1-b', 'translateY(-40px)'],
    ]);
  });

  test('slides the header and the cells of the moved columns', () => {
    const { rerender } = render(<TestTable rows={['1']} />);
    rerender(<TestTable rows={['1']} columns={['b', 'a']} />);

    expect(getTransforms()).toEqual([
      ['b', 'translateX(100px)'],
      ['1-b', 'translateX(100px)'],
      ['a', 'translateX(-100px)'],
      ['1-a', 'translateX(-100px)'],
    ]);
  });

  test('fades out a filtered row, then removes its copy', () => {
    const { rerender, getByTestId } = render(
      <TestTable rows={['1', '2', '3']} />
    );
    const container = getByTestId('container');
    rerender(<TestTable rows={['1', '3']} />);

    const overlay = container.lastElementChild as HTMLElement;
    expect(overlay.getAttribute('aria-hidden')).toBe('true');
    expect(overlay.textContent).toBe('2-a2-b');
    expect(overlay.style.top).toBe('40px');
    expect(getTransforms()).toEqual([['3-a3-b', 'translateY(40px)']]);
    expect(calls.find(({ element }) => element === container)?.frames).toEqual([
      { height: '120px' },
      { height: '80px' },
    ]);

    for (const finish of finishAnimations) finish();
    expect(container.children).toHaveLength(1);
  });

  test('fades in the rows that come back', () => {
    const { rerender } = render(<TestTable rows={['1']} />);
    rerender(<TestTable rows={['1', '2']} />);

    expect(calls.map(({ element }) => element.textContent)).toEqual(['2-a2-b']);
    expect(calls[0]?.frames).toEqual([{ opacity: 0 }, { opacity: 1 }]);
  });

  test('does not animate a change of page', () => {
    const { rerender } = render(<TestTable rows={['1', '2']} />);
    rerender(<TestTable rows={['3', '4']} />);

    expect(calls).toHaveLength(0);
  });

  test('animates nothing with reduced motion', () => {
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = (() => ({ matches: true })) as never;
    const { rerender } = render(<TestTable rows={['1', '2']} />);
    rerender(<TestTable rows={['2']} />);
    window.matchMedia = originalMatchMedia;

    expect(calls).toHaveLength(0);
  });
});
