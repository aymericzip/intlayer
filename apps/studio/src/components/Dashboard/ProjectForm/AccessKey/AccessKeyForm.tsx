import type { OAuth2AccessAPI } from '@intlayer/backend-contract/project';
import {
  useDeleteAccessKey,
  useRefreshAccessKey,
  useSession,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { ConfirmModal } from '@intlayer/design-system/confirm-modal';
import { Container } from '@intlayer/design-system/container';
import { CopyButton } from '@intlayer/design-system/copy-button';
import { HideShow } from '@intlayer/design-system/hide-show';
import {
  Plus,
  RefreshCw as RefreshCcw,
  Trash2 as Trash,
} from '@intlayer/design-system/icons';
import { Modal } from '@intlayer/design-system/modal';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useDate } from 'react-intlayer/format';
import { EmptyState } from '#components/EmptyState/EmptyState';
import { SettingsDetail, SettingsHeader } from '../../SettingsSectionLayout';
import { AccessKeyConfigurationHelp } from './AccessKeyConfigurationHelp';
import { AccessKeyCreationForm } from './AccessKeyCreationForm';
import { AccessKeyGrants } from './AccessKeyGrants';

/** Masked credential on one line, with its reveal and copy icons at the end. */
const AccessKeyCredential: FC<{ text: string }> = ({ text }) => (
  <div className="flex items-center gap-1">
    <HideShow
      text={text}
      visiblePrefixChars={6}
      isSingleLine
      className="min-w-0 flex-1 hover:bg-transparent"
    />
    <CopyButton content={text} />
  </div>
);

