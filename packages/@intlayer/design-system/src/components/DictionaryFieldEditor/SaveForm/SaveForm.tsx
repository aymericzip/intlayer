'use client';

import {
  useAuth,
  useBearerAuth,
  useDeleteDictionary,
  useSession,
} from '@api/index';
import { ConfirmModal } from '@components/ConfirmModal';
import { FormButton } from '@components/Form';
import {
  ArrowUpFromLine,
  FileDown,
  RotateCcw,
  Save,
  Trash2 as Trash,
} from '@components/Icons';
import { useConfiguration, useEditedContent } from '@editor/index';
import type { DictionaryAPI as DistantDictionary } from '@intlayer/backend-contract/dictionary';
import type { Dictionary } from '@intlayer/types/dictionary';
import { cn } from '@utils/cn';
import {
  type DetailedHTMLProps,
  type FC,
  type FormHTMLAttributes,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  type ChangeSetEntry,
  computeChangeSet,
} from '../ContentGrid/changeSet';
import { ChangeSetPopover } from '../ContentGrid/ChangeSetPopover';
import { flattenContentRows } from '../ContentGrid/flattenContentRows';
import { useOptionalContentGrid } from '../ContentGrid/useOptionalContentGrid';
import { getCanSaveDictionary, getDictionaryAccess } from '../dictionaryAccess';
import { isDictionaryEdited, mergeDictionaryEdits } from './dictionaryEdits';
import { useDictionarySave } from './useDictionarySave';

/** Stable empty change set, so memoized consumers skip re-rendering. */
const EMPTY_CHANGE_SET: ChangeSetEntry[] = [];

/**
 * Stacked in a narrow container, such as the resizable drawer of the visual
 * editor, and in a row once it is wide enough.
 */
const ACTION_BUTTON_CLASS_NAME = 'w-full @xl:w-auto';

type DictionaryDetailsProps = {
  dictionary: Dictionary;
  mode: ('local' | 'remote')[];
  onDelete?: () => void;
  /** Called with the dictionary as saved. */
  onSave?: (savedDictionary: Dictionary) => void;
} & DetailedHTMLProps<FormHTMLAttributes<HTMLFormElement>, HTMLFormElement>;

