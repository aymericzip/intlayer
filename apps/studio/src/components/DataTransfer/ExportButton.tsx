import { Button } from '@intlayer/design-system/button';
import { FormButton } from '@intlayer/design-system/form';
import { Download } from '@intlayer/design-system/icons';
import { Checkbox, Input } from '@intlayer/design-system/input';
import { Modal, ModalActions } from '@intlayer/design-system/modal';
import { PopoverHint } from '@intlayer/design-system/popover';
import {
  SwitchSelector,
  type SwitchSelectorChoices,
} from '@intlayer/design-system/switch-selector';
import { useMutation } from '@tanstack/react-query';
import { type SubmitEvent, useId, useRef, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { downloadTextFile } from '#utils/downloadTextFile';
import type { ExportRequest } from './exportItems';

const DEFAULT_LIMIT = 100;

type ExportScope = 'selection' | 'filtered' | 'all';

type ExportButtonProps<Item> = {
  /** Name of the file, without its extension. */
  fileName: string;
  /** Whether the page has a search or a filter applied. */
  hasFilters: boolean;
  /** Rows checked in the list. */
  selectedItems?: Item[];
  /** Reads the items to export. */
  getItems: (request: ExportRequest) => Item[] | Promise<Item[]>;
  /** Shape of an item in the file, itself by default. */
  formatItem?: (item: Item) => unknown;
};

type ExportFormProps<Item> = ExportButtonProps<Item> & {
  onExported: () => void;
  /** Closing the dialog stops the export. */
  signal: AbortSignal;
};

/** Choices of the export: which items, and how many. */
const ExportForm = <Item,>({
  fileName,
  hasFilters,
  selectedItems = [],
  getItems,
  formatItem = (item) => item,
  onExported,
  signal,
}: ExportFormProps<Item>) => {
  const content = useIntlayer('data-transfer');
  const limitId = useId();
  const scopes: ExportScope[] = [
    'all',
    ...(hasFilters ? (['filtered'] as const) : []),
    ...(selectedItems.length > 0 ? (['selection'] as const) : []),
  ];
  // The narrowest choice matches what the user prepared on the page
  const [scope, setScope] = useState<ExportScope>(scopes.at(-1) ?? 'all');
  const [isLimited, setIsLimited] = useState(false);
  const [limit, setLimit] = useState(String(DEFAULT_LIMIT));

  const exportItems = useMutation({
    mutationKey: ['export', fileName],
    meta: { signal: 'list_exported' },
    mutationFn: async () => {
      const maxItems = isLimited ? Number(limit) : undefined;
      const items =
        scope === 'selection'
          ? selectedItems.slice(0, maxItems)
          : (
              await getItems({
                isFiltered: scope === 'filtered',
                limit: maxItems,
                signal,
              })
            ).slice(0, maxItems);

      if (signal.aborted) return;

      downloadTextFile(
        `${fileName}.json`,
        JSON.stringify(items.map(formatItem), null, 2),
        'application/json'
      );
      onExported();
    },
  });

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    // React bubbles the event out of the portal, to the form of the page
    event.stopPropagation();
    if (!exportItems.isPending) exportItems.mutate();
  };

  const choices: SwitchSelectorChoices<ExportScope> = scopes.map((value) => ({
    value,
    content:
      value === 'selection'
        ? content.scopes.selection({ count: selectedItems.length })
        : content.scopes[value],
  }));

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        {choices.length > 1 && (
          <SwitchSelector
            choices={choices}
            value={scope}
            onChange={setScope}
            shape="squircle"
            size="sm"
            aria-label={content.scopeLabel.value}
          />
        )}
        <p className="text-sm text-neutral">
          {hasFilters || scope !== 'all'
            ? content.scopeDescriptions[scope]
            : content.scopeDescriptions.unfiltered}
        </p>
      </div>
      <div className="flex flex-col gap-3">
        <div>
          <Checkbox
            id={limitId}
            name="isLimited"
            size="sm"
            label={content.limit}
            checked={isLimited}
            onChange={(event) => setIsLimited(event.target.checked)}
          />
        </div>
        {isLimited && (
          <Input
            type="number"
            name="limit"
            aria-label={content.limitValue.value}
            min={1}
            step={1}
            required
            value={limit}
            onChange={(event) => setLimit(event.target.value)}
          />
        )}
      </div>
      <ModalActions>
        <FormButton
          type="submit"
          color="text"
          label={content.exportAction.value}
          isLoading={exportItems.isPending}
        >
          {content.exportAction}
        </FormButton>
      </ModalActions>
    </form>
  );
};

/**
 * Toolbar button exporting a list in JSON. Its dialog asks for the scope
 * (everything, the filters of the page, or the checked rows) and for a limit.
 */
export const ExportButton = <Item,>(props: ExportButtonProps<Item>) => {
  const { exportLabel, exportDescription } = useIntlayer('data-transfer');
  const controllerRef = useRef<AbortController>(null);
  // Signal of the open dialog, `null` when it is closed
  const [signal, setSignal] = useState<AbortSignal | null>(null);

  const open = () => {
    controllerRef.current = new AbortController();
    setSignal(controllerRef.current.signal);
  };

  const close = () => {
    controllerRef.current?.abort();
    setSignal(null);
  };

  return (
    <>
      <PopoverHint hint={exportLabel}>
        <Button
          variant="hoverable"
          color="text"
          size="icon-lg"
          Icon={Download}
          label={exportLabel.value}
          onClick={open}
        />
      </PopoverHint>
      <Modal
        isOpen={signal !== null}
        onClose={close}
        title={exportLabel}
        description={exportDescription}
        size="md"
        padding="md"
      >
        {signal && <ExportForm {...props} signal={signal} onExported={close} />}
      </Modal>
    </>
  );
};
