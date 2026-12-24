import type { OAuth2AccessAPI } from '@intlayer/backend-contract/project';
import {
  useDeleteAccessKey,
  useRefreshAccessKey,
  useSession,
} from '@intlayer/design-system/api';
import { ConfirmModal } from '@intlayer/design-system/confirm-modal';
import { Container } from '@intlayer/design-system/container';
import { CopyToClipboard } from '@intlayer/design-system/copy-to-clipboard';
import { Form, FormButton, useForm } from '@intlayer/design-system/form';
import { H3 } from '@intlayer/design-system/headers';
import { HideShow } from '@intlayer/design-system/hide-show';
import { Modal } from '@intlayer/design-system/modal';
import { Key, KeyRound, RefreshCcw, Trash } from 'lucide-react';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useDate } from 'react-intlayer/format';
import { EmptyState } from '#components/EmptyState/EmptyState';
import { AccessKeyCreationForm } from './AccessKeyCreationForm';
import { getAccessKeySchema } from './AccessKeyFormSchema';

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
        key={String(accessKey.id)}
        roundedSize="4xl"
        border={true}
        borderColor="text"
        padding="md"
        className="flex flex-col gap-3 max-md:m-auto"
      >
        <div className="flex items-center justify-center px-3 pb-3">
          <KeyRound className="size-5" size={16} />
          <span className="m-auto ms-4 w-full text-center text-lg font-bold">
            {accessKey.name}
          </span>
        </div>
        <div className="flex pt-3">
          <div className="flex w-full flex-col gap-4 pb-3">
            <div className="flex flex-col gap-1">
              <CopyToClipboard
                text={accessKey.clientId}
                className="text-sm font-bold text-wrap"
              >
                {labels.clientId}
              </CopyToClipboard>
              <HideShow
                text={accessKey.clientId}
                visiblePrefixChars={6}
                className="ms-1 p-1 text-sm text-neutral"
              />
            </div>
            <div className="flex flex-col gap-1">
              <CopyToClipboard
                text={accessKey.clientSecret}
                className="p-1 text-sm font-bold"
                disable={accessKey.clientSecret.endsWith('*')}
              >
                {labels.clientSecret}
              </CopyToClipboard>
              {accessKey.clientSecret.endsWith('*') ? (
                <span className="ms-1 p-1 text-sm break-all text-neutral">
                  {accessKey.clientSecret}
                </span>
              ) : (
                <HideShow
                  text={accessKey.clientSecret}
                  visiblePrefixChars={6}
                  className="ms-1 p-1 text-sm text-neutral"
                />
              )}
            </div>
            <div>
              <span className="text-sm font-bold text-wrap">
                {rights.title}
              </span>

              <span className="block text-xs text-wrap break-all text-neutral">
                <span className="ms-1 font-bold">{rights.organization}</span>
                {accessKey?.grants?.includes('organization:read')
                  ? rights.read
                  : '- '}
                {accessKey?.grants?.includes('organization:write')
                  ? rights.write
                  : '- '}
                {accessKey?.grants?.includes('organization:admin')
                  ? rights.admin
                  : '-'}
              </span>
              <span className="block text-xs text-wrap break-all text-neutral">
                <span className="ms-1 font-bold">{rights.project}</span>
                {accessKey?.grants?.includes('project:read')
                  ? rights.read
                  : '- '}
                {accessKey?.grants?.includes('project:write')
                  ? rights.write
                  : '- '}
                {accessKey?.grants?.includes('project:admin')
                  ? rights.admin
                  : '-'}
              </span>
              <span className="block text-xs text-wrap break-all text-neutral">
                <span className="ms-1 font-bold">{rights.dictionary}</span>
                {accessKey?.grants?.includes('dictionary:read')
                  ? rights.read
                  : '- '}
                {accessKey?.grants?.includes('dictionary:write')
                  ? rights.write
                  : '- '}
                {accessKey?.grants?.includes('dictionary:admin')
                  ? rights.admin
                  : '-'}
              </span>
              <span className="block text-xs text-wrap break-all text-neutral">
                <span className="ms-1 font-bold">{rights.analytics}</span>
                {accessKey?.grants?.includes('analytics:read')
                  ? rights.read
                  : '-'}
              </span>
              <span className="block text-xs text-wrap break-all text-neutral">
                <span className="ms-1 font-bold">{rights.databaseSchema}</span>
                {accessKey?.grants?.includes('databaseSchema:read')
                  ? rights.read
                  : '- '}
                {accessKey?.grants?.includes('databaseSchema:write')
                  ? rights.write
                  : '- '}
                {accessKey?.grants?.includes('databaseSchema:admin')
                  ? rights.admin
                  : '-'}
              </span>
              <span className="block text-xs text-wrap break-all text-neutral">
                <span className="ms-1 font-bold">{rights.databaseRecord}</span>
                {accessKey?.grants?.includes('databaseRecord:read')
                  ? rights.read
                  : '- '}
                {accessKey?.grants?.includes('databaseRecord:write')
                  ? rights.write
                  : '- '}
                {accessKey?.grants?.includes('databaseRecord:admin')
                  ? rights.admin
                  : '-'}
              </span>
              <span className="block text-xs text-wrap break-all text-neutral">
                <span className="ms-1 font-bold">{rights.flag}</span>
                {accessKey?.grants?.includes('flag:read') ? rights.read : '- '}
                {accessKey?.grants?.includes('flag:write')
                  ? rights.write
                  : '- '}
                {accessKey?.grants?.includes('flag:admin') ? rights.admin : '-'}
              </span>
            </div>
            <div className="flex gap-3">
              <div className="flex flex-1 flex-col gap-1">
                <span className="text-sm font-bold text-wrap">
                  {labels.addedOn}
                </span>
                <span className="ms-1 text-xs break-all text-neutral">
                  {formatDate(accessKey.createdAt)}
                </span>
              </div>
              <div className="flex flex-1 flex-col gap-1">
                <span className="text-sm font-bold text-wrap">
                  {labels.expireOn}
                </span>
                <span className="ms-1 text-xs break-all text-neutral">
                  {accessKey.expiresAt ? formatDate(accessKey.expiresAt) : '-'}
                </span>
              </div>
            </div>
          </div>
        </div>
        {isOwnKey ? (
          <div className="flex flex-wrap justify-end gap-3 max-sm:flex-col">
            <FormButton
              variant="outline"
              label={labels.refreshButtonLabel.value}
              color="text"
              isFullWidth={false}
              className="w-auto"
              onClick={() => setIsUpdateModalOpen(true)}
              Icon={RefreshCcw}
              isLoading={isRefreshing}
              disabled={isLoading || !hasProjectWritePermission}
            >
              {labels.refreshButtonText}
            </FormButton>
            <FormButton
              variant="outline"
              label={labels.deleteButtonLabel.value}
              color="error"
              isFullWidth={false}
              className="w-auto"
              onClick={() => setIsDeletionModalOpen(true)}
              Icon={Trash}
              isLoading={isDeleting}
              disabled={isLoading || !hasProjectWritePermission}
            >
              {labels.deleteButtonText}
            </FormButton>
          </div>
        ) : (
          <p className="text-sm text-neutral">{otherMemberKey}</p>
        )}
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
  const AccessKeyFormSchema = getAccessKeySchema();
  const form = useForm(AccessKeyFormSchema);
  const {
    title,
    description,
    noAccessKeys,
    createAccessKey,
    tuto,
    warningMessage,
  } = useIntlayer('access-key-form');

  const nbAccessKeys = project?.oAuth2Access.length ?? 0;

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

      <Form
        className="w-full flex-1"
        onSubmitSuccess={() => Promise.resolve()}
        form={form}
      >
        <div className="mb-2 flex items-center gap-2">
          <Key className="size-5" />
          <H3 className="mb-0">{title}</H3>
        </div>
        <span className="text-sm text-neutral">{description}</span>
        {project?.oAuth2Access.map((accessKey) => (
          <AccessKeyItem
            key={String(accessKey.id)}
            value={accessKey}
            hasProjectWritePermission={hasProjectWritePermission}
            isOwnKey={String(accessKey.userId) === String(session?.user?.id)}
          />
        ))}
        {nbAccessKeys === 0 ? (
          <EmptyState size="sm" Icon={KeyRound} title={noAccessKeys} />
        ) : (
          <>
            <blockquote className="mb-6 flex flex-col gap-3 border-s-4 border-card ps-5 text-neutral">
              <ul className="">
                {tuto.map((el: (typeof tuto)[number]) => (
                  <li key={el.value}>
                    <span className="text-center text-sm text-neutral">
                      {el}
                    </span>
                  </li>
                ))}
              </ul>
            </blockquote>
            <span className="text-sm text-error">{warningMessage}</span>
          </>
        )}
        <FormButton
          className="w-full"
          type="submit"
          color="text"
          label={createAccessKey.label.value}
          onClick={() => setIsCreationModalOpen(true)}
          disabled={!hasProjectWritePermission}
        >
          {createAccessKey.text}
        </FormButton>
      </Form>
    </>
  );
};