export const SaveForm: FC<DictionaryDetailsProps> = ({
  dictionary,
  mode,
  className,
  onDelete,
  onSave,
  ...props
}) => {
  const [isFormatAlertModalOpen, setIsFormatAlertModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const { mutate: deleteDictionary, isPending: isDeleting } =
    useDeleteDictionary();
  const {
    saveDictionary,
    isPushing,
    isWriting,
    isSaving: isLoading,
  } = useDictionarySave();

  const { editedContent, restoreEditedContent } = useEditedContent();
  const {
    deleteButton,
    discardButton,
    saveButton,
    publishButton,
    saveToFileButton,
    writesTo,
    changesNotAllowed,
    confirmation,
  } = useIntlayer('save-dictionary-details');
  // Absent when the form is rendered outside the dictionary editor
  const contentGrid = useOptionalContentGrid();
  const configuration = useConfiguration();
  const editedDictionary = editedContent?.[dictionary.localId!];

  // Outside the grid (e.g. a drawer footer), the changes are computed here
  const standaloneChangeSet = useMemo(() => {
    if (contentGrid || !editedDictionary) return EMPTY_CHANGE_SET;

    const locales = (configuration?.internationalization?.locales ?? []).map(
      String
    );
    const flattenOptions = {
      locales,
      sourceLocale: String(
        configuration?.internationalization?.defaultLocale ?? locales[0] ?? 'en'
      ),
    };

    return computeChangeSet(
      flattenContentRows(dictionary.content, flattenOptions),
      flattenContentRows(
        editedDictionary.content ?? dictionary.content,
        flattenOptions
      )
    );
  }, [contentGrid, editedDictionary, dictionary.content, configuration]);

  const changeSet = contentGrid?.changeSet ?? standaloneChangeSet;
  const changeCount = changeSet.length;
  const { isAuthenticated } = useAuth();
  const { session } = useSession();
  const bearerAuth = useBearerAuth();
  // Push requested while signed out, sent once the sign-in lands
  const [isPushAwaitingLogin, setIsPushAwaitingLogin] = useState(false);

  // A bearer token carries no permission list: the backend enforces it
  const hasBearerToken = Boolean(bearerAuth?.accessToken);

  const canLoginToPush =
    mode.includes('remote') && !isAuthenticated && Boolean(bearerAuth?.login);

  // Serializing a large dictionary is costly: only redo it when either changes
  const isEdited = useMemo(
    () => isDictionaryEdited(editedDictionary, dictionary),
    [editedDictionary, dictionary]
  );

  const isDistantDictionary =
    typeof (dictionary as unknown as DistantDictionary)?.id !== 'undefined';

  const access = useMemo(() => getDictionaryAccess(session), [session]);
  const hasDictionaryDeletePermission = session
    ? access.canDelete
    : hasBearerToken;
  const canSaveDictionary = useMemo(
    () =>
      session
        ? getCanSaveDictionary(
            access,
            isDistantDictionary ? dictionary : undefined,
            mergeDictionaryEdits(dictionary, editedDictionary ?? dictionary)
          )
        : hasBearerToken,
    [
      session,
      access,
      hasBearerToken,
      isDistantDictionary,
      dictionary,
      editedDictionary,
    ]
  );

  const getDictionaryToSave = () =>
    mergeDictionaryEdits(dictionary, editedDictionary ?? dictionary);

  const handleSaveDictionaryConfirmation = async () => {
    if (!editedDictionary) return;

    const dictionaryToSave = getDictionaryToSave();
    const isSaved = await saveDictionary(dictionaryToSave, 'local');

    if (!isSaved) return;

    setIsFormatAlertModalOpen(false);
    onSave?.(dictionaryToSave);
  };

  const handlePushDictionary = async () => {
    const dictionaryToSave = getDictionaryToSave();
    const isSaved = await saveDictionary(dictionaryToSave, 'remote');

    if (isSaved) onSave?.(dictionaryToSave);
  };

  const handleLoginToPush = () => {
    setIsPushAwaitingLogin(true);
    bearerAuth?.login?.();
  };

  const isLoggingIn = Boolean(bearerAuth?.isLoggingIn);

  useEffect(() => {
    if (!isPushAwaitingLogin) return;

    if (isAuthenticated) {
      setIsPushAwaitingLogin(false);
      handlePushDictionary();
    } else if (!isLoggingIn) {
      // Sign-in abandoned: drop the push instead of firing it later
      setIsPushAwaitingLogin(false);
    }
  }, [isPushAwaitingLogin, isAuthenticated, isLoggingIn]);

  const handleDeleteDictionary = () => {
    if (!dictionary.id) return;

    deleteDictionary(
      {
        dictionaryId: dictionary.id,
      },
      {
        onSuccess: (res) => {
          if (res) {
            onDelete?.();
          }
        },
        onSettled: () => setIsDeleteModalOpen(false),
      }
    );
  };

  const saveButtonElement = (
    <FormButton
      label={saveButton.label.value}
      disabled={!isEdited || isLoading || !canSaveDictionary}
      Icon={Save}
      color="text"
      className={ACTION_BUTTON_CLASS_NAME}
      isLoading={isPushing}
      onClick={handlePushDictionary}
    >
      {changeCount > 0
        ? saveButton.text({ count: changeCount })(changeCount)
        : saveButton.textWithoutCount}
    </FormButton>
  );

  // Hovering the save button reviews the unsaved changes
  const saveChangesButtonElement =
    changeCount > 0 ? (
      <ChangeSetPopover
        changeSet={changeSet}
        onRevert={contentGrid?.revertChange}
        className={ACTION_BUTTON_CLASS_NAME}
      >
        {saveButtonElement}
      </ChangeSetPopover>
    ) : (
      saveButtonElement
    );

  return (
    <>
      <ConfirmModal
        isOpen={isFormatAlertModalOpen}
        onClose={() => setIsFormatAlertModalOpen(false)}
        onConfirm={handleSaveDictionaryConfirmation}
        title={confirmation.title}
        description={confirmation.message}
        confirmLabel={confirmation.confirmButton.text.value}
        isLoading={isWriting}
        isConfirmDisabled={!isEdited || isLoading}
      />
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteDictionary}
        title={deleteButton.text}
        confirmLabel={deleteButton.text.value}
        isDestructive
        isLoading={isDeleting}
      >
        <p dir="ltr" className="text-start font-mono text-sm break-all">
          {dictionary.key}
        </p>
      </ConfirmModal>
      <div className={cn('@container w-full', className)}>
        <form
          className="flex flex-col gap-2 @xl:flex-row-reverse @xl:flex-wrap @xl:items-center"
          {...props}
        >
          {mode.includes('remote') &&
            isAuthenticated &&
            isDistantDictionary &&
            isEdited &&
            saveChangesButtonElement}

          {canLoginToPush && !isDistantDictionary && (
            <FormButton
              label={publishButton.label.value}
              disabled={isLoading}
              Icon={ArrowUpFromLine}
              color="text"
              className={ACTION_BUTTON_CLASS_NAME}
              isLoading={isPushAwaitingLogin}
              onClick={handleLoginToPush}
            >
              {publishButton.text}
            </FormButton>
          )}

          {mode.includes('remote') &&
            isAuthenticated &&
            !isDistantDictionary && (
              <FormButton
                label={publishButton.label.value}
                disabled={isLoading || !canSaveDictionary}
                Icon={ArrowUpFromLine}
                color="text"
                className={ACTION_BUTTON_CLASS_NAME}
                isLoading={isPushing}
                onClick={handlePushDictionary}
              >
                {publishButton.text}
              </FormButton>
            )}

          {mode.includes('local') && (
            <FormButton
              label={saveToFileButton.label.value}
              disabled={!isEdited || isLoading}
              Icon={FileDown}
              color="text"
              variant={
                isAuthenticated || canLoginToPush ? 'outline' : 'default'
              }
              className={ACTION_BUTTON_CLASS_NAME}
              isLoading={isWriting}
              onClick={() => setIsFormatAlertModalOpen(true)}
            >
              {saveToFileButton.text}
            </FormButton>
          )}

          {isEdited && (
            <FormButton
              label={discardButton.label.value}
              disabled={!isEdited}
              Icon={RotateCcw}
              variant="hoverable"
              color="text"
              className={ACTION_BUTTON_CLASS_NAME}
              onClick={() => restoreEditedContent(dictionary.localId!)}
            >
              {changeCount > 0
                ? discardButton.text({ count: changeCount })(changeCount)
                : discardButton.textWithoutCount}
            </FormButton>
          )}

          {mode.includes('remote') &&
            session &&
            isEdited &&
            !canSaveDictionary && (
              <p role="status" className="text-sm text-neutral">
                {changesNotAllowed}
              </p>
            )}

          {/* Away from the save button, and quieter: it is the rare action */}
          <div className="flex min-w-0 flex-col items-center gap-x-3 gap-y-2 @xl:me-auto @xl:flex-row">
            {mode.includes('remote') &&
              isDistantDictionary &&
              onDelete &&
              isAuthenticated && (
                <FormButton
                  label={deleteButton.label.value}
                  Icon={Trash}
                  color="error"
                  variant="hoverable"
                  className={ACTION_BUTTON_CLASS_NAME}
                  isLoading={isDeleting}
                  onClick={() => setIsDeleteModalOpen(true)}
                  disabled={!hasDictionaryDeletePermission}
                >
                  {deleteButton.text}
                </FormButton>
              )}
            {mode.includes('local') && dictionary.filePath && (
              <span
                className="max-w-full truncate font-mono text-xs text-neutral"
                dir="ltr"
                title={dictionary.filePath}
              >
                {writesTo({ filePath: dictionary.filePath })}
              </span>
            )}
          </div>
        </form>
      </div>
    </>
  );
};