const AccessKeyItem: FC<{
  value: OAuth2AccessAPI;
  hasProjectWritePermission: boolean;
  /** A key acts as its creator, who alone can read, refresh or delete it. */
  isOwnKey: boolean;
}> = ({ value: accessKey, hasProjectWritePermission, isOwnKey }) => {
  const formatDate = useDate();
  const [isDeletionModalOpen, setIsDeletionModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const { mutate: deleteAccessKey, isPending: isDeleting } =
    useDeleteAccessKey();
  const { mutate: refreshAccessKey, isPending: isRefreshing } =
    useRefreshAccessKey();
  const { rights, modal, labels, otherMemberKey } =
    useIntlayer('access-key-form');

  const isLoading = isDeleting || isRefreshing;
  // Only the creator of the key receives its secret
  const isSecretMasked = accessKey.clientSecret.endsWith('*');

  const handleDelete = () =>
    deleteAccessKey(accessKey.clientId, {
      onSuccess: () => {
        setIsDeletionModalOpen(false);
      },
    });

  const handleUpdate = () =>
    refreshAccessKey(accessKey.clientId, {
      onSuccess: () => {
        setIsUpdateModalOpen(false);
      },
    });

  return (
    <>
      <ConfirmModal
        isOpen={isDeletionModalOpen}
        onClose={() => setIsDeletionModalOpen(false)}
        onConfirm={handleDelete}
        title={modal.deleteTitle}
        description={modal.deleteMessage}
        confirmLabel={modal.deleteButtonLabel.value}
        isDestructive
        isSensitive
        isLoading={isDeleting}
        isConfirmDisabled={isLoading || !hasProjectWritePermission}
      />
      <ConfirmModal
        isOpen={isUpdateModalOpen}
        onClose={() => setIsUpdateModalOpen(false)}
        onConfirm={handleUpdate}
        title={modal.updateTitle}
        description={modal.updateMessage}
        confirmLabel={modal.updateButtonLabel.value}
        isLoading={isRefreshing}
        isConfirmDisabled={isLoading || !hasProjectWritePermission}
      />
      <Container
        roundedSize="2xl"
        border
        borderColor="neutral"
        background="none"
        padding="md"
        className="flex flex-col gap-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <h4 className="min-w-0 flex-1 basis-40 font-medium wrap-anywhere text-text">
            {accessKey.name}
          </h4>
          {isOwnKey && (
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                label={labels.refreshButtonLabel.value}
                color="text"
                onClick={() => setIsUpdateModalOpen(true)}
                Icon={RefreshCcw}
                isLoading={isRefreshing}
                disabled={isLoading || !hasProjectWritePermission}
              >
                {labels.refreshButtonText}
              </Button>
              <Button
                variant="outline"
                size="sm"
                label={labels.deleteButtonLabel.value}
                color="error"
                onClick={() => setIsDeletionModalOpen(true)}
                Icon={Trash}
                isLoading={isDeleting}
                disabled={isLoading || !hasProjectWritePermission}
              >
                {labels.deleteButtonText}
              </Button>
            </div>
          )}
        </div>

        <dl className="divide-y divide-neutral/20 border-t border-neutral/20">
          <SettingsDetail label={labels.clientId}>
            <AccessKeyCredential text={accessKey.clientId} />
          </SettingsDetail>
          <SettingsDetail label={labels.clientSecret}>
            {isSecretMasked ? (
              accessKey.clientSecret
            ) : (
              <AccessKeyCredential text={accessKey.clientSecret} />
            )}
          </SettingsDetail>
          <SettingsDetail label={rights.title}>
            <AccessKeyGrants grants={accessKey.grants} />
          </SettingsDetail>
          {accessKey.allowedIpAddresses && (
            <SettingsDetail label={labels.allowedIpAddresses}>
              <bdi dir="ltr" className="wrap-anywhere">
                {accessKey.allowedIpAddresses.join(', ')}
              </bdi>
            </SettingsDetail>
          )}
          <SettingsDetail label={labels.addedOn}>
            {formatDate(accessKey.createdAt)}
          </SettingsDetail>
          <SettingsDetail label={labels.expireOn}>
            {accessKey.expiresAt ? formatDate(accessKey.expiresAt) : '-'}
          </SettingsDetail>
        </dl>
        {!isOwnKey && <p className="text-sm text-neutral">{otherMemberKey}</p>}
      </Container>
    </>
  );
};

export const AccessKeyForm: FC = () => {
  const { session } = useSession();
  const { project } = session ?? {};
  const hasProjectWritePermission =
    session?.permissions?.includes('project:write') ?? false;
  const [isCreationModalOpen, setIsCreationModalOpen] = useState(false);
  const {
    title,
    description,
    noAccessKeys,
    createAccessKey,
    tuto,
    warningMessage,
  } = useIntlayer('access-key-form');

  const accessKeys = project?.oAuth2Access ?? [];

  return (
    <>
      <Modal
        isOpen={isCreationModalOpen}
        onClose={() => setIsCreationModalOpen(false)}
        padding="md"
        title={createAccessKey.text}
      >
        <AccessKeyCreationForm
          onAccessKeyCreated={(response) => {
            if (!response.data) {
              return;
            }
            setIsCreationModalOpen(false);
          }}
        />
      </Modal>

      <div className="flex w-full flex-col gap-6">
        <SettingsHeader
          title={title}
          description={description}
          actions={
            <Button
              color="text"
              size="sm"
              Icon={Plus}
              label={createAccessKey.label.value}
              onClick={() => setIsCreationModalOpen(true)}
              disabled={!hasProjectWritePermission}
            >
              {createAccessKey.text}
            </Button>
          }
        />
        {accessKeys.length === 0 ? (
          <EmptyState size="sm" glyph="key" title={noAccessKeys} />
        ) : (
          <>
            {accessKeys.map((accessKey) => (
              <AccessKeyItem
                key={String(accessKey.id)}
                value={accessKey}
                hasProjectWritePermission={hasProjectWritePermission}
                isOwnKey={
                  String(accessKey.userId) === String(session?.user?.id)
                }
              />
            ))}
            <ul className="flex flex-col gap-1 text-sm text-neutral">
              {tuto.map((instruction: (typeof tuto)[number], index: number) => (
                <li
                  key={instruction.value}
                  className="flex items-center gap-1.5"
                >
                  <span>{instruction}</span>
                  {index === tuto.length - 1 && <AccessKeyConfigurationHelp />}
                </li>
              ))}
            </ul>
            <p className="text-sm text-error">{warningMessage}</p>
          </>
        )}
      </div>
    </>
  );
};
