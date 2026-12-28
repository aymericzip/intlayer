import { Button } from '@intlayer/design-system/button';
import { Search } from '@intlayer/design-system/icons';
import { KeyboardShortcut } from '@intlayer/design-system/keyboard-shortcut';
import { Modal } from '@intlayer/design-system/modal';
import { PopoverStatic } from '@intlayer/design-system/popover';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useTracker } from 'react-intlayer/analytics';
import { SearchView } from './SearchView';

type SearchTriggerProps = {
  isMini?: boolean;
  /**
   * Disables the `/` shortcut. Use it when the trigger stays mounted while
   * hidden, so a single visible trigger owns the shortcut at a time.
   */
  isShortcutDisabled?: boolean;
};

export const SearchTrigger: FC<SearchTriggerProps> = ({
  isMini = false,
  isShortcutDisabled = false,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { searchButton } = useIntlayer('doc-search-trigger');
  const { track } = useTracker();

  const openSearch = () => {
    track('documentation_search_opened');
    setIsModalOpen(true);
  };

  return (
    <>
      {isMini ? (
        <PopoverStatic identifier="search-trigger">
          <Button
            label={searchButton.label.value}
            Icon={Search}
            variant="hoverable"
            size="icon-md"
            color="text"
            onClick={openSearch}
          />
          <PopoverStatic.Detail identifier="search-trigger" className="p-1.5">
            <KeyboardShortcut
              shortcut="/"
              onTriggered={openSearch}
              disabled={isShortcutDisabled}
              size="sm"
            />
          </PopoverStatic.Detail>
        </PopoverStatic>
      ) : (
        <Button
          label={searchButton.label.value}
          Icon={Search}
          variant="input"
          color="custom"
          onClick={openSearch}
          isFullWidth={false}
          textAlign="left"
          className="mb-1 border bg-text-opposite ps-3 pe-1.5"
        >
          <span className="flex w-full items-center gap-2">
            {searchButton.text}
            <KeyboardShortcut
              shortcut="/"
              onTriggered={openSearch}
              disabled={isShortcutDisabled}
              size="sm"
              className="ms-auto"
            />
          </span>
        </Button>
      )}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={searchButton.text.value}
        size="lg"
        className="h-[80vh] max-h-[80vh]"
      >
        {isModalOpen && (
          <div className="flex min-h-0 flex-1 flex-col px-4 pt-2">
            <SearchView
              onClickLink={() => setIsModalOpen(false)}
              isOpen={isModalOpen}
            />
          </div>
        )}
      </Modal>
    </>
  );
};
