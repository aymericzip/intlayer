import { Button } from '@intlayer/design-system/button';
import { useDevice } from '@intlayer/design-system/hooks';
import { Check, Sparkles } from '@intlayer/design-system/icons';
import { cn } from '@intlayer/design-system/utils';
import { type FC, Fragment } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  type CellStatus,
  CHECKOUT_FIELDS,
  type CheckoutProgress,
  countCells,
  type FieldKey,
  getCell,
  PHONE_HIDDEN_FIELDS,
  PHONE_HIDDEN_LOCALE,
  SAMPLE_LOCALES,
  type SampleLocale,
} from './checkoutContent';
import { EditableValue } from './EditableValue';
import { TextCaret } from './TextCaret';

const ROW_GRID =
  'grid grid-cols-3 items-center md:grid-cols-[minmax(0,0.8fr)_repeat(4,minmax(0,1fr))]';

const LOCALE_NAMES: Record<SampleLocale, string> = {
  en: 'English',
  fr: 'Français',
  de: 'Deutsch',
  ja: '日本語',
};

/** Same markers as the grid of Studio: one shape per status. */
const StatusMarker: FC<{ status: CellStatus }> = ({ status }) => (
  <span className="flex size-4 shrink-0 items-center justify-center">
    {status === 'done' && <Check className="size-3.5" />}
    {status === 'ai' && <Sparkles className="size-3.5" />}
    {(status === 'missing' || status === 'edited') && (
      <span className="size-2.5 rounded-full border-2 border-warning" />
    )}
  </span>
);

type TranslationGridProps = {
  progress: CheckoutProgress;
  /** Cell being typed in. */
  editedCell?: { fieldKey: FieldKey; locale: SampleLocale };
  onChangeCell: (
    fieldKey: FieldKey,
    locale: SampleLocale,
    text: string
  ) => void;
  /** Fills the empty cells. */
  onFill: () => void;
};

/** Translation grid of Studio: one row per text, one column per language. */
export const TranslationGrid: FC<TranslationGridProps> = ({
  progress,
  editedCell,
  onChangeCell,
  onFill,
}) => {
  // Cells are too small to type in on a phone
  const { isMobile } = useDevice();
  const { missingLabel, filledLabel, emptyLabel, fillLabel } =
    useIntlayer('studio-story-ui');
  const missingCount = countCells('missing', progress);

  return (
    <div className="flex min-h-0 flex-1 flex-col px-3 md:px-6">
      <div className="flex h-14 shrink-0 items-center gap-4 md:h-16">
        <span className="hidden text-lg font-medium md:block">Checkout</span>
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
          <StatusMarker status="missing" />
          {missingLabel} {missingCount}
        </span>
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
          <StatusMarker status="ai" />
          {filledLabel} {countCells('ai', progress)}
        </span>
        <Button
          label={fillLabel.value}
          Icon={Sparkles}
          color="text"
          size="sm"
          onClick={onFill}
          disabled={missingCount === 0}
          className="ms-auto transition-opacity duration-300"
        >
          {fillLabel}
        </Button>
      </div>

      <div
        className={cn(ROW_GRID, 'border-b border-neutral/20 pb-2.5 text-xs')}
      >
        <span className="hidden md:block" />
        {SAMPLE_LOCALES.map((locale) => (
          <span
            key={locale}
            className={cn(
              'truncate px-2 text-muted-foreground',
              locale === PHONE_HIDDEN_LOCALE && 'max-md:hidden'
            )}
          >
            <span className="me-1.5 font-mono font-bold text-foreground uppercase">
              {locale}
            </span>
            {LOCALE_NAMES[locale]}
          </span>
        ))}
      </div>

      {CHECKOUT_FIELDS.map((field, fieldIndex) => {
        const group = 'group' in field ? field.group : undefined;
        const previousField = CHECKOUT_FIELDS[fieldIndex - 1];
        const isFirstOfGroup =
          group !== undefined &&
          !(
            previousField &&
            'group' in previousField &&
            previousField.group === group
          );

        return (
          <Fragment key={field.key}>
            {isFirstOfGroup && (
              <div className="mt-1.5 hidden rounded-lg bg-text/5 px-3 py-2 text-sm font-medium md:block">
                {group}
              </div>
            )}
            <div
              className={cn(
                ROW_GRID,
                PHONE_HIDDEN_FIELDS.includes(field.key) && 'max-md:hidden'
              )}
            >
              <span
                className={cn(
                  'hidden truncate px-3 text-muted-foreground md:block',
                  group && 'ps-8'
                )}
              >
                {field.label}
              </span>
              {SAMPLE_LOCALES.map((locale) => {
                const { text, status } = getCell(field.key, locale, progress);
                const isEdited =
                  editedCell?.fieldKey === field.key &&
                  editedCell.locale === locale;

                return (
                  <span
                    key={locale}
                    className={cn(
                      'flex h-10 min-w-0 items-center gap-2 rounded-lg px-2 transition-[background-color,box-shadow] duration-300 ring-inset',
                      !isMobile &&
                        'focus-within:bg-text/5 focus-within:ring-2 focus-within:ring-text/40 hover:bg-text/5',
                      isEdited && 'bg-text/5 ring-2 ring-text/40',
                      locale === PHONE_HIDDEN_LOCALE && 'max-md:hidden'
                    )}
                  >
                    <StatusMarker status={status} />
                    {isMobile ? (
                      <span
                        dir="auto"
                        className={cn(
                          'truncate',
                          status === 'missing' && 'text-muted-foreground italic'
                        )}
                      >
                        {status === 'missing' ? emptyLabel : text}
                        {isEdited && <TextCaret />}
                      </span>
                    ) : (
                      <EditableValue
                        label={`${field.label} (${LOCALE_NAMES[locale]})`}
                        value={text}
                        placeholder={emptyLabel.value}
                        onChange={(value) =>
                          onChangeCell(field.key, locale, value)
                        }
                        isTyping={isEdited}
                        className={cn(
                          status === 'ai' &&
                            'animate-in fade-in duration-300 motion-reduce:animate-none'
                        )}
                      />
                    )}
                  </span>
                );
              })}
            </div>
          </Fragment>
        );
      })}
    </div>
  );
};
