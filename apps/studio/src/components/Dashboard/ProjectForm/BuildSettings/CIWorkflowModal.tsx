import type { RepositoryProvider } from '@intlayer/backend-contract/project';
import { usePushCIConfig } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { useCopyToClipboard } from '@intlayer/design-system/copy-to-clipboard';
import { FormButton } from '@intlayer/design-system/form';
import {
  Copy,
  CopyCheck,
  GitCommitHorizontal as GitCommit,
  CircleX as XCircle,
} from '@intlayer/design-system/icons';
import { CodeBlock } from '@intlayer/design-system/ide';
import { Modal, ModalActions } from '@intlayer/design-system/modal';
import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Link } from '#components/Link/Link';
import { PageError } from '#components/PageStates/PageStates';
import { SkeletonCode } from '#components/Skeleton';

type CIWorkflowModalProps = {
  isOpen: boolean;
  onClose: () => void;
  isLoading: boolean;
  /** Loads the CI configuration again. */
  onRetry: () => void;
  provider?: RepositoryProvider;
  ciStatus?: {
    exists: boolean;
    content: string;
    path: string;
    fileUrl?: string;
    allowAutoPush: boolean;
  };
};

export const CIWorkflowModal: FC<CIWorkflowModalProps> = ({
  isOpen,
  onClose,
  isLoading,
  onRetry,
  ciStatus,
  provider,
}) => {
  const { ciModal, ciTemplates } = useIntlayer('build-settings');
  const { mutate: pushConfig, isPending: isPushing } = usePushCIConfig();

  const handlePush = () => {
    pushConfig(undefined);
  };

  // Use actual content from server if available, otherwise fallback to default template
  const displayContent =
    ciStatus?.content || (provider ? ciTemplates(provider).value : '');
  const hasContent = !!displayContent;

  const { isCopied, copy } = useCopyToClipboard(displayContent ?? '');

  const handleCopy = () => {
    if (displayContent) {
      copy();
    }
  };

  const title = ciStatus?.exists ? ciModal.titleExisting : ciModal.titleMissing;

  const description = ciStatus?.exists
    ? ciModal.descriptionExisting
    : ciModal.descriptionMissing;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      description={description}
      size="lg"
      padding="md"
    >
      <div className="flex flex-col gap-4">
        <div className="overflow-hidden rounded-md bg-neutral/5">
          <ScrollFade className="relative max-h-96 p-4">
            {isLoading ? (
              <SkeletonCode className="py-1" />
            ) : hasContent ? (
              <CodeBlock lang="yaml">{displayContent}</CodeBlock>
            ) : (
              <PageError size="sm" onRetry={onRetry} />
            )}
          </ScrollFade>
        </div>

        {ciStatus?.fileUrl && (
          <Link
            to={ciStatus.fileUrl}
            isExternalLink
            variant="default"
            color="text"
            underlined
            size="sm"
            label={ciModal.viewFileLink.value}
          >
            {ciModal.viewFileLink}
          </Link>
        )}

        <ModalActions hasCancelButton={false} className="mt-2">
          <Button
            variant="outline"
            color="text"
            onClick={handleCopy}
            Icon={isCopied ? CopyCheck : Copy}
            label={ciModal.copyButtonLabel.value}
            disabled={!hasContent}
          >
            {ciModal.buttons.copy}
          </Button>

          {!ciStatus?.exists && ciStatus?.allowAutoPush && (
            <FormButton
              type="submit"
              onClick={handlePush}
              isLoading={isPushing}
              color="text"
              Icon={GitCommit}
              label={ciModal.pushButtonLabel.value}
            >
              {ciModal.buttons.push}
            </FormButton>
          )}
        </ModalActions>

        {/* Show manual install message if file is missing AND (auto-push is not allowed OR we are in fallback mode) */}
        {(!ciStatus?.exists || !ciStatus) &&
          (!ciStatus?.allowAutoPush || !ciStatus) && (
            <div className="flex items-center gap-2 rounded-lg border border-warning/20 bg-warning/10 px-4 py-2">
              <XCircle className="size-4 text-warning" />
              <p className="text-sm text-warning">
                {ciModal.manualInstallMessage}
              </p>
            </div>
          )}
      </div>
    </Modal>
  );
};
