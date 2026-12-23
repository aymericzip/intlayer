import { expectTypeOf, it } from 'bun:test';
import type { Component } from 'vue';
import { getDictionary } from '../src';
import type { IntlayerNode } from '../src/plugins';

declare module 'intlayer' {
  interface __EditorRegistry {
    enabled: true;
  }
}

it('types the locales of a field as one editable node', () => {
  const { title } = getDictionary({
    key: 'leaf',
    content: {
      title: {
        $t: { en: 'Create', fr: 'Créer' },
      },
    },
  } as const);

  expectTypeOf(title).toEqualTypeOf<IntlayerNode<'Create' | 'Créer'>>();
  expectTypeOf(title.value).toEqualTypeOf<'Create' | 'Créer'>();
  expectTypeOf(title).not.toExtend<string>();
  // A functional component, rendered with `<title />`
  expectTypeOf(title).toExtend<Component>();
});

it('merges locale records sharing the same text fields', () => {
  const { createAccessKey } = getDictionary({
    key: 'record',
    content: {
      $t: {
        en: { createAccessKey: { label: 'Click to create', text: 'Create' } },
        fr: { createAccessKey: { label: 'Cliquer pour créer', text: 'Créer' } },
      },
    },
  } as const);

  expectTypeOf(createAccessKey).toEqualTypeOf<{
    readonly label: IntlayerNode<'Click to create' | 'Cliquer pour créer'>;
    readonly text: IntlayerNode<'Create' | 'Créer'>;
  }>();
});

it('keeps locale records with different fields apart', () => {
  const { action } = getDictionary({
    key: 'mixed',
    content: {
      $t: {
        en: { action: { label: 'Create' } },
        fr: { action: { text: 'Créer' } },
      },
    },
  } as const);

  expectTypeOf(action).toEqualTypeOf<
    | { readonly label: IntlayerNode<'Create'> }
    | { readonly text: IntlayerNode<'Créer'> }
  >();
});

it('types the source of markdown and html nodes as `.value`', () => {
  const { article, notice } = getDictionary({
    key: 'sources',
    content: {
      article: { $md: '## Title' },
      notice: { $html: '<p>Notice</p>' },
    },
  } as const);

  expectTypeOf(article.value).toEqualTypeOf<string>();
  expectTypeOf(notice.value).toEqualTypeOf<string>();
});
