import { getHTMLTextDir, getLocaleName } from '@intlayer/core/localization';
import { isPlainObject } from '@intlayer/db/core';
import { useLocaleSwitcherContent } from '@intlayer/design-system/locale-switcher-content-drop-down';
import type { Locale } from '@intlayer/types/allLocales';
import { type FC, type ReactNode, useId } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { AIFillButton } from '../AIFillButton';
import {
  type DisplayedTranslationStatus,
  TranslationStatusBadge,
} from '../TranslationStatusBadge';
import type { FormFieldDescriptor } from '../utils/formFields';
import { LockIndicator, ValueControl } from './FieldControl';
import { FieldIssueMessage } from './FieldIssueMessage';
import { FieldRow } from './FieldRow';
import { useRecordFormContext } from './RecordFormContext';

type TranslatableFieldControlProps = {
  field: FormFieldDescriptor;
  path: string;
  value: unknown;
  onChange: (value: unknown) => void;
  headerAction?: ReactNode;
  expanded?: boolean;
};

/**
 * Translatable field: one editor per locale picked in the locale switcher of
 * the form, as in the dictionary editor, each with its status; the source
 * locale is marked (UI-32). Editing a locale shows its status after the
 * save at once (UI-33). Missing values of the shown locales are filled with
 * AI from the field header, as in the dictionary editor.
 */
export const TranslatableFieldControl: FC<TranslatableFieldControlProps> = ({
  field,
  path,
  value,
  onChange,
  headerAction,
  expanded,
}) => {
  const {
    locales,
    sourceLocale,
    translations,
    previews,
    issues,
    getLockReason,
    onFillWithAI,
    isFillingWithAI,
    isReadOnly,
  } = useRecordFormContext();
  const { translatableField } = useIntlayer('database-record-form');
  const { locale: interfaceLocale } = useLocale();
  const { selectedLocales } = useLocaleSwitcherContent();
  // Order of the locale switcher, so that reordering it reorders the editors
  const visibleLocales = selectedLocales.filter(
    (selected): selected is Locale =>
      locales.some((locale) => locale === selected)
  );
  const displayedLocales = visibleLocales.length
    ? visibleLocales
    : [sourceLocale];
  const issueId = useId();
  const values = isPlainObject(value) ? value : {};
  const preview = previews[path];
  const savedStates = translations?.[path];

  const getStatus = (locale: Locale): DisplayedTranslationStatus => {
    const status = preview?.statuses[locale] ?? savedStates?.[locale]?.status;

    if (status) return status;

    return values[locale] === undefined || values[locale] === ''
      ? 'missing'
      : locale === sourceLocale
        ? 'source'
        : 'manual';
  };

  const issue = issues[path];
  const localeLabel = (locale: Locale) => (
    <>
      <span className="text-xs">{getLocaleName(locale, interfaceLocale)}</span>
      {locale === sourceLocale && (
        <span className="sr-only">{translatableField.source}</span>
      )}
      <TranslationStatusBadge status={getStatus(locale)} />
    </>
  );

  // Missing values of the shown locales, filled like a dictionary field
  const missingLocales = displayedLocales.filter(
    (locale) =>
      locale !== sourceLocale &&
      ['missing', 'failed'].includes(getStatus(locale)) &&
      getLockReason({ translatable: true, locale }) === null
  );
  const fillAction = onFillWithAI && missingLocales.length > 0 && (
    <AIFillButton
      label={translatableField.fillWithAI.value}
      hint={translatableField.fillWithAI.value}
      disabled={isReadOnly}
      isLoading={isFillingWithAI}
      onClick={() => onFillWithAI({ path, locales: missingLocales })}
    />
  );

  const renderEditor = (locale: Locale) => {
    const lockReason = getLockReason({ translatable: true, locale });
    const isLocked = isReadOnly || lockReason !== null;
    return (
      <div key={locale} className="flex min-w-0 flex-col gap-2">
        <div className="flex min-h-8 items-center gap-2 text-sm">
          {localeLabel(locale)}
          {lockReason && <LockIndicator reason={lockReason} />}
        </div>
        <div dir={getHTMLTextDir(locale)}>
          <ValueControl
            key={locale}
            control={field.control}
            value={values[locale]}
            onChange={(localeValue) =>
              onChange({ ...values, [locale]: localeValue })
            }
            path={path}
            label={`${field.name} (${locale})`}
            isLocked={isLocked}
            required={field.required && locale === sourceLocale}
            describedBy={issue ? issueId : undefined}
          />
        </div>
      </div>
    );
  };

  return (
    <FieldRow
      field={field}
      expanded={expanded}
      headerAction={
        <div className="ms-auto flex items-center gap-1">
          {fillAction}
          {headerAction}
        </div>
      }
    >
      {expanded ? (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,24rem),1fr))] gap-5 [&_textarea]:min-h-56">
          {displayedLocales.map(renderEditor)}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {displayedLocales.map(renderEditor)}
        </div>
      )}
      <FieldIssueMessage id={issueId} issue={issue} />
    </FieldRow>
  );
};
