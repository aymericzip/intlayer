import { useGetEditorDictionaries } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { DictionaryEditor } from '@intlayer/design-system/dictionary-editor';
import {
  DictionaryFieldEditor,
  SaveForm,
} from '@intlayer/design-system/dictionary-field-editor';
import { useFocusUnmergedDictionary } from '@intlayer/design-system/editor';
import { Modal } from '@intlayer/design-system/modal';
import { Popover } from '@intlayer/design-system/popover';
import {
  RightDrawer,
  useRightDrawerActions,
} from '@intlayer/design-system/right-drawer';
import { Tag } from '@intlayer/design-system/tag';
import type { Dictionary } from '@intlayer/types/dictionary';
import { PencilRuler } from 'lucide-react';
import type { FunctionComponent } from 'preact';
import { useIntlayer } from 'preact-intlayer';
import { useState } from 'preact/hooks';
import { useLastDefinedValue } from '../../../hooks/useLastDefinedValue';
import { dictionaryListDrawerIdentifier } from '../DictionaryListDrawer/dictionaryListDrawerIdentifier';
import {
  getDrawerIdentifier,
  useDictionaryEditionDrawer,
} from './useDictionaryEditionDrawer';

/**
 * Dictionaries served by the editor server, per key. The API client types the
 * payload as the whole response envelope, but resolves to its `data` field.
 */
type UnmergedDictionaries = Record<Dictionary['key'], Dictionary[]>;

type DictionaryEditionDrawerProps = DictionaryEditionDrawerControllerProps & {
  dictionaryKey: string;
  isDarkMode?: boolean;
};

export const DictionaryEditionDrawer: FunctionComponent<
  DictionaryEditionDrawerProps
> = ({ dictionaryKey, isDarkMode }) => {
  const {
    backButtonText,
    openDictionaryEditor,
    modalTitle,
    noDictionaryFocused,
    focusedDictionaryNotFound,
  } = useIntlayer('dictionary-edition-drawer');
  const id = getDrawerIdentifier(dictionaryKey);

  const { focusedContent, close } = useDictionaryEditionDrawer(dictionaryKey);
  const { setFocusedContent } = useFocusUnmergedDictionary();
  const { open } = useRightDrawerActions();
  const openDictionaryListDrawer = () => open(dictionaryListDrawerIdentifier);
  const { data } = useGetEditorDictionaries();
  const unmergedDictionaries = data as UnmergedDictionaries | undefined;

  const handleOnBack = () => {
    close();
    setFocusedContent(null);
    openDictionaryListDrawer();
  };

  const [editionModalOpen, setEditionModalOpen] = useState<boolean>(false);

  const onClickDictionaryList = () => {
    setEditionModalOpen(false);
    handleOnBack();
  };

  /**
   * Closing clears the focused content, which would empty the drawer before
   * its transition could run. Holding on to the last focused dictionary keeps
   * the panel filled while it slides away.
   */
  const displayedDictionaryLocalId = useLastDefinedValue(
    focusedContent?.dictionaryLocalId
  );

  if (!displayedDictionaryLocalId)
    return (
      <span className="mx-auto my-10 text-sm text-neutral">
        {noDictionaryFocused}
      </span>
    );

  const dictionary = unmergedDictionaries?.[dictionaryKey]?.find(
    (dict: Dictionary) => dict.localId === displayedDictionaryLocalId
  );

  if (!dictionary)
    return (
      <span className="mx-auto my-10 text-sm text-neutral">
        {focusedDictionaryNotFound}
      </span>
    );

  return (
    <RightDrawer
      identifier={id}
      backButton={{
        onBack: handleOnBack,
        text: backButtonText.value,
      }}
      onClose={() => {
        close();
        setFocusedContent(null);
      }}
      header={
        <>
          <header className="mb-5 flex w-full px-3">
            <h3 className="w-full text-center text-lg">
              {dictionary.title ? dictionary.title : dictionary.key}
            </h3>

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
                  {openDictionaryEditor.popoverContent}
                </span>
              </Popover.Detail>
            </Popover>
          </header>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-b border-dotted border-text/20 pb-3">
            <Tag color="text" roundedSize="full" size="xs">
              {dictionary.key}
            </Tag>
            {dictionary.filePath && (
              <Tag color="neutral" roundedSize="full" size="xs">
                {dictionary.filePath.split(/[\\/]/).pop()}
              </Tag>
            )}
            {dictionary.id && (
              <Tag color="success" roundedSize="full" size="xs">
                remote
              </Tag>
            )}
          </div>
        </>
      }
      footer={
        <SaveForm
          dictionary={dictionary}
          mode={['local', 'remote']}
          className="mb-4 flex-col px-3"
          onDelete={handleOnBack}
        />
      }
    >
      <Modal
        isOpen={editionModalOpen}
        onClose={() => setEditionModalOpen(false)}
        hasCloseButton
        title={modalTitle}
        size="xl"
        transparency="lg"
        className="h-full"
      >
        <div className="flex h-full min-h-0 w-full flex-1 flex-col px-3 pt-5">
          <DictionaryFieldEditor
            dictionary={dictionary}
            onClickDictionaryList={onClickDictionaryList}
            isDarkMode={isDarkMode}
            mode={['local', 'remote']}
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
    </RightDrawer>
  );
};

type DictionaryEditionDrawerControllerProps = {
  isDarkMode?: boolean;
};

export const DictionaryEditionDrawerController: FunctionComponent<
  DictionaryEditionDrawerControllerProps
> = ({ isDarkMode }) => {
  const { focusedContent } = useFocusUnmergedDictionary();

  /**
   * Unmounting as soon as focus clears would remove the drawer before it could
   * animate out. The last focused key stays mounted, and is only replaced once
   * another dictionary takes focus.
   */
  const mountedDictionaryKey = useLastDefinedValue(
    focusedContent?.dictionaryKey
  );

  if (!mountedDictionaryKey) {
    return <></>;
  }

  return (
    <DictionaryEditionDrawer
      dictionaryKey={mountedDictionaryKey}
      isDarkMode={isDarkMode}
    />
  );
};
