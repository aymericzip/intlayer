import { expectTypeOf, it } from 'bun:test';
import { getDictionary, useDictionary } from '../src';
import type { IntlayerNode, MarkdownMetadataFields } from '../src/plugins';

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
        nodeType: 'translation',
        translation: { en: 'Create', fr: 'Créer' },
      },
    },
  } as const);

  expectTypeOf(title).toEqualTypeOf<IntlayerNode<'Create' | 'Créer'>>();
  expectTypeOf(title.value).toEqualTypeOf<'Create' | 'Créer'>();
  expectTypeOf(title).not.toExtend<string>();
});

it('merges locale records sharing the same text fields', () => {
  const { createAccessKey } = getDictionary({
    key: 'record',
    content: {
      nodeType: 'translation',
      translation: {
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
      nodeType: 'translation',
      translation: {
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

it('types the value and the use() result of markdown and HTML nodes', () => {
  const { body, notice } = getDictionary({
    key: 'rich',
    content: {
      body: { nodeType: 'markdown', markdown: '# Hi' },
      notice: { nodeType: 'html', html: '<p>Hi</p>' },
    },
  } as const);

  expectTypeOf(body.value).toEqualTypeOf<string>();
  expectTypeOf(body.use()).toEqualTypeOf<string>();
  expectTypeOf(body.toHTML()).toEqualTypeOf<string>();
  expectTypeOf(notice.value).toEqualTypeOf<string>();
  expectTypeOf(notice.use()).toEqualTypeOf<string>();
  expectTypeOf(notice.toHTML()).toEqualTypeOf<string>();
});

it('returns an unsubscribe from onChange', () => {
  const content = useDictionary({
    key: 'subscribed',
    content: { title: 'Hello' },
  } as const).onChange(() => {});

  expectTypeOf(content.unsubscribe).toEqualTypeOf<() => void>();
  expectTypeOf(content.title.value).toEqualTypeOf<'Hello'>();
});

it('types the metadata of a markdown node apart from its tags', () => {
  const { withMetadata, withTags } = getDictionary({
    key: 'markdown-metadata',
    content: {
      withMetadata: {
        nodeType: 'markdown',
        markdown: '---\ntitle: Hi\n---\n# Body',
        metadata: { title: 'Hi' },
      },
      withTags: {
        nodeType: 'markdown',
        markdown: '<Badge>new</Badge>',
        tags: ['Badge'],
      },
    },
  } as const);

  expectTypeOf(withMetadata.metadata.title).toEqualTypeOf<IntlayerNode<'Hi'>>();
  expectTypeOf(withTags.metadata).toEqualTypeOf<MarkdownMetadataFields>();
});
