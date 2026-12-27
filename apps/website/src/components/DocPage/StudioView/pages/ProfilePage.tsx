import { Avatar } from '@intlayer/design-system/avatar';
import { Button } from '@intlayer/design-system/button';
import { Lock, Pencil, Plus } from '@intlayer/design-system/icons';
import { Input } from '@intlayer/design-system/input';
import { TechLogo } from '@intlayer/design-system/tech-logo';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ConfirmationDialog } from '../ConfirmationDialog';
import { GuideBadge, GuideCard } from '../GuideCard';
import { Highlighted } from '../Highlighted';
import { ORGANIZATION_MEMBERS } from '../sampleMembers';
import { DangerZone } from './DangerZone';

const ACCOUNTS = [
  { id: 'google', name: 'Google' },
  { id: 'github', name: 'GitHub' },
  { id: 'gitlab', name: 'GitLab' },
] as const;

type AccountId = (typeof ACCOUNTS)[number]['id'];

/** Account of the person using Studio. */
export const ProfilePage: FC = () => {
  const { profile: labels, organization } = useIntlayer('studio-guide');
  const [connectedIds, setConnectedIds] = useState<readonly AccountId[]>([
    'github',
  ]);
  const [isTwoFactorEnabled, setIsTwoFactorEnabled] = useState(false);
  const [passkeyCount, setPasskeyCount] = useState(0);
  const [{ name: initialName, email }] = ORGANIZATION_MEMBERS;
  const [name, setName] = useState(initialName);
  const [draft, setDraft] = useState(initialName);
  const [openDialog, setOpenDialog] = useState<'name' | 'password'>();
  const closeDialog = () => setOpenDialog(undefined);

  const toggleAccount = (id: AccountId) =>
    setConnectedIds(
      connectedIds.includes(id)
        ? connectedIds.filter((connectedId) => connectedId !== id)
        : [...connectedIds, id]
    );

  return (
    <>
      <GuideCard>
        <div className="flex flex-wrap items-center gap-3">
          <Avatar fullname={name} size="lg" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="font-medium">{name}</span>
            <span className="text-xs text-muted-foreground">{email}</span>
          </span>
          <Highlighted id="password">
            <Button
              label={labels.changePassword.value}
              Icon={Lock}
              variant="outline"
              color="text"
              size="sm"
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
              size="sm"
              onClick={() => setOpenDialog('name')}
            >
              {labels.edit}
            </Button>
          </Highlighted>
        </div>
      </GuideCard>
      <div className="grid gap-3 md:grid-cols-2">
        <GuideCard title={labels.connectedAccounts}>
          <Highlighted id="accounts" className="flex flex-col">
            {ACCOUNTS.map(({ id, name: accountName }) => {
              const isConnected = connectedIds.includes(id);
              const action = isConnected ? labels.disconnect : labels.connect;

              return (
                <span
                  key={id}
                  className="flex h-11 items-center gap-3 border-t border-neutral/20 text-sm first:border-t-0"
                >
                  <TechLogo name={id} className="size-4" />
                  <span className="flex-1">{accountName}</span>
                  <Button
                    label={`${action.value}: ${accountName}`}
                    variant="outline"
                    color="text"
                    size="sm"
                    onClick={() => toggleAccount(id)}
                  >
                    {action}
                  </Button>
                </span>
              );
            })}
          </Highlighted>
        </GuideCard>
        <div className="flex flex-col gap-3">
          <GuideCard
            title={labels.twoFactor}
            aside={
              <GuideBadge>
                {isTwoFactorEnabled ? labels.enabled : labels.disabled}
              </GuideBadge>
            }
          >
            <Highlighted id="two-factor">
              <Button
                label={labels.twoFactor.value}
                color="text"
                size="sm"
                isFullWidth
                onClick={() => setIsTwoFactorEnabled(!isTwoFactorEnabled)}
              >
                {isTwoFactorEnabled
                  ? labels.disableTwoFactor
                  : labels.enableTwoFactor}
              </Button>
            </Highlighted>
          </GuideCard>
          <GuideCard
            title={labels.passkeys}
            description={passkeyCount === 0 ? labels.noPasskeys : undefined}
            aside={passkeyCount > 0 && <GuideBadge>{passkeyCount}</GuideBadge>}
          >
            <Highlighted id="passkeys" className="w-fit">
              <Button
                label={labels.newPasskey.value}
                Icon={Plus}
                color="text"
                size="sm"
                onClick={() => setPasskeyCount(passkeyCount + 1)}
              >
                {labels.newPasskey}
              </Button>
            </Highlighted>
          </GuideCard>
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
          size="sm"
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
    </>
  );
};
