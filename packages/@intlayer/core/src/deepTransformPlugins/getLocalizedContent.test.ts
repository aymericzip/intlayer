import { describe, expect, it } from 'bun:test';
import type { Dictionary } from '@intlayer/types/dictionary';
import * as Locales from '@intlayer/types/locales';
import { t } from '../transpiler';
import { getPerLocaleDictionary } from './getLocalizedContent';

describe('getPerLocaleDictionary', () => {
  const dictionary = {
    key: 'website-structured-data',
    content: {
      keywords: t<string[]>({
        en: [
          'translation',
          'localization',
          'multilingual',
          'Internationalization',
          'i18n',
          'Web Development',
          'Next.js',
          'JavaScript',
          'Vite',
          'React',
          'CMS',
          'Content Management System',
        ],
        fr: [
          'Traduction',
          'Localisation',
          'Multilingue',
          'SEO',
          'Internationalisation',
          'i18n',
          'Développement Web',
          'Next.js',
          'JavaScript',
          'Vite',
          'React',
          'CMS',
          'Content Management System',
        ],
        es: [
          'Traducción',
          'Localización',
          'Multilingüe',
          'SEO',
          'Internacionalización',
          'i18n',
          'Next.js',
          'Desarrollo Web',
          'JavaScript',
          'Vite',
          'React',
          'CMS',
          'Content Management System',
        ],
        'en-GB': [
          'translation',
          'localisation',
          'multilingual',
          'Internationalization',
          'i18n',
          'Web Development',
          'Next.js',
          'JavaScript',
          'Vite',
          'React',
          'CMS',
          'Content Management System',
        ],
        de: [
          'Übersetzung',
          'Lokalisierung',
          'Mehrsprachig',
          'SEO',
          'Internationalisierung',
          'i18n',
          'Webentwicklung',
          'Next.js',
          'JavaScript',
          'Vite',
          'React',
          'CMS',
          'Content-Management-System',
        ],
        it: [
          'Traduzione',
          'Localizzazione',
          'Multilingue',
          'SEO',
          'Internazionalizzazione',
          'i18n',
          'Sviluppo Web',
          'Next.js',
          'JavaScript',
          'Vite',
          'React',
          'CMS',
          'Sistema di gestione dei contenuti',
        ],
        ja: [
          '翻訳',
          'ローカリゼーション',
          '多言語',
          'SEO',
          '国際化',
          'i18n',
          'ウェブ開発',
          'Next.js',
          'JavaScript',
          'Vite',
          'React',
          'CMS',
          'コンテンツ管理システム',
        ],
        ko: [
          '번역',
          '현지화',
          '다국어',
          'SEO',
          '국제화',
          'i18n',
          '웹 개발',
          'Next.js',
          'JavaScript',
          'Vite',
          'React',
          'CMS',
          '콘텐츠 관리 시스템',
        ],
        zh: [
          '翻译',
          '本地化',
          '多语言',
          'SEO',
          '国际化',
          'i18n',
          '网页开发',
          'Next.js',
          'JavaScript',
          'Vite',
          'React',
          'CMS',
          '内容管理系统',
        ],
        pt: [
          'Tradução',
          'Localização',
          'Multilíngue',
          'SEO',
          'Internacionalização',
          'i18n',
          'Desenvolvimento Web',
          'Next.js',
          'JavaScript',
          'Vite',
          'React',
          'CMS',
          'Sistema de Gestão de Conteúdo',
        ],
        hi: [
          'अनुवाद',
          'स्थानीयकरण',
          'बहुभाषी',
          'एसईओ',
          'अंतर्राष्ट्रीयकरण',
          'i18n',
          'वेब विकास',
          'Next.js',
          'जावास्क्रिप्ट',
          'Vite',
          'React',
          'CMS',
          'सामग्री प्रबंधन प्रणाली',
        ],
        ar: [
          'ترجمة',
          'توطين',
          'متعدد اللغات',
          'SEO',
          'التدويل',
          'i18n',
          'تطوير الويب',
          'Next.js',
          'جافا سكريبت',
          'Vite',
          'React',
          'CMS',
          'نظام إدارة المحتوى',
        ],
        ru: [
          'перевод',
          'локализация',
          'многоязычный',
          'SEO',
          'интернационализация',
          'i18n',
          'веб-разработка',
          'Next.js',
          'JavaScript',
          'Vite',
          'React',
          'CMS',
          'Система управления контентом',
        ],
        tr: [
          'çeviri',
          'yerelleştirme',
          'çok dilli',
          'Uluslararasılaştırma',
          'i18n',
          'Web Geliştirme',
          'Next.js',
          'JavaScript',
          'Vite',
          'React',
          'CMS',
          'İçerik Yönetim Sistemi',
        ],
      }),
    },
  } satisfies Dictionary;

  it('should return Turkish content when Turkish locale is requested', () => {
    const result = getPerLocaleDictionary(dictionary, 'tr');

    expect(result.key).toBe('website-structured-data');
    expect(result.locale).toBe('tr');
    expect(result.content.keywords).toEqual([
      'çeviri',
      'yerelleştirme',
      'çok dilli',
      'Uluslararasılaştırma',
      'i18n',
      'Web Geliştirme',
      'Next.js',
      'JavaScript',
      'Vite',
      'React',
      'CMS',
      'İçerik Yönetim Sistemi',
    ]);
  });

  it('should return English content when English locale is requested', () => {
    const result = getPerLocaleDictionary(dictionary, 'en');

    expect(result.key).toBe('website-structured-data');
    expect(result.locale).toBe('en');
    expect(result.content.keywords).toEqual([
      'translation',
      'localization',
      'multilingual',
      'Internationalization',
      'i18n',
      'Web Development',
      'Next.js',
      'JavaScript',
      'Vite',
      'React',
      'CMS',
      'Content Management System',
    ]);
  });

  it('should return French content when French locale is requested', () => {
    const result = getPerLocaleDictionary(dictionary, 'fr');

    expect(result.key).toBe('website-structured-data');
    expect(result.locale).toBe('fr');
    expect(result.content.keywords).toEqual([
      'Traduction',
      'Localisation',
      'Multilingue',
      'SEO',
      'Internationalisation',
      'i18n',
      'Développement Web',
      'Next.js',
      'JavaScript',
      'Vite',
      'React',
      'CMS',
      'Content Management System',
    ]);
  });

  it('should fallback to English when requested locale is not available', () => {
    const result = getPerLocaleDictionary(dictionary, 'xx', 'en');

    expect(result.key).toBe('website-structured-data');
    expect(result.locale).toBe('xx');
    expect(result.content.keywords).toEqual([
      'translation',
      'localization',
      'multilingual',
      'Internationalization',
      'i18n',
      'Web Development',
      'Next.js',
      'JavaScript',
      'Vite',
      'React',
      'CMS',
      'Content Management System',
    ]);
  });

  it('should fallback to French when requested locale is not available and French is specified as fallback', () => {
    const result = getPerLocaleDictionary(dictionary, 'xx', 'fr');

    expect(result.key).toBe('website-structured-data');
    expect(result.locale).toBe('xx');
    expect(result.content.keywords).toEqual([
      'Traduction',
      'Localisation',
      'Multilingue',
      'SEO',
      'Internationalisation',
      'i18n',
      'Développement Web',
      'Next.js',
      'JavaScript',
      'Vite',
      'React',
      'CMS',
      'Content Management System',
    ]);
  });

  it('should return undefined content when locale and fallback are not available', () => {
    const result = getPerLocaleDictionary(dictionary, 'xx', 'yy');

    expect(result.key).toBe('website-structured-data');
    expect(result.content.keywords).toBeUndefined();
  });

  it('should fallback to English when locale exists but value is undefined', () => {
    const dictionaryWithUndefinedLocale = {
      key: 'test-undefined-locale',
      content: {
        title: t({
          en: 'test en',
          fr: 'test fr',
          es: undefined,
        }),
        group: {
          title: t({
            en: 'English group',
            fr: 'Groupe français',
            es: undefined,
          }),
          items: [
            t({
              en: 'Item en 1',
              fr: 'Item fr 1',
              es: undefined,
            }),
            t({
              en: 'Item en 2',
              fr: 'Item fr 2',
              es: undefined,
            }),
          ],
        },
      },
    } satisfies Dictionary;

    const result = getPerLocaleDictionary(
      dictionaryWithUndefinedLocale,
      Locales.SPANISH,
      Locales.ENGLISH
    );

    expect(result.key).toBe('test-undefined-locale');
    expect(result.locale).toBe(Locales.SPANISH);
    expect(result.content.title).toBe('test en');
    expect(result.content.group.title).toBe('English group');
    expect(result.content.group.items[0]).toBe('Item en 1');
    expect(result.content.group.items[1]).toBe('Item en 2');
  });

  it('should handle en-GB locale correctly', () => {
    const result = getPerLocaleDictionary(dictionary, 'en-GB');

    expect(result.key).toBe('website-structured-data');
    expect(result.locale).toBe('en-GB');
    expect(result.content.keywords).toEqual([
      'translation',
      'localisation',
      'multilingual',
      'Internationalization',
      'i18n',
      'Web Development',
      'Next.js',
      'JavaScript',
      'Vite',
      'React',
      'CMS',
      'Content Management System',
    ]);
  });

  it('should fallback to language subtag when locale variant is not available (en-GB -> en)', () => {
    const dictionaryWithOnlyBaseLocale = {
      key: 'test-subtag-fallback',
      content: {
        title: t({
          en: 'English content',
          fr: 'Contenu français',
        }),
      },
    } satisfies Dictionary;

    // Request en-GB, but only 'en' exists - should fallback to 'en' via subtag matching
    const result = getPerLocaleDictionary(
      dictionaryWithOnlyBaseLocale,
      'en-GB'
    );

    expect(result.key).toBe('test-subtag-fallback');
    expect(result.locale).toBe('en-GB');
    expect(result.content.title).toBe('English content');
  });

  it('should fallback to language subtag for fallback locale as well', () => {
    const dictionaryWithOnlyBaseLocale = {
      key: 'test-subtag-fallback-chain',
      content: {
        title: t({
          en: 'English content',
          fr: 'Contenu français',
        }),
      },
    } satisfies Dictionary;

    // Request 'de' (not available), fallback to 'en-GB' (not available), should resolve to 'en'
    const result = getPerLocaleDictionary(
      dictionaryWithOnlyBaseLocale,
      'de',
      'en-GB'
    );

    expect(result.key).toBe('test-subtag-fallback-chain');
    expect(result.locale).toBe('de');
    expect(result.content.title).toBe('English content');
  });

  it('should deep merge with fallback when locale has undefined nested values', () => {
    const dictionaryWithPartialLocale = {
      key: 'test-deep-merge-fallback',
      content: {
        nested: t({
          en: { url: { label: 'Go to URL' } },
          fr: { url: { label: undefined } },
        }),
      },
    } satisfies Dictionary;

    // Request 'fr' which exists but has undefined nested values - should merge with 'en' fallback
    const result = getPerLocaleDictionary(
      dictionaryWithPartialLocale,
      'fr',
      'en'
    );

    expect(result.key).toBe('test-deep-merge-fallback');
    expect(result.locale).toBe('fr');
    // The undefined label in fr should be filled from en fallback
    expect(result.content.nested).toEqual({ url: { label: 'Go to URL' } });
  });

  it('should preserve locale values when they exist and only fill undefined from fallback', () => {
    const dictionaryWithMixedContent = {
      key: 'test-mixed-content',
      content: {
        data: t({
          en: { title: 'English Title', description: 'English Description' },
          fr: { title: 'Titre Français', description: undefined },
        }),
      },
    } satisfies Dictionary;

    const result = getPerLocaleDictionary(
      dictionaryWithMixedContent,
      'fr',
      'en'
    );

    expect(result.key).toBe('test-mixed-content');
    expect(result.locale).toBe('fr');
    // title should stay French, description should fallback to English
    expect(result.content.data).toEqual({
      title: 'Titre Français',
      description: 'English Description',
    });
  });
});
