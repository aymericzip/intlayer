import type { Locale } from 'intlayer';

declare global {
  namespace App {
    interface Locals {
      /** Locale of the URL prefix, set by `hooks.server.ts`. */
      locale: Locale;
    }
  }
}

export {};
