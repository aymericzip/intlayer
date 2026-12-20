import type { InitContentRule } from './contentRuleConfig';
import type { CompatSyncConfig } from './packageManager';

/**
 * How content declarations are organized in the project:
 * - `multilingual` — `./{fileName}.content.{ts,json}` next to the component,
 *   every locale in the same file.
 * - `per-locale` — `./{fileName}.{locale}.content.{ts,json}` next to the
 *   component, one file per locale.
 * - `centralized` — a single `/locales/{locale}.{json,po}` catalog per locale.
 * - `namespaces` — `/locales/{locale}/{namespace}.{json,po}` catalogs.
 */
export type ContentLayout =
  | 'multilingual'
  | 'per-locale'
  | 'centralized'
  | 'namespaces';

/** File format of the content declarations / catalogs. */
export type ContentFormat = 'ts' | 'json' | 'po';

/**
 * Message syntax of a JSON catalog (plurals, interpolation…), written to the
 * `format` of the content rule. Ordered as offered, the first one being the default.
 */
export const CATALOG_MESSAGE_FORMATS = [
  'icu',
  'i18next',
  'vue-i18n',
  'intlayer',
] as const;

/** Message syntax of a JSON catalog. */
export type CatalogMessageFormat = (typeof CATALOG_MESSAGE_FORMATS)[number];

/** Formats accepted by each content layout, the first one being the default. */
export const CONTENT_FORMATS_BY_LAYOUT: Record<
  ContentLayout,
  readonly ContentFormat[]
> = {
  multilingual: ['ts', 'json'],
  'per-locale': ['ts', 'json'],
  centralized: ['json', 'po'],
  namespaces: ['json', 'po'],
};

/** Configuration changes implied by a content layout. */
export type ContentLayoutSetup = {
  /**
   * Content rule of the components, for layouts based on `.content` files.
   * Absent when the fallback rule already writes there.
   */
  contentRule?: InitContentRule;
  /** Catalogs to read, for layouts based on plain catalogs. */
  syncConfig?: CompatSyncConfig;
};

/**
 * Resolves the configuration changes for a content layout and format. A format
 * the layout does not accept falls back to the layout default. The message
 * format only applies to JSON catalogs (centralized / namespaces).
 */
export const getContentLayoutSetup = (
  layout: ContentLayout,
  format?: ContentFormat,
  messageFormat: CatalogMessageFormat = CATALOG_MESSAGE_FORMATS[0]
): ContentLayoutSetup => {
  const acceptedFormats = CONTENT_FORMATS_BY_LAYOUT[layout];
  const resolvedFormat =
    format && acceptedFormats.includes(format) ? format : acceptedFormats[0];

  switch (layout) {
    case 'multilingual':
      // The fallback rule writes `.content.ts` in a TypeScript project
      return resolvedFormat === 'ts'
        ? {}
        : {
            contentRule: {
              code: '**/*',
              content: `./{{fileName}}.content.${resolvedFormat}`,
            },
          };
    case 'per-locale':
      return {
        contentRule: {
          code: '**/*',
          content: `./{{fileName}}.{{locale}}.content.${resolvedFormat}`,
        },
      };
    case 'centralized':
      return {
        syncConfig: {
          plugin: resolvedFormat === 'po' ? 'po' : 'json',
          format: messageFormat,
          sourceTemplate: `./locales/\${locale}.${resolvedFormat}`,
          // One file per locale whose first-level keys are namespaces.
          splitKeys: resolvedFormat !== 'po',
        },
      };
    case 'namespaces':
      return {
        syncConfig: {
          plugin: resolvedFormat === 'po' ? 'po' : 'json',
          format: messageFormat,
          sourceTemplate: `./locales/\${locale}/\${key}.${resolvedFormat}`,
        },
      };
  }
};
