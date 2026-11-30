'use client';

/**
 * `next-i18next/icu` registers i18next-icu on the client provider. With
 * intlayer, the message format is set at build time (`syncJSON({ format:
 * 'icu' })`), so this is the plain `I18nProvider`.
 */
export { I18nProvider } from '../client/I18nProvider';
