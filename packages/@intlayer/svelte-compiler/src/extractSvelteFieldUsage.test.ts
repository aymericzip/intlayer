import { describe, expect, it } from 'bun:test';
import { extractSvelteIntlayerFieldUsage } from './extractSvelteFieldUsage';

const CONTENT_VARIABLE = [{ variableName: 'content', dictionaryKey: 'app' }];

/** Fields found for the `app` dictionary, sorted; `undefined` means all fields. */
const getFields = (code: string): string[] | undefined => {
  const fields = extractSvelteIntlayerFieldUsage(code, CONTENT_VARIABLE).get(
    'app'
  );

  return fields ? [...fields].sort() : undefined;
};

describe('extractSvelteIntlayerFieldUsage', () => {
  it('collects store accesses', () => {
    expect(
      getFields('<h1>{$content.title}</h1><p>{$content.body}</p>')
    ).toEqual(['body', 'title']);
  });

  it('collects destructured fields next to store accesses', () => {
    const code = `<script>
  const { controls, nested: alias } = $derived($content);
</script>
<h1>{$content.title}</h1>`;

    expect(getFields(code)).toEqual(['controls', 'nested', 'title']);
  });

  it('collects fields destructured from the store without $derived', () => {
    expect(getFields('const { title } = $content;')).toEqual(['title']);
  });

  it('keeps every field when the destructuring has a rest element', () => {
    const code = 'const { title, ...rest } = $derived($content); $content.body';

    expect(getFields(code)).toBeUndefined();
  });

  it('keeps every field when the store is used whole', () => {
    expect(getFields('<Card content={$content} />{$content.title}')).toBe(
      undefined
    );
    expect(getFields('{$content[key]}{$content.title}')).toBeUndefined();
  });

  it('treats `{#if $store}` and `!$store` as tests that read no field', () => {
    expect(getFields('{#if $content}<p>{$content.title}</p>{/if}')).toEqual([
      'title',
    ]);
    expect(getFields('{#if x}{:else if $content}{$content.body}{/if}')).toEqual(
      ['body']
    );
    expect(getFields('const isEmpty = !$content; $content.title')).toEqual([
      'title',
    ]);
  });

  it('keeps every field when the test compares the store whole', () => {
    expect(
      getFields('{#if $content === other}{$content.title}{/if}')
    ).toBeUndefined();
    expect(getFields('{#if !$content[key]}{$content.title}{/if}')).toBe(
      undefined
    );
  });

  it('ignores other stores whose name starts the same way', () => {
    expect(getFields('{$contentList}{$content.title}')).toEqual(['title']);
  });

  it('returns no entry when nothing is read', () => {
    expect(getFields('<p>static</p>')).toBeUndefined();
  });
});
