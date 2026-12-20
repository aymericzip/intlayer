import { describe, expect, it } from 'bun:test';
import { stripCssClasses } from './stripCssClasses';

describe('stripCssClasses', () => {
  it('drops static class attributes', () => {
    expect(
      stripCssClasses(
        [
          '<div className="flex items-center gap-2">',
          "<span class='text-sm'>Save</span>",
          '<p className={"px-4 md:px-8"}>Hello</p>',
          '<b class={`font-bold text-red-500`}>Hi</b>',
        ].join('\n')
      )
    ).toBe(
      ['<div>', '<span>Save</span>', '<p>Hello</p>', '<b>Hi</b>'].join('\n')
    );
  });

  it('empties class lists passed to class-name builders and variants', () => {
    expect(
      stripCssClasses(
        [
          "<button className={cn('rounded-md px-3 py-2', isActive && 'bg-primary text-white', className)}>",
          "const button = cva('inline-flex items-center', {",
          "  variants: { size: { sm: 'h-8 px-3 text-xs', lg: 'h-12 px-6' } },",
          '});',
        ].join('\n')
      )
    ).toBe(
      [
        "<button className={cn('', isActive && '', className)}>",
        "const button = cva('', {",
        "  variants: { size: { sm: '', lg: '' } },",
        '});',
      ].join('\n')
    );
  });

  it('drops lines left with an emptied class list only', () => {
    expect(
      stripCssClasses(
        [
          'const card = cva(',
          "  'flex flex-col gap-2',",
          "  { variants: { tone: { error: 'border-red-500 text-red-700' } } }",
          ');',
        ].join('\n')
      )
    ).toBe(
      [
        'const card = cva(',
        "  { variants: { tone: { error: '' } } }",
        ');',
      ].join('\n')
    );
  });

  it('keeps text, labels and dynamic class values', () => {
    const sourceCode = [
      "<p>I'm a well-known user's friend</p>",
      '<input placeholder=\'Search a city\' aria-label="Close dialog" />',
      'const label = isOpen ? "Hide menu" : "Show menu";',
      '<div className={`card ${variant}`}>',
    ].join('\n');

    expect(stripCssClasses(sourceCode)).toBe(sourceCode);
  });
});
