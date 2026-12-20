import type { isSafeLanguageCode as UpstreamIsSafeLanguageCode } from 'i18next';

/** Names that would reach `Object.prototype` when used as a store key. */
const PROTOTYPE_KEYS = ['__proto__', 'constructor', 'prototype'];

/**
 * Whether a language code is safe to use as a path segment or object key:
 * 1-128 of `A-Z a-z 0-9 _ @ . -`, no `..`, no prototype key.
 */
export const isSafeLanguageCode: typeof UpstreamIsSafeLanguageCode = (code) =>
  typeof code === 'string' &&
  /^[A-Za-z0-9_@.-]{1,128}$/.test(code) &&
  !code.includes('..') &&
  !PROTOTYPE_KEYS.includes(code);
