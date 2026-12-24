import { describe, expect, it } from 'bun:test';
import { markInlineValues } from './inlineValues';

const INLINE_VALUES = [
  { expressions: ['{title}', 'content.title'], value: 'My title' },
];

const createCode = (lines: string[]): HTMLElement => {
  const container = document.createElement('div');

  for (const text of lines) {
    const line = document.createElement('span');
    line.className = 'line';
    line.textContent = text;
    container.append(line);
  }

  return container;
};

const getValues = (container: HTMLElement): (string | undefined)[] =>
  Array.from(
    container.querySelectorAll<HTMLElement>('.line'),
    ({ dataset }) => dataset.inlineValue
  );

describe('markInlineValues', () => {
  it('marks only the lines reading the content', () => {
    const container = createCode([
      'const { title } = useIntlayer("card");',
      '<h2>{title}</h2>',
      '<h2>{{ content.title }}</h2>',
    ]);
    markInlineValues(container, INLINE_VALUES);

    expect(getValues(container)).toEqual([undefined, 'My title', 'My title']);
  });

  it('clears the lines of the previous file', () => {
    const container = createCode(['<h2>{title}</h2>']);
    markInlineValues(container, INLINE_VALUES);
    markInlineValues(container, []);

    expect(getValues(container)).toEqual([undefined]);
  });
});
