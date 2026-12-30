import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import {
  cleanup,
  fireEvent,
  render as renderElement,
  screen,
  waitFor,
} from '@testing-library/react';
import { type FC, useRef, useState } from 'react';
import { getSortableColumnProps, useColumnSort } from './index';

const COLUMN_WIDTH = 100;

let sortCount = 0;

/** `title` has one column per locale, `actions` is pinned. */
const TestTable: FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [columnIds, setColumnIds] = useState(['title', 'slug', 'date']);
  useColumnSort(containerRef, { onReorder: setColumnIds });

  const cells = columnIds.flatMap((columnId) =>
    columnId === 'title'
      ? [
          { columnId, key: 'title-en' },
          { columnId, key: 'title-fr' },
        ]
      : [{ columnId, key: columnId }]
  );

  return (
    <div ref={containerRef}>
      <table>
        <thead>
          <tr>
            {cells.map(({ columnId, key }) => (
              <th key={key} {...getSortableColumnProps(columnId)}>
                <button type="button" onClick={() => sortCount++}>
                  {key}
                </button>
              </th>
            ))}
            <th>actions</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            {cells.map(({ key }) => (
              <td key={key}>{`${key} value`}</td>
            ))}
            <td>-</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

/** Wide container, so that the pointer stays away from its scrolling edges. */
const render = () => {
  const { container } = renderElement(<TestTable />);
  const scrollContainer = container.firstElementChild as HTMLElement;
  scrollContainer.getBoundingClientRect = () => new DOMRect(0, 0, 1000, 100);
};

const getOrder = () =>
  screen.getAllByRole('columnheader').map((header) => header.textContent);

const originalOffsetWidth = Object.getOwnPropertyDescriptor(
  HTMLElement.prototype,
  'offsetWidth'
);

beforeEach(() => {
  sortCount = 0;
  Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
    configurable: true,
    get: () => COLUMN_WIDTH,
  });
});

afterEach(() => {
  cleanup();
  if (originalOffsetWidth) {
    Object.defineProperty(
      HTMLElement.prototype,
      'offsetWidth',
      originalOffsetWidth
    );
  }
});

const POINTER = { pointerId: 1, isPrimary: true, button: 0, clientY: 0 };

const drag = (name: string, distance: number) => {
  fireEvent.pointerDown(screen.getByText(name), { ...POINTER, clientX: 500 });
  fireEvent.pointerMove(window, { ...POINTER, clientX: 500 + distance });
};

const drop = (distance: number) =>
  fireEvent.pointerUp(window, { ...POINTER, clientX: 500 + distance });

describe('useColumnSort', () => {
  it('drags a column with its cells, then drops it', async () => {
    render();
    drag('date', -120);

    expect(screen.getByText('date value').style.transform).toBe(
      'translateX(-120px)'
    );
    expect(screen.getByText('slug value').style.transform).toBe(
      'translateX(100px)'
    );

    drop(-120);
    fireEvent.click(screen.getByText('date'));

    await waitFor(() =>
      expect(getOrder()).toEqual([
        'title-en',
        'title-fr',
        'date',
        'slug',
        'actions',
      ])
    );
    expect(sortCount).toBe(0);
    expect(screen.getByText('date value').style.transform).toBe('');
    expect(document.querySelector('[data-sorting]')).toBeNull();
  });

  it('moves the columns sharing an id together', async () => {
    render();
    drag('title-fr', 60);
    drop(60);

    await waitFor(() =>
      expect(getOrder()).toEqual([
        'slug',
        'title-en',
        'title-fr',
        'date',
        'actions',
      ])
    );
  });

  it('puts the column back with Escape', async () => {
    render();
    const order = getOrder();
    drag('slug', 80);
    fireEvent.keyDown(window, { key: 'Escape' });
    drop(80);

    await waitFor(() =>
      expect(document.querySelector('[data-sorting]')).toBeNull()
    );
    expect(getOrder()).toEqual(order);
    expect(screen.getByText('slug value').style.transform).toBe('');
  });

  it('keeps the click of the header', () => {
    render();
    drag('slug', 2);
    drop(2);
    fireEvent.click(screen.getByText('slug'));

    expect(sortCount).toBe(1);
  });

  it('moves the focused column with Alt, Shift and the arrows', () => {
    render();
    const button = screen.getByText('slug');
    button.focus();
    fireEvent.keyDown(button, { key: 'ArrowRight', altKey: true });
    expect(getOrder().slice(2)).toEqual(['slug', 'date', 'actions']);

    fireEvent.keyDown(button, {
      key: 'ArrowRight',
      altKey: true,
      shiftKey: true,
    });

    expect(getOrder().slice(2)).toEqual(['date', 'slug', 'actions']);
    expect(document.activeElement).toBe(button);
  });
});
