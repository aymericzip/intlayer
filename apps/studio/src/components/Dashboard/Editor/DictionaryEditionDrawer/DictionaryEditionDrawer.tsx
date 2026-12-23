import '@intlayer/design-system/markdown-editor.css';
import { Button } from '@intlayer/design-system/button';
import { DictionaryEditor } from '@intlayer/design-system/dictionary-editor';
import {
  DictionaryFieldEditor,
  SaveForm,
} from '@intlayer/design-system/dictionary-field-editor';
import {
  useDictionariesRecord,
  useFocusUnmergedDictionary,
} from '@intlayer/design-system/editor';
import { Modal } from '@intlayer/design-system/modal';
import { Popover } from '@intlayer/design-system/popover';
import { Tag } from '@intlayer/design-system/tag';
import { BookOpen, ChevronLeft, PencilRuler, SearchX } from 'lucide-react';
import { type FC, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useIntlayer } from 'react-intlayer';
import { EmptyState } from '#components/EmptyState/EmptyState';
import {
  useDashboardRightPanel,
  useDashboardRightPanelContainer,
} from '#hooks/useDashboardRightPanel';
import { dictionaryListDrawerIdentifier } from '../DictionaryListDrawer/dictionaryListDrawerIdentifier';
import {
  dictionaryEditionDrawerIdentifier,
  useDictionaryEditionDrawer,
} from './useDictionaryEditionDrawer';

type DictionaryEditionDrawerProps = {
  isDarkMode?: boolean;
};

export const DictionaryEditionDrawer: FC<DictionaryEditionDrawerProps> = ({
  isDarkMode,
}) => {
  const {
    backButtonText,
    openDictionaryEditor,
    modalTitle,
    openDictionaryInEditor,
    noDictionaryFocused,
    focusedDictionaryNotFound,
  } = useIntlayer('dictionary-edition-drawer');

  const { close, isOpen } = useDictionaryEditionDrawer();
  const { open } = useDashboardRightPanel();
  const openDictionaryListDrawer = () => open(dictionaryListDrawerIdentifier);
  const portalTarget = useDashboardRightPanelContainer();

  const handleOnBack = () => {
    close();
    setFocusedContent(null);
    openDictionaryListDrawer();
  };

  const { localeDictionaries } = useDictionariesRecord();
  const { focusedContent, setFocusedContent } = useFocusUnmergedDictionary();

  const [editionModalOpen, setEditionModalOpen] = useState<boolean>(false);

  const onClickDictionaryList = () => {
    setEditionModalOpen(false);
    handleOnBack();
  };

  if (!isOpen || !portalTarget) return null;

  if (!focusedContent?.dictionaryKey)
    return createPortal(
      <div className="flex size-full items-center justify-center">
        <EmptyState size="sm" Icon={BookOpen} title={noDictionaryFocused} />
      </div>,
      portalTarget
    );

  const dictionary = Object.values(localeDictionaries ?? {}).find(
    (dictionary) => dictionary.localId === focusedContent?.dictionaryLocalId
  );

  if (!dictionary)
    return createPortal(
      <div className="flex size-full items-center justify-center">
        <EmptyState
          size="sm"
          Icon={SearchX}
          title={focusedDictionaryNotFound}
        />
      </div>,
      portalTarget
    );

  return createPortal(
    <div className="flex h-full min-h-0 w-full flex-col">
      <div className="flex shrink-0 flex-col px-3 pt-4">
        <header className="relative mb-5 flex w-full">
          <Button
            variant="hoverable"
            color="text"
            size="icon-md"
            Icon={ChevronLeft}
            onClick={handleOnBack}
            label={backButtonText.value}
            className="absolute inset-s-0 top-0"
          />
          <h3 className="w-full px-10 text-center text-lg font-medium">
            {dictionary.title ? dictionary.title : dictionary.key}
          </h3>

          <div className="absolute inset-e-0 top-0">
            <Popover identifier="open-dictionary-editor">
              <Button
                variant="hoverable"
                color="text"
                size="icon-md"
                IconRight={PencilRuler}
                label={openDictionaryEditor.label.value}
                onClick={() => setEditionModalOpen(true)}
              />
              <Popover.Detail identifier="open-dictionary-editor">
                <span className="p-2 text-xs whitespace-nowrap text-neutral">
                  {openDictionaryInEditor}
                </span>
              </Popover.Detail>
            </Popover>
          </div>
        </header>

        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-b border-dotted border-text/20 pb-3">
          <Tag color="text" roundedSize="full" size="xs">
            {dictionary.key}
          </Tag>
          {dictionary.filePath && (
            <Tag color="neutral" roundedSize="full" size="xs">
              {dictionary.filePath.split('/').pop()}
            </Tag>
          )}
          {dictionary.id && (
            <Tag color="success" roundedSize="full" size="xs">
              remote
            </Tag>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-auto p-3">
        {focusedContent && (
          <>
            <Modal
              isOpen={editionModalOpen}
              onClose={() => setEditionModalOpen(false)}
              hasCloseButton
              title={modalTitle.value}
              size="xl"
              transparency="lg"
              className="h-full"
              border
              roundedSize="2xl"
              borderColor="neutral"
            >
              <div className="flex h-full min-h-0 w-full flex-1 flex-col px-3 pt-5">
                <DictionaryFieldEditor
                  dictionary={dictionary}
                  onClickDictionaryList={onClickDictionaryList}
                  isDarkMode={isDarkMode}
                  mode={['remote']}
                  onDelete={() => {
                    setEditionModalOpen(false);
                    handleOnBack();
                  }}
                  onSave={() => {
                    setEditionModalOpen(false);
                  }}
                />
              </div>
            </Modal>

            <DictionaryEditor dictionary={dictionary} />
          </>
        )}
      </div>

      <div className="shrink-0 border-t border-text/20 pt-4">
        <SaveForm
          dictionary={dictionary}
          mode={['remote']}
          className="mb-4 px-3"
          onDelete={handleOnBack}
        />
      </div>
    </div>,
    portalTarget
  );
};

type DictionaryEditionDrawerControllerProps = {
  isDarkMode?: boolean;
};

export const DictionaryEditionDrawerController: FC<
  DictionaryEditionDrawerControllerProps
> = ({ isDarkMode }) => {
  const { focusedContent } = useFocusUnmergedDictionary();
  const { open } = useDashboardRightPanel();
  const dictionaryKey: string | undefined = focusedContent?.dictionaryKey;
  const previousDictionaryKeyRef = useRef(dictionaryKey);

  // Open the node editor when the user focuses another dictionary, but not on
  // mount: coming back to the editor page must keep the selected panel.
  useEffect(() => {
    if (previousDictionaryKeyRef.current === dictionaryKey) return;

    previousDictionaryKeyRef.current = dictionaryKey;

    if (dictionaryKey) open(dictionaryEditionDrawerIdentifier);
  }, [dictionaryKey, open]);

  if (!dictionaryKey) {
    return <></>;
  }

  return <DictionaryEditionDrawer isDarkMode={isDarkMode} />;
};
