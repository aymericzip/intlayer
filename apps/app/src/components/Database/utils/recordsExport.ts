import type { DatabaseRecordAPI } from '@intlayer/backend-contract/database';
import type { TableField } from '@intlayer/db/core';
import type { Locale } from '@intlayer/types/allLocales';

/** Escapes one CSV cell (RFC 4180). */
const toCsvCell = (value: unknown): string => {
  const text =
    value === undefined || value === null
      ? ''
      : typeof value === 'string'
        ? value
        : JSON.stringify(value);

  return /[",\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

/**
 * Builds a CSV of records: one column per top-level field, and one column
 * per locale for a translatable field (`title.fr`), so nothing is lost.
 *
 * @param records - Records read without locale.
 * @param fields - Top-level fields of the table.
 * @param locales - Locales of the project.
 */
export const recordsToCsv = (
  records: DatabaseRecordAPI[],
  fields: TableField[],
  locales: Locale[]
): string => {
  const columns = [
    { header: '_id', read: (record: DatabaseRecordAPI) => record._id },
    ...fields.flatMap((field) =>
      field.translatable
        ? locales.map((locale) => ({
            header: `${field.path}.${locale}`,
            read: (record: DatabaseRecordAPI) =>
              (
                record.data[field.path] as
                  | Partial<Record<Locale, unknown>>
                  | undefined
              )?.[locale],
          }))
        : [
            {
              header: field.path,
              read: (record: DatabaseRecordAPI) => record.data[field.path],
            },
          ]
    ),
    {
      header: '_createdAt',
      read: (record: DatabaseRecordAPI) => record.createdAt,
    },
    {
      header: '_updatedAt',
      read: (record: DatabaseRecordAPI) => record.updatedAt,
    },
  ];

  return [
    columns.map((column) => toCsvCell(column.header)).join(','),
    ...records.map((record) =>
      columns.map((column) => toCsvCell(column.read(record))).join(',')
    ),
  ].join('\n');
};

/**
 * Builds the JSON export: content, source locale and translation states.
 *
 * @param records - Records read without locale.
 */
export const recordsToJson = (records: DatabaseRecordAPI[]): string =>
  JSON.stringify(
    records.map(({ _id, data, sourceLocale, translations }) => ({
      _id,
      sourceLocale,
      data,
      ...(translations ? { translations } : {}),
    })),
    null,
    2
  );

/**
 * Downloads a text file in the browser.
 *
 * @param fileName - Name proposed to the user.
 * @param content - Text of the file.
 * @param mimeType - Type of the file.
 */
export const downloadTextFile = (
  fileName: string,
  content: string,
  mimeType: string
): void => {
  const url = URL.createObjectURL(new Blob([content], { type: mimeType }));
  const link = document.createElement('a');

  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
};
