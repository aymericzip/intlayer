import { Accordion } from '@intlayer/design-system/accordion';
import { Avatar } from '@intlayer/design-system/avatar';
import { Button } from '@intlayer/design-system/button';
import { KeyRound, Lock, Pencil } from '@intlayer/design-system/icons';
import { Input } from '@intlayer/design-system/input';
import {
  ConnectionRow,
  EmptyState,
  PROFILE_COLUMNS_CLASS_NAME,
  ProfileBanner,
  ProfileCard,
} from '@intlayer/design-system/studio';
import { Tag } from '@intlayer/design-system/tag';
import { TechLogo } from '@intlayer/design-system/tech-logo';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ConfirmationDialog } from '../ConfirmationDialog';
import { Highlighted } from '../Highlighted';
import { ORGANIZATION_MEMBERS } from '../sampleMembers';
import { DangerZone } from './DangerZone';

/** Same accounts and order as in Studio. */
const ACCOUNTS = [
  { id: 'google', name: 'Google' },
  { id: 'github', name: 'GitHub' },
  { id: 'gitlab', name: 'GitLab' },
  { id: 'atlassian', name: 'Atlassian' },
  { id: 'codeberg', name: 'Codeberg' },
  { id: 'gitee', name: 'Gitee' },
  { id: 'linkedin', name: 'LinkedIn' },
  { id: 'microsoft', name: 'Microsoft' },
] as const;

type Account = (typeof ACCOUNTS)[number];

