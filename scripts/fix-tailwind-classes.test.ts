import { describe, expect, test } from 'bun:test';
import { rewriteClasses } from './fix-tailwind-classes.ts';

const canonicalize = (className: string): string =>
  className === 'flex-shrink-0' ? 'shrink-0' : className;

const rewrite = (filePath: string, source: string): string =>
  rewriteClasses(filePath, source, canonicalize);

describe('rewriteClasses', () => {
  test.each([
    ['<a className="flex-shrink-0 p-2" />', '<a className="shrink-0 p-2" />'],
    ["cn('p-2', on && 'flex-shrink-0')", "cn('p-2', on && 'shrink-0')"],
    ["element.className = 'flex-shrink-0'", "element.className = 'shrink-0'"],
    [
      'html`<a class="flex-shrink-0 ${name}"></a>`',
      'html`<a class="shrink-0 ${name}"></a>`',
    ],
  ])('rewrites the classes of %s', (source, expected) => {
    expect(rewrite('file.tsx', source)).toBe(expected);
  });

  test.each([
    ["const label = 'flex-shrink-0'"],
    ["cn(size === 'flex-shrink-0' && 'p-2')"],
    ['<a className={`${prefix}flex-shrink-0`} />'],
    ['<a className={`flex-shrink-0${suffix}`} />'],
  ])('leaves %s unchanged', (source) => {
    expect(rewrite('file.tsx', source)).toBe(source);
  });

  test('rewrites static and bound classes in markup files', () => {
    expect(
      rewrite(
        'file.vue',
        `<a class="flex-shrink-0" :class="[on ? 'flex-shrink-0' : 'p-2']" />`
      )
    ).toBe(`<a class="shrink-0" :class="[on ? 'shrink-0' : 'p-2']" />`);
  });
});
