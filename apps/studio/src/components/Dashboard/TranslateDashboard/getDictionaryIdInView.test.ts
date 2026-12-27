// @vitest-environment jsdom
import { describe, expect, it } from 'bun:test';
import { getDictionaryIdInView } from './getDictionaryIdInView';

const createElement = (
  top: number,
  bottom: number,
  attributes: Record<string, string> = {},
  children: HTMLElement[] = []
): HTMLElement => {
  const element = document.createElement('div');

  for (const [name, value] of Object.entries(attributes)) {
    element.setAttribute(name, value);
  }

  element.append(...children);
  element.getBoundingClientRect = () =>
    ({ top, bottom, height: bottom - top }) as DOMRect;

  return element;
};

/** Two rows of a list scrolled by `offset`: one stacks two dictionaries. */
const createList = (offset: number): HTMLElement => {
  const createBlock = (top: number, bottom: number, id: string) =>
    createElement(top - offset, bottom - offset, { 'data-dictionary-id': id });

  return createElement(0, 300, {}, [
    createElement(0 - offset, 220 - offset, { 'data-index': '0' }, [
      createBlock(20, 100, 'watch'),
      createBlock(110, 200, 'keyboard'),
    ]),
    createElement(220 - offset, 400 - offset, { 'data-index': '1' }, [
      createBlock(240, 380, 'headphones'),
    ]),
  ]);
};

describe('getDictionaryIdInView', () => {
  it('returns the first dictionary at the top of the list', () => {
    expect(getDictionaryIdInView(createList(0))).toBe('watch');
  });

  it('follows the dictionaries stacked in a single row', () => {
    expect(getDictionaryIdInView(createList(105))).toBe('keyboard');
  });

  it('keeps the last dictionary while the end of its row is in view', () => {
    expect(getDictionaryIdInView(createList(210))).toBe('keyboard');
  });

  it('moves to the dictionary of the next row', () => {
    expect(getDictionaryIdInView(createList(225))).toBe('headphones');
  });

  it('returns undefined without any row', () => {
    expect(getDictionaryIdInView(createElement(0, 300))).toBeUndefined();
  });
});