/** Account of the person using Studio. */
export const ProfilePage: FC = () => {
  const { profile: labels, organization } = useIntlayer('studio-guide');
  const [connectedIds, setConnectedIds] = useState<readonly Account['id'][]>([
    'github',
  ]);
  const [areOthersShown, setAreOthersShown] = useState(false);
  const [isTwoFactorEnabled, setIsTwoFactorEnabled] = useState(false);
  const [passkeyCount, setPasskeyCount] = useState(0);
  const [{ name: initialName, email }] = ORGANIZATION_MEMBERS;
  const [name, setName] = useState(initialName);
  const [draft, setDraft] = useState(initialName);
  const [openDialog, setOpenDialog] = useState<'name' | 'password'>();
  const closeDialog = () => setOpenDialog(undefined);
  const twoFactorAction = isTwoFactorEnabled
    ? labels.disableTwoFactor
    : labels.enableTwoFactor;

  const renderAccount = ({ id, name: accountName }: Account) => {
    const isConnected = connectedIds.includes(id);
    const action = isConnected ? labels.disconnect : labels.connect;

    return (
      <ConnectionRow
        key={id}
        Icon={({ className }) => <TechLogo name={id} className={className} />}
        name={accountName}
        description={labels.providers[id]}
        isConnected={isConnected}
        action={
          <Button
            label={`${action.value}: ${accountName}`}
            variant="outline"
            color="text"
            size="sm"
            onClick={() =>
              setConnectedIds(
                isConnected
                  ? connectedIds.filter((connectedId) => connectedId !== id)
                  : [...connectedIds, id]
              )
            }
          >
            {action}
          </Button>
        }
      />
    );
  };

  const connectedAccounts = ACCOUNTS.filter(({ id }) =>
    connectedIds.includes(id)
  );
  const otherAccounts = ACCOUNTS.filter(({ id }) => !connectedIds.includes(id));

  return (
    <div className="flex w-full flex-col gap-8">
      <ProfileBanner
        avatar={<Avatar fullname={name} size="2xl" />}
        name={name}
        email={email}
        actions={
          <>
            <Highlighted id="password">
              <Button
                label={labels.changePassword.value}
                Icon={Lock}
                variant="outline"
                color="text"
                onClick={() => setOpenDialog('password')}
              >
                {labels.changePassword}
              </Button>
            </Highlighted>
            <Highlighted id="rename">
              <Button
                label={labels.edit.value}
                Icon={Pencil}
                color="text"
                onClick={() => setOpenDialog('name')}
              >
                {labels.edit}
              </Button>
            </Highlighted>
          </>
        }
      />

      <div className={PROFILE_COLUMNS_CLASS_NAME}>
        <Highlighted id="accounts">
          <ProfileCard title={labels.connectedAccounts} titleClassName="mb-2">
            {connectedAccounts.length > 0 ? (
              <>
                <ul className="flex flex-col">
                  {connectedAccounts.map(renderAccount)}
                </ul>
                {otherAccounts.length > 0 && (
                  <Accordion
                    header={labels.connectMore}
                    label={labels.connectMore.value}
                    isOpen={areOthersShown}
                    onToggle={setAreOthersShown}
                  >
                    <ul className="flex flex-col" inert={!areOthersShown}>
                      {otherAccounts.map(renderAccount)}
                    </ul>
                  </Accordion>
                )}
              </>
            ) : (
              <ul className="flex flex-col">
                {otherAccounts.map(renderAccount)}
              </ul>
            )}
          </ProfileCard>
        </Highlighted>

        <div className="flex w-full flex-col gap-6">
          <ProfileCard title={labels.twoFactor} titleClassName="pe-24">
            <Tag
              color={isTwoFactorEnabled ? 'success' : 'neutral'}
              className="absolute inset-e-5 top-4"
            >
              {isTwoFactorEnabled ? labels.enabled : labels.disabled}
            </Tag>
            <Highlighted id="two-factor">
              <Button
                label={twoFactorAction.value}
                color={isTwoFactorEnabled ? 'error' : 'text'}
                isFullWidth
                onClick={() => setIsTwoFactorEnabled(!isTwoFactorEnabled)}
              >
                {twoFactorAction}
              </Button>
            </Highlighted>
          </ProfileCard>
          <ProfileCard title={labels.passkeys}>
            <div className="flex flex-col gap-6">
              <p className="text-neutral">{labels.passkeysDescription}</p>
              {passkeyCount === 0 ? (
                <EmptyState
                  size="sm"
                  glyph="fingerprint"
                  title={labels.noPasskeys}
                  description={labels.noPasskeysDescription}
                />
              ) : (
                <ul className="flex flex-col divide-y divide-neutral/20">
                  {Array.from({ length: passkeyCount }, (_, passkeyIndex) => (
                    <li
                      key={`passkey-${passkeyIndex + 1}`}
                      className="flex h-12 items-center gap-3 text-sm font-medium"
                    >
                      <KeyRound aria-hidden className="size-4" />
                      <bdi dir="ltr">Passkey {passkeyIndex + 1}</bdi>
                    </li>
                  ))}
                </ul>
              )}
              <Highlighted id="passkeys" className="w-fit">
                <Button
                  label={labels.newPasskey.value}
                  color="text"
                  onClick={() => setPasskeyCount(passkeyCount + 1)}
                >
                  {labels.newPasskey}
                </Button>
              </Highlighted>
            </div>
          </ProfileCard>
        </div>
      </div>

      <DangerZone
        title={labels.dangerZone.value}
        description={labels.deleteDescription.value}
        deleteLabel={labels.delete.value}
      />
      <ConfirmationDialog
        isOpen={openDialog === 'name'}
        title={labels.edit}
        confirmLabel={labels.edit.value}
        onConfirm={() => {
          setName(draft.trim() || name);
          closeDialog();
        }}
        onCancel={closeDialog}
      >
        <Input
          aria-label={organization.name.value}
          value={draft}
          onChange={(event) => setDraft(event.currentTarget.value)}
        />
      </ConfirmationDialog>
      <ConfirmationDialog
        isOpen={openDialog === 'password'}
        title={labels.changePassword}
        confirmLabel={labels.changePassword.value}
        onConfirm={closeDialog}
        onCancel={closeDialog}
      />
    </div>
  );
};
