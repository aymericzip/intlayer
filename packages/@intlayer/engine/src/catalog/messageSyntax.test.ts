import { describe, expect, it } from 'bun:test';
import type { DictionaryFormat } from '@intlayer/types/dictionary';
import {
  getMessageDialect,
  toIntlayerContent,
  toMessages,
} from './messageSyntax';

const getRule = (format?: string) => ({ rule: { format } }) as never;

describe('toIntlayerContent', () => {
  it('reads the variables of a PO message, tags left as text', () => {
    expect(
      toIntlayerContent(
        { greeting: 'Hi %(name)s', link: 'Read <b>this</b>' },
        'po'
      )
    ).toMatchObject({
      greeting: { nodeType: 'insertion', insertion: 'Hi {{name}}' },
      link: 'Read <b>this</b>',
    });
  });

  it.each<[DictionaryFormat, string]>([
    ['icu', 'Hi {name}'],
    ['i18next', 'Hi {{name}}'],
    ['vue-i18n', 'Hi {name}'],
  ])('reads the variables of %s', (syntax, message) => {
    expect(toIntlayerContent({ greeting: message }, syntax)).toMatchObject({
      greeting: { nodeType: 'insertion', insertion: 'Hi {{name}}' },
    });
  });
});

describe('toMessages', () => {
  const content = {
    title: 'Hello',
    greeting: { nodeType: 'insertion', insertion: 'Hi {{name}}' },
    nested: { label: 'Label' },
  };

  it.each<[DictionaryFormat, string]>([
    ['icu', 'Hi {name}'],
    ['i18next', 'Hi {{name}}'],
    ['vue-i18n', 'Hi {name}'],
    ['po', 'Hi {{name}}'],
  ])('writes %s messages', (syntax, greeting) => {
    expect(toMessages(content, syntax)).toEqual({
      title: 'Hello',
      greeting: syntax === 'po' ? expect.any(String) : greeting,
      nested: { label: 'Label' },
    });
  });

  it.each<DictionaryFormat>(['icu', 'i18next', 'vue-i18n'])(
    'reads back what it writes in %s',
    (syntax) => {
      expect(
        toIntlayerContent(toMessages(content, syntax), syntax)
      ).toMatchObject(content);
    }
  );

  it('drops undefined fields', () => {
    expect(toMessages({ a: 'A', b: undefined }, 'icu')).toEqual({ a: 'A' });
  });

  it('quotes the tags of a text only for a library parsing them', () => {
    const text = { label: 'Use <b> here' };

    expect(
      toMessages(text, 'icu', { hasTagSyntax: true, canQuoteHash: true })
    ).not.toEqual(text);
    expect(
      toMessages(text, 'icu', { hasTagSyntax: false, canQuoteHash: false })
    ).toEqual(text);
  });
});

describe('getMessageDialect', () => {
  it('reads ICU with tags, except for Lingui', () => {
    expect(getMessageDialect(getRule('next-intl'), 'icu')).toEqual({
      hasTagSyntax: true,
      canQuoteHash: true,
    });
    expect(getMessageDialect(getRule('lingui'), 'icu')).toEqual({
      hasTagSyntax: false,
      canQuoteHash: false,
    });
    expect(getMessageDialect(getRule('i18next'), 'i18next').hasTagSyntax).toBe(
      false
    );
  });
});
