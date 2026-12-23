import type { Locale } from '@intlayer/types/allLocales';
import { Fragment, type ReactNode } from 'react';

/** Locales the emails are translated into. */
export const emailLocales = [
  'en',
  'en-GB',
  'fr',
  'es',
  'ru',
  'ja',
  'ko',
  'zh',
  'de',
  'ar',
  'it',
  'pt',
  'hi',
  'tr',
  'pl',
  'id',
  'vi',
  'uk',
  'he-IL',
] as const;

export type EmailLocale = (typeof emailLocales)[number];

/** Locale the copy is written in: English when the locale has no translation. */
export const resolveEmailLocale = (locale?: Locale): EmailLocale =>
  emailLocales.find((emailLocale) => emailLocale === locale) ?? 'en';

/** Copy per locale, English when a locale has no translation. */
export type PartialLocaleCopies<Copy> = { en: Copy } & Partial<
  Record<EmailLocale, Copy>
>;

/**
 * Copy of the recipient locale, English when the locale has no translation.
 *
 * @param localeCopies - Copy per email locale.
 * @param locale - The recipient locale.
 */
export const resolveLocaleCopy = <Copy,>(
  localeCopies: PartialLocaleCopies<Copy>,
  locale?: Locale
): Copy => localeCopies[locale as EmailLocale] ?? localeCopies.en;

/** Replaces each `{name}` placeholder with its value. */
export const fillPlaceholders = (
  template: string,
  values: Record<string, string>
): string =>
  template.replace(/\{(\w+)\}/g, (placeholder, name: string) =>
    name in values ? values[name] : placeholder
  );

/** Value of each `{name}` placeholder of a rich copy. */
export type CopyValues = Record<string, ReactNode>;

/**
 * Renders a copy: `**text**` in bold, and each `{name}` placeholder replaced
 * with its value. Values are never parsed, so user input stays plain text.
 *
 * @param template - The localized copy.
 * @param values - Value of the placeholders.
 */
export const renderCopy = (
  template: string,
  values: CopyValues = {}
): ReactNode =>
  template.split(/(\*\*.+?\*\*|\{\w+\})/).map((part, index) => {
    if (index % 2 === 0) return part;

    if (part.startsWith('**')) {
      return (
        // oxlint-disable-next-line react/no-array-index-key -- static template
        <strong key={index}>{renderCopy(part.slice(2, -2), values)}</strong>
      );
    }

    const name = part.slice(1, -1);

    return (
      // oxlint-disable-next-line react/no-array-index-key -- static template
      <Fragment key={index}>{name in values ? values[name] : part}</Fragment>
    );
  });

/** Long date in the recipient locale, UTC so every reader sees one instant. */
export const formatEmailDate = (date: Date | string, locale?: Locale): string =>
  `${new Intl.DateTimeFormat(locale ?? 'en', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'UTC',
  }).format(new Date(date))} UTC`;

/** Lines every transactional email shares; each email can override them. */
type SharedCopy = {
  /** Supports the `{username}` placeholder. */
  greeting: string;
  /** Introduces the raw URL of the button. */
  copyLink: string;
};

export type TransactionalCopy = SharedCopy & {
  subject: string;
  /** Text shown next to the subject in the inbox. */
  preview: string;
};

/** Copy of a transactional email per locale. The preview is the subject by default. */
export type TransactionalCopies<Copy> = Record<
  EmailLocale,
  Copy & { subject: string } & Partial<TransactionalCopy>
>;

const sharedCopies: Record<EmailLocale, SharedCopy> = {
  en: {
    greeting: 'Hello {username},',
    copyLink: 'or copy and paste this URL into your browser:',
  },
  fr: {
    greeting: 'Bonjour {username},',
    copyLink: 'ou copiez et collez cette URL dans votre navigateur :',
  },
  es: {
    greeting: 'Hola {username},',
    copyLink: 'o copia y pega esta URL en tu navegador:',
  },
  ru: {
    greeting: 'Здравствуйте, {username},',
    copyLink: 'или скопируйте и вставьте этот URL в ваш браузер:',
  },
  ja: {
    greeting: '{username}様、こんにちは。',
    copyLink: 'または、以下のURLをブラウザにコピー＆ペーストしてください：',
  },
  ko: {
    greeting: '안녕하세요 {username}님,',
    copyLink: '또는 다음 URL을 브라우저에 복사하여 붙여넣으세요:',
  },
  zh: {
    greeting: '{username}，您好！',
    copyLink: '或者将此 URL 复制并粘贴到您的浏览器中：',
  },
  de: {
    greeting: 'Hallo {username},',
    copyLink: 'oder kopieren Sie diese URL in Ihren Browser:',
  },
  ar: {
    greeting: 'أهلاً {username}،',
    copyLink: 'أو قم بنسخ ولصق هذا الرابط في متصفحك:',
  },
  it: {
    greeting: 'Ciao {username},',
    copyLink: 'o copia e incolla questo URL nel tuo browser:',
  },
  'en-GB': {
    greeting: 'Hello {username},',
    copyLink: 'or copy and paste this URL into your browser:',
  },
  pt: {
    greeting: 'Olá {username},',
    copyLink: 'ou copie e cole esta URL no seu navegador:',
  },
  hi: {
    greeting: 'नमस्ते {username},',
    copyLink: 'या इस URL को कॉपी करके अपने ब्राउज़र में पेस्ट करें:',
  },
  tr: {
    greeting: 'Merhaba {username},',
    copyLink: "veya bu URL'yi kopyalayıp tarayıcınıza yapıştırın:",
  },
  pl: {
    greeting: 'Witaj {username},',
    copyLink: 'lub skopiuj i wklej ten adres URL do przeglądarki:',
  },
  id: {
    greeting: 'Halo {username},',
    copyLink: 'atau salin dan tempel URL ini ke browser Anda:',
  },
  vi: {
    greeting: 'Xin chào {username},',
    copyLink: 'hoặc sao chép và dán URL này vào trình duyệt của bạn:',
  },
  uk: {
    greeting: 'Вітаємо, {username},',
    copyLink: 'або скопіюйте та вставте цю URL-адресу у ваш браузер:',
  },
  'he-IL': {
    greeting: 'שלום {username},',
    copyLink: 'או העתיקו והדביקו את כתובת ה-URL הזו בדפדפן:',
  },
};

/**
 * Copy of a transactional email completed with the lines shared by all of them.
 *
 * @param localeCopies - Copy of the email per locale.
 * @param locale - The recipient locale.
 */
export const resolveTransactionalCopy = <Copy,>(
  localeCopies: TransactionalCopies<Copy>,
  locale?: Locale
): Copy & TransactionalCopy => {
  const copy = resolveLocaleCopy(localeCopies, locale);

  return {
    ...resolveLocaleCopy(sharedCopies, locale),
    preview: copy.subject,
    ...copy,
  };
};
