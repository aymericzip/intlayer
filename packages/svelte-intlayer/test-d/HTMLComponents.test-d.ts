import { expectTypeOf, it } from 'bun:test';
import type { HTMLComponents } from '../src/html/types';

type TagProps = { children: string[]; href?: string };

it('accepts string render functions as tag overrides', () => {
  const components = {
    h2: ({ children }: TagProps) => `<h2>${children.join('')}</h2>`,
    Callout: ({ children }: TagProps) => `<aside>${children.join('')}</aside>`,
  };

  expectTypeOf(components).toExtend<HTMLComponents<'permissive', {}>>();
});

it('rejects a render function that does not return a string', () => {
  const components = { h2: ({ children }: TagProps) => children.length };

  expectTypeOf(components).not.toExtend<HTMLComponents<'permissive', {}>>();
});
