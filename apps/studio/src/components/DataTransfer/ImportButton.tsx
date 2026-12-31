import { Button } from '@intlayer/design-system/button';
import { FormButton } from '@intlayer/design-system/form';
import { Upload } from '@intlayer/design-system/icons';
import { Modal, ModalActions } from '@intlayer/design-system/modal';
import { PopoverHint } from '@intlayer/design-system/popover';
import { type QueryKey, useMutation } from '@tanstack/react-query';
import { type ChangeEvent, type SubmitEvent, useRef, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  type ImportReport,
  type JsonObject,
  type ParsedImport,
  parseImport,
} from './importItems';

type ImportButtonProps<Item> = {
  /** Reads one entry of the file, `undefined` when it is not valid. */
  parseItem: (entry: JsonObject) => Item | undefined;
  /** Adds the items, or updates those that exist. */
  importItems: (items: Item[]) => Promise<ImportReport>;
  /** Lists to refresh after the import. */
  invalidateQueries: QueryKey[];
  disabled?: boolean;
  /** Shows the label next to the icon, in an empty state. */
  hasVisibleLabel?: boolean;
};

/** File chosen by the user, `null` content when it cannot be read. */
type ChosenFile<Item> = {
  name: string;
  content: ParsedImport<Item> | null;
};

/**
 * Toolbar button importing a JSON file in a list. Its dialog counts the items
 * of the file before the import, then reports those that failed.
 */
export const ImportButton = <Item,>({
  parseItem,
  importItems,
  invalidateQueries,
  disabled,
  hasVisibleLabel = false,
}: ImportButtonProps<Item>) => {
  const content = useIntlayer('data-transfer');
  const inputRef = useRef<HTMLInputElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [file, setFile] = useState<ChosenFile<Item> | null>(null);
  const importFile = useMutation({
    mutationKey: ['import', ...invalidateQueries.flat()],
    meta: { signal: 'list_imported', invalidateQueries },
    mutationFn: importItems,
  });
  const report = importFile.data;
  const items = file?.content?.items ?? [];

  const open = () => {
    setFile(null);
    importFile.reset();
    setIsOpen(true);
  };

  const close = () => {
    // The report must stay reachable until the end of the import
    if (!importFile.isPending) setIsOpen(false);
  };

  const readFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const chosenFile = event.target.files?.[0];

    // The same file can be chosen again once corrected
    event.target.value = '';
    if (!chosenFile) return;

    try {
      setFile({
        name: chosenFile.name,
        content: parseImport(await chosenFile.text(), parseItem),
      });
    } catch {
      setFile({ name: chosenFile.name, content: null });
    }
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    // React bubbles the event out of the portal, to the form of the page
    event.stopPropagation();

    if (report) {
      close();
    } else if (items.length > 0 && !importFile.isPending) {
      importFile.mutate(items);
    }
  };

  const submitLabel = report ? content.close : content.importAction;
  const button = (
    <Button
      variant={hasVisibleLabel ? 'outline' : 'hoverable'}
      color="text"
      size={hasVisibleLabel ? undefined : 'icon-lg'}
      Icon={Upload}
      label={content.importLabel.value}
      disabled={disabled}
      onClick={open}
    >
      {hasVisibleLabel && content.importLabel}
    </Button>
  );

  return (
    <>
      {hasVisibleLabel ? (
        button
      ) : (
        <PopoverHint hint={content.importLabel}>{button}</PopoverHint>
      )}
      <Modal
        isOpen={isOpen}
        onClose={close}
        title={content.importLabel}
        description={content.importDescription}
        size="md"
        padding="md"
      >
        {isOpen && (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-sm">
            {!report && (
              <div className="flex flex-wrap items-center gap-3">
                <input
                  ref={inputRef}
                  type="file"
                  accept="application/json,.json"
                  className="hidden"
                  onChange={(event) => void readFile(event)}
                />
                <Button
                  type="button"
                  variant="outline"
                  color="text"
                  label={content.chooseFile.value}
                  disabled={importFile.isPending}
                  onClick={() => inputRef.current?.click()}
                >
                  {content.chooseFile}
                </Button>
                {file && (
                  <bdi className="min-w-0 truncate text-neutral">
                    {file.name}
                  </bdi>
                )}
              </div>
            )}
            <div role="status" className="flex flex-col gap-2 empty:hidden">
              {!report && file && items.length === 0 && (
                <p className="text-error">{content.invalidFile}</p>
              )}
              {!report && items.length > 0 && (
                <p>{content.itemCount({ count: items.length })}</p>
              )}
              {!report &&
                items.length > 0 &&
                Boolean(file?.content?.ignoredCount) && (
                  <p className="text-neutral">
                    {content.ignoredCount({
                      count: file?.content?.ignoredCount ?? 0,
                    })}
                  </p>
                )}
              {report && (
                <p>{content.savedCount({ count: report.savedCount })}</p>
              )}
              {report && report.failures.length > 0 && (
                <>
                  <p className="text-error">
                    {content.failedCount({ count: report.failures.length })}
                  </p>
                  <ul className="flex flex-col gap-1">
                    {report.failures.map(({ name, message }, index) => (
                      // Two entries of a file can share their name
                      <li key={`${name}-${index}`}>
                        <bdi className="font-medium">{name}</bdi>
                        <span className="block text-neutral">{message}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
            <ModalActions
              hasCancelButton={!report}
              isCancelDisabled={importFile.isPending}
            >
              <FormButton
                type="submit"
                color="text"
                label={submitLabel.value}
                disabled={!report && items.length === 0}
                isLoading={importFile.isPending}
              >
                {submitLabel}
              </FormButton>
            </ModalActions>
          </form>
        )}
      </Modal>
    </>
  );
};
