import { expectTypeOf, it } from 'bun:test';
import type { MergedTextFields } from './plugins';

it('merges locale records sharing the same text fields', () => {
  expectTypeOf<
    MergedTextFields<
      | { readonly label: 'Create'; readonly count: 1 }
      | { readonly label: 'Créer'; readonly count: 2 }
    >
  >().toEqualTypeOf<{
    readonly label: 'Create' | 'Créer';
    readonly count: 1 | 2;
  }>();
});

it('is never for records with different fields or non-text values', () => {
  expectTypeOf<
    MergedTextFields<{ label: 'Create' } | { text: 'Créer' }>
  >().toBeNever();
  expectTypeOf<
    MergedTextFields<{ message: 'Ready' } | { message: false }>
  >().toBeNever();
  expectTypeOf<
    MergedTextFields<{ title: { nodeType: 'translation' } }>
  >().toBeNever();
});

it('is never for content nodes, text, arrays and never', () => {
  expectTypeOf<
    MergedTextFields<{ nodeType: 'markdown'; markdown: '# Hello' }>
  >().toBeNever();
  expectTypeOf<MergedTextFields<'Create'>>().toBeNever();
  expectTypeOf<MergedTextFields<readonly ['Create', 'Créer']>>().toBeNever();
  expectTypeOf<MergedTextFields<never>>().toBeNever();
});
