import type { ReactElement } from 'react';
import { expectTypeOf, it } from 'bun:test';
import { getDictionary, type IntlayerNode } from '../src';

declare module 'intlayer' {
  interface __EditorRegistry {
    enabled: true;
  }
}

it('wraps editable content in React elements and preserves literal values', () => {
  const { label, count } = getDictionary({
    key: 'test',
    content: { label: 'Create access key', count: 42 },
  });

  expectTypeOf(label).toExtend<ReactElement>();
  expectTypeOf(label.value).toEqualTypeOf<'Create access key'>();
  expectTypeOf(count).toExtend<ReactElement>();
  expectTypeOf(count.value).toEqualTypeOf<42>();
});

it('groups translated literals inside a single editable node per field', () => {
  const dictionary = {
    key: 'access-key-form',
    content: {
      nodeType: 'translation',
      translation: {
        en: { createAccessKey: { label: 'Click to create', text: 'Create' } },
        fr: { createAccessKey: { label: 'Cliquer pour créer', text: 'Créer' } },
      },
    },
  } as const;

  const { createAccessKey } = getDictionary(dictionary);
  expectTypeOf(createAccessKey).toEqualTypeOf<{
    readonly label: IntlayerNode<'Click to create' | 'Cliquer pour créer'>;
    readonly text: IntlayerNode<'Create' | 'Créer'>;
  }>();

  const french = getDictionary(dictionary, 'fr');
  expectTypeOf(
    french.createAccessKey.label.value
  ).toEqualTypeOf<'Cliquer pour créer'>();
});

it('preserves branches with different fields or kinds of content', () => {
  const { action, status } = getDictionary({
    key: 'actions',
    content: {
      nodeType: 'translation',
      translation: {
        en: { action: { label: 'Create' }, status: { message: 'Ready' } },
        fr: { action: { text: 'Créer' }, status: { message: false } },
      },
    },
  });

  expectTypeOf(action).toEqualTypeOf<
    | { readonly label: IntlayerNode<'Create'> }
    | { readonly text: IntlayerNode<'Créer'> }
  >();
  expectTypeOf(status.message).toEqualTypeOf<IntlayerNode<'Ready'> | false>();
});

it('leaves an all-string Markdown node to the Markdown plugin', () => {
  const { body } = getDictionary({
    key: 'article',
    content: { body: { nodeType: 'markdown', markdown: '# Hello' } },
  });

  expectTypeOf(body.value).toEqualTypeOf<'# Hello'>();
  expectTypeOf(body.use).toBeFunction();
});
