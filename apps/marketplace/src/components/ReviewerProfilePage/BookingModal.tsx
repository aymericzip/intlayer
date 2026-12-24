import { useGetDictionaries } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { FormButton } from '@intlayer/design-system/form';
import { Checkbox } from '@intlayer/design-system/input';
import { Loader } from '@intlayer/design-system/loader';
import { Modal, ModalActions } from '@intlayer/design-system/modal';
import { App_ReviewerMarketplace_Dashboard_Mission_Path } from '@intlayer/design-system/routes';
import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import { AutoSizedTextArea } from '@intlayer/design-system/text-area';
import { useNavigate } from '@tanstack/react-router';
import { Plus, X } from 'lucide-react';
import { type FC, useEffect, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import type {
  ResponseData,
  ReviewerProfileAPI,
  TranslationMissionAPI,
} from '#/types/reviewer';
import { LocalePicker } from '#components/LocalePicker';
import { useCreateMission, useEstimateMission } from '#hooks/useReviewerAPI';

type BookingModalProps = {
  reviewer: ReviewerProfileAPI;
  isOpen: boolean;
  onClose: () => void;
};

/** Translation missions collect locales + dictionaries; "other" missions (SEO,
 * content review…) are scoped and priced through the mission chat. */
type MissionType = 'translation' | 'other';

export const BookingModal: FC<BookingModalProps> = ({
  reviewer,
  isOpen,
  onClose,
}) => {
  const content = useIntlayer('booking-modal');

  const [missionType, setMissionType] = useState<MissionType>('translation');
  const [selectedDictIds, setSelectedDictIds] = useState<string[]>([]);
  const [sourceLocale, setSourceLocale] = useState('en');
  const [targetLocales, setTargetLocales] = useState<string[]>(['fr']);
  const [notes, setNotes] = useState('');

  const navigate = useNavigate();
  const { data: dictsData, isLoading: dictsLoading } = useGetDictionaries();
  const { mutate: createMutation, isPending: sending } = useCreateMission();
  const {
    mutate: estimate,
    data: estimateData,
    reset: resetEstimate,
  } = useEstimateMission();

  const dictionaries = dictsData?.data ?? [];
  const isTranslation = missionType === 'translation';

  // Live cost estimate — recomputed whenever the selected dictionaries or the
  // source locale change on a translation mission.
  useEffect(() => {
    if (!isTranslation || selectedDictIds.length === 0) {
      resetEstimate();
      return;
    }
    estimate({
      dictionaryIds: selectedDictIds,
      sourceLocale,
      pricePerHour: reviewer.pricePerHour,
    });
  }, [
    isTranslation,
    selectedDictIds,
    sourceLocale,
    reviewer.pricePerHour,
    estimate,
    resetEstimate,
  ]);

  const estimateResult = estimateData?.data ?? null;

  const toggleDict = (id: string) =>
    setSelectedDictIds((prev) =>
      prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id]
    );

  const addTargetLocale = () => setTargetLocales((prev) => [...prev, 'en']);
  const removeTargetLocale = (index: number) =>
    setTargetLocales((prev) => prev.filter((_, i) => i !== index));
  const updateTargetLocale = (index: number, locale: string) =>
    setTargetLocales((prev) => prev.map((l, i) => (i === index ? locale : l)));

  const handleSend = () => {
    createMutation(
      {
        reviewerId: reviewer.id,
        dictionaryIds: isTranslation ? selectedDictIds : [],
        sourceLocale: isTranslation ? sourceLocale : undefined,
        targetLocales: isTranslation ? targetLocales : [],
        notes,
      },
      {
        onSuccess: (data: ResponseData<TranslationMissionAPI>) => {
          const missionId = data?.data?.id;
          if (missionId) {
            navigate({
              to: App_ReviewerMarketplace_Dashboard_Mission_Path as any,
              params: { missionId } as any,
            });
          }
          onClose();
        },
      }
    );
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={content.title}
      description={content.subtitle}
      size="lg"
      padding="md"
    >
      <div className="flex flex-col gap-6">
        {/* Mission type */}
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium">
            {content.missionTypeLabel}
          </span>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['translation', content.missionTypeTranslation],
                ['other', content.missionTypeOther],
              ] as const
            ).map(([type, label]) => (
              <Button
                key={type}
                type="button"
                variant={missionType === type ? 'default' : 'outline'}
                color="text"
                size="sm"
                label={label.value}
                onClick={() => setMissionType(type)}
              >
                {label}
              </Button>
            ))}
          </div>
        </div>

        {isTranslation && (
          <>
            <div className="flex w-full flex-row flex-wrap justify-around gap-3">
              {/* Source language */}
              <div className="flex flex-col gap-2">
                <label htmlFor="sourceLocale" className="text-sm font-medium">
                  {content.sourceLocaleLabel}
                </label>
                <LocalePicker
                  identifier="sourceLocale"
                  value={sourceLocale}
                  onChange={setSourceLocale}
                />
              </div>
              <span className="flex-y-1 my-auto flex h-full items-center">
                →
              </span>
              {/* Target languages */}
              <div className="flex flex-col gap-2">
                <span className="text-sm font-medium">
                  {content.targetLocalesLabel}
                </span>
                <div className="flex flex-col gap-2">
                  {targetLocales.map((locale, index) => (
                    <div
                      key={`locale-${String(index)}`}
                      className="flex items-center gap-2"
                    >
                      <div className="flex-1">
                        <LocalePicker
                          identifier={`targetLocale-${index}`}
                          value={locale}
                          onChange={(l) => updateTargetLocale(index, l)}
                        />
                      </div>
                      {targetLocales.length > 1 && (
                        <Button
                          variant="hoverable"
                          color="text"
                          size="sm"
                          label={content.removeLanguage.value}
                          onClick={() => removeTargetLocale(index)}
                        >
                          <X size={14} />
                        </Button>
                      )}
                    </div>
                  ))}
                  <Button
                    variant="hoverable"
                    color="text"
                    size="sm"
                    label={content.addLanguage.value}
                    onClick={addTargetLocale}
                    className="self-start"
                    Icon={Plus}
                  >
                    {content.addLanguage}
                  </Button>
                </div>
              </div>
            </div>

            {/* Dictionaries (optional context for reviewer) */}
            <div className="flex flex-col gap-2">
              <span className="w-full text-sm font-medium">
                {content.selectDictionariesLabel}
              </span>

              {dictsLoading ? (
                <Loader />
              ) : dictionaries.length === 0 ? (
                <p className="text-sm text-neutral">
                  {content.noDictionariesFound}
                </p>
              ) : (
                <Container
                  background="none"
                  border
                  borderColor="card"
                  roundedSize="xl"
                  className="overflow-hidden"
                >
                  <ScrollFade className="flex max-h-48 flex-col gap-3 px-4 py-3">
                    {dictionaries.length > 0 && (
                      <Checkbox
                        id="dict-select-all"
                        name="dict-select-all"
                        size="sm"
                        color="text"
                        checked={selectedDictIds.length === dictionaries.length}
                        onChange={() =>
                          setSelectedDictIds(
                            selectedDictIds.length === dictionaries.length
                              ? []
                              : dictionaries.map(
                                  (dictionary: any) => dictionary.id
                                )
                          )
                        }
                        label={content.selectAll.value}
                        labelClassName="font-normal px-2 py-1"
                      />
                    )}
                    {dictionaries.map((dictionary: any) => (
                      <Checkbox
                        key={dictionary.id}
                        id={`dict-${dictionary.id}`}
                        name={`dict-${dictionary.id}`}
                        size="sm"
                        color="text"
                        checked={selectedDictIds.includes(dictionary.id)}
                        onChange={() => toggleDict(dictionary.id)}
                        label={dictionary.key}
                        labelClassName="font-normal px-2 py-1"
                      />
                    ))}
                  </ScrollFade>
                </Container>
              )}
            </div>

            {/* Live cost estimate */}
            {estimateResult && estimateResult.wordCount > 0 && (
              <Container
                border
                borderColor="neutral"
                roundedSize="xl"
                padding="md"
                className="flex items-baseline justify-between gap-3"
              >
                <div className="flex flex-col">
                  <span className="text-sm font-medium">
                    {content.estimateTitle}
                  </span>
                  <span className="text-xs text-neutral">
                    {estimateResult.wordCount.toLocaleString()}{' '}
                    {content.estimateWords} ·{' '}
                    {estimateResult.estimatedHours.toFixed(1)}{' '}
                    {content.estimateHours}
                  </span>
                </div>
                <span className="text-xl font-bold">
                  ${(estimateResult.totalPrice / 100).toFixed(2)}
                </span>
              </Container>
            )}
          </>
        )}

        {!isTranslation && (
          <p className="rounded-xl border border-neutral/20 bg-neutral/5 px-3 py-2 text-sm text-neutral">
            {content.estimateAgreedInChat}
          </p>
        )}

        {/* Message to reviewer */}
        <div className="flex flex-col gap-2">
          <label htmlFor="booking-notes" className="text-sm font-medium">
            {content.notesLabel}
          </label>
          <AutoSizedTextArea
            id="booking-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            placeholder={content.notesPlaceholder.value}
            className="w-full rounded-md border border-border bg-background px-3 py-1.5 text-sm"
          />
        </div>

        <ModalActions className="mt-0">
          <FormButton
            type="submit"
            color="text"
            label={content.sendButton(sending).value}
            disabled={
              sending ||
              (isTranslation && (!sourceLocale || targetLocales.length === 0))
            }
            isLoading={sending}
            onClick={handleSend}
          >
            {content.sendButton(sending)}
          </FormButton>
        </ModalActions>
      </div>
    </Modal>
  );
};
