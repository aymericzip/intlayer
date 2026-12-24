import { describe, expect, expectTypeOf, test } from 'bun:test';
import { cn } from './cn';
import { cva } from './cva';
import type { MergedClassName, VariantClassName } from './types';

describe('cn', () => {
  test.each([
    ['p-2 text-sm', 'p-4', 'text-sm p-4'],
    ['px-2 pt-1', 'p-4', 'p-4'],
    ['p-4', 'px-2', 'p-4 px-2'],
    ['text-sm text-text', 'text-lg', 'text-text text-lg'],
    ['leading-5 text-sm', 'text-lg/6', 'text-lg/6'],
    ['text-[13px] text-[#fff]', 'text-sm', 'text-[#fff] text-sm'],
    ['bg-card/50 hover:bg-card', 'bg-text', 'hover:bg-card bg-text'],
    ['hover:focus:p-1', 'focus:hover:p-2', 'focus:hover:p-2'],
    ['*:hover:p-1', 'hover:*:p-2', '*:hover:p-1 hover:*:p-2'],
    ['p-1! p-2', '!p-3', 'p-2 !p-3'],
    ['-mt-2', 'mt-4', 'mt-4'],
    ['border border-text', 'border-2', 'border-text border-2'],
    ['border-x-2', 'border-x-text', 'border-x-2 border-x-text'],
    ['[color:red] p-1', '[color:blue]', 'p-1 [color:blue]'],
    ['w-[calc(1px-2px)]', 'w-1/2', 'w-1/2'],
    ['data-[a=b]:p-1', 'data-[a=b]:p-2', 'data-[a=b]:p-2'],
    ['@container/main', '@container', '@container/main @container'],
    ['touch-pan-x', 'touch-auto', 'touch-auto'],
    ['line-clamp-2', 'block', 'line-clamp-2 block'],
    ['block overflow-hidden', 'line-clamp-2', 'line-clamp-2'],
    ['custom custom', 'my-custom-class', 'custom custom my-custom-class'],
  ])('merges %p and %p', (first, second, expected) => {
    expect(cn(first, second)).toBe(expected);
    expect(cn(`${first} ${second}`)).toBe(expected);
  });

  test('ignores falsy values and extra spaces', () => {
    expect(cn()).toBe('');
    expect(cn(null, undefined, false, '', 0)).toBe('');
    expect(cn('\n flex p-2', undefined, 'p-4')).toBe('flex p-4');
  });

  test('accepts arrays and objects, read again on each call', () => {
    const state = { 'p-4': false };

    expect(cn('p-2', ['flex', [null, 'gap-1']], state)).toBe('p-2 flex gap-1');

    state['p-4'] = true;

    expect(cn('p-2', ['flex', [null, 'gap-1']], state)).toBe('flex gap-1 p-4');
  });

  test('stays right whatever the order of the calls', () => {
    const calls = [
      [['a p-1', 'p-2'], 'a p-2'],
      [['a p-1', false, 'p-2'], 'a p-2'],
      [['a p-1'], 'a p-1'],
      [['p-2', 'a p-1'], 'a p-1'],
      [['a p-1', 'p-2', undefined], 'a p-2'],
    ] as const;

    for (let index = 0; index < 500; index += 1) {
      const [values, expected] = calls[(index * index + index) % calls.length]!;

      expect(cn(...values)).toBe(expected);
    }
  });

  test('keeps merging once its caches are full', () => {
    for (let index = 0; index < 20_000; index += 1) {
      const width = `w-[${index}px]`;

      if (cn('flex w-1', width) !== `flex ${width}`)
        throw new Error(`Wrong merge at ${width}`);
    }

    expect(cn('p-2 text-sm', 'p-4')).toBe('text-sm p-4');
  });

  test('types the exact result of literals', () => {
    const isActive = Boolean(Date.now());
    const className: string | undefined = undefined;

    expectTypeOf(cn('p-2 text-sm', 'p-4')).toEqualTypeOf<'text-sm p-4'>();
    expectTypeOf(
      cn('text-sm text-text', ['text-lg', null])
    ).toEqualTypeOf<'text-text text-lg'>();
    expectTypeOf(cn('flex p-2', isActive && 'p-4')).toEqualTypeOf<
      'p-2 flex' | 'flex p-4'
    >();
    expectTypeOf(cn('p-2', className as string | undefined)).toBeString();
    expectTypeOf<
      MergedClassName<['hover:focus:p-1 bg-card/50', 'focus:hover:p-2 bg-text']>
    >().toEqualTypeOf<'focus:hover:p-2 bg-text'>();
    // Too many alternatives to list
    expectTypeOf(
      cn(isActive && 'a', isActive && 'b', isActive && 'c', isActive && 'd')
    ).toEqualTypeOf<string>();
  });
});

const chipVariants = cva('chip', {
  variants: {
    size: { sm: 'text-xs', md: ['text-sm', 'px-2'] },
    color: { text: 'text-text', custom: '' },
    isActive: { true: 'bg-card', false: '' },
  },
  order: ['size', 'color', 'isActive'],
  defaultVariants: { size: 'sm', isActive: false },
  compoundVariants: [
    { size: ['sm', 'md'], isActive: true, class: 'ring-1' },
    { size: 'md', color: 'text', className: 'font-medium' },
  ],
});

describe('cva', () => {
  test('joins the base, the variants, the compounds and className', () => {
    expect(chipVariants()).toBe('chip text-xs');
    expect(chipVariants({ size: undefined })).toBe('chip text-xs');
    expect(chipVariants({ size: null })).toBe('chip');
    expect(chipVariants({ isActive: true, className: 'mt-2' })).toBe(
      'chip text-xs bg-card ring-1 mt-2'
    );
    expect(chipVariants({ size: 'md', color: 'text', isActive: true })).toBe(
      'chip text-sm px-2 text-text bg-card ring-1 font-medium'
    );
  });

  test('does not mix the cached combinations', () => {
    const results = new Set(
      ([null, 'sm', 'md'] as const).flatMap((size) =>
        [true, false].map((isActive) => chipVariants({ size, isActive }))
      )
    );

    expect(results.size).toBe(6);
  });

  test('works without variants', () => {
    expect(cva('flex')({ class: 'p-2' })).toBe('flex p-2');
  });

  test('types the exact classes of a component', () => {
    type Active = VariantClassName<typeof chipVariants, { isActive: true }>;

    expectTypeOf<Active>().toEqualTypeOf<'chip text-xs bg-card ring-1'>();
    expectTypeOf(
      chipVariants({ size: 'md', color: 'text', className: 'mt-2' })
    ).toEqualTypeOf<'chip text-sm px-2 text-text font-medium mt-2'>();
    expectTypeOf(
      chipVariants({ size: 'md' as 'sm' | 'md' })
    ).toEqualTypeOf<string>();
    // @ts-expect-error -- unknown value
    chipVariants({ size: 'xl' });
    // @ts-expect-error -- unknown variant
    chipVariants({ weight: 'bold' });
  });
});
