import type { ChangeApproval } from '@intlayer/backend-contract/ai';
import { Button } from '@intlayer/design-system/button';
import { MarkdownRenderer } from '@intlayer/design-system/mark-down-render';
import { Modal } from '@intlayer/design-system/modal';
import { Table } from '@intlayer/design-system/table';
import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';

/** Unified diff of the changed element. */
const DiffPreview: FC<{ diff: string }> = ({ diff }) => (
  <pre className="overflow-x-auto rounded-xl border border-neutral/30 py-2 text-xs">
    <code className="block w-max min-w-full">
      {diff.split('\n').map((line, index) => (
        <span
          // oxlint-disable-next-line react/no-array-index-key -- a diff is immutable and its lines can repeat
          key={index}
          className={cn(
            'block px-4 whitespace-pre',
            line.startsWith('+ ') && 'bg-success/15',
            line.startsWith('- ') && 'bg-error/15'
          )}
        >
          {line}
        </span>
      ))}
    </code>
  </pre>
);

const formatCell = (value: unknown): string => {
  if (value === undefined) return '';
  return typeof value === 'string' ? value : JSON.stringify(value);
};

/** Records the assistant wants to insert. */
const RowsPreview: FC<{ rows: Record<string, unknown>[] }> = ({ rows }) => {
  const columns = [...new Set(rows.flatMap((row) => Object.keys(row)))];

  return (
    <div className="overflow-x-auto">
      <Table>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column} className="px-3 py-2 text-start">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            // oxlint-disable-next-line react/no-array-index-key -- new records have no id yet
            <tr key={index}>
              {columns.map((column) => (
                <td
                  key={column}
                  className="max-w-xs border-t border-neutral/20 px-3 py-2 align-top wrap-break-word"
                >
                  {formatCell(row[column])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
};

type ChangeApprovalModalProps = {
  approval: ChangeApproval | null;
  onApprove: () => void;
  onDecline: () => void;
};

/**
 * Shows what the assistant wants to write. Nothing is saved until the user
 * approves; closing the modal declines the change.
 */
export const ChangeApprovalModal: FC<ChangeApprovalModalProps> = ({
  approval,
  onApprove,
  onDecline,
}) => {
  const { approvalTitle, approve, decline } = useIntlayer('dashboard-chat-bot');

  return (
    <Modal
      isOpen={Boolean(approval)}
      onClose={onDecline}
      title={approvalTitle}
      size="lg"
      padding="md"
      isScrollable
      hasCloseButton
    >
      {approval && (
        <div className="flex flex-col gap-4">
          <p className="text-sm text-neutral">
            <code>{approval.tool}</code>
          </p>
          {approval.summary && (
            <MarkdownRenderer>{approval.summary}</MarkdownRenderer>
          )}
          {approval.diff && <DiffPreview diff={approval.diff} />}
          {approval.rows && <RowsPreview rows={approval.rows} />}
          <div className="flex justify-end gap-2">
            <Button
              label={decline.value}
              onClick={onDecline}
              variant="outline"
              color="text"
            >
              {decline}
            </Button>
            <Button label={approve.value} onClick={onApprove} color="text">
              {approve}
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
};
