import type { DatabaseRecordAPI } from '@intlayer/backend-contract/database';
import type { Locale } from '@intlayer/types/allLocales';
import { createContext, useContext } from 'react';
import type { FieldLockReason } from '../utils/databaseAccess';
import type { TranslatableEditPreview } from '../utils/translationPreview';
import type { RecordIssues } from '../utils/validateRecordData';

/** What every field control of a record form reads. */
export type RecordFormContextValue = {
  table: string;
  /** Issues by field path (UI-31). */
  issues: RecordIssues;
  locales: Locale[];
  sourceLocale: Locale;
  /** Language selected in the records grid. */
  preferredLocale?: Locale;
  /** Locale of the interface, for the names of referenced records. */
  displayLocale: Locale;
  /** Translation states of the base record or of the variant edited. */
  translations: DatabaseRecordAPI['translations'];
  /** Statuses after save, per translatable field path (UI-33, UI-34). */
  previews: Record<string, TranslatableEditPreview>;
  /** Why a value cannot be edited, `null` when it can (UI-37, UI-82). */
  getLockReason: (input: {
    translatable: boolean;
    locale?: Locale;
  }) => FieldLockReason | null;
  /**
   * Fills with AI the missing values of the record, of one field or of some
   * locales, as in the dictionary editor; absent on new records.
   */
  onFillWithAI?: (input: { path?: string; locales?: Locale[] }) => void;
  /** Whether an AI fill is running. */
  isFillingWithAI?: boolean;
  /** Whether the whole form is read-only (migration, no permission). */
  isReadOnly: boolean;
};

export const RecordFormContext = createContext<RecordFormContextValue | null>(
  null
);

/** Reads the context of the record form. */
export const useRecordFormContext = (): RecordFormContextValue => {
  const context = useContext(RecordFormContext);

  if (!context) {
    throw new Error('useRecordFormContext must be used inside a record form');
  }

  return context;
};
