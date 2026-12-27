import { Button } from '@intlayer/design-system/button';
import {
  KeyRound,
  Plus,
  RotateCw,
  Trash2 as Trash,
} from '@intlayer/design-system/icons';
import { Input } from '@intlayer/design-system/input';
import { SwitchSelector } from '@intlayer/design-system/switch-selector';
import { type FC, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { ConfirmationDialog } from '../ConfirmationDialog';
import { GuideCard } from '../GuideCard';
import { Highlighted } from '../Highlighted';
import {
  ACCESS_KEYS,
  EXPIRATIONS,
  type Expiration,
  getExpirationDate,
  getMaskedSecret,
  type SampleAccessKey,
} from '../sampleAccessKeys';

type KeyAction = 'create' | 'refresh' | 'delete';

/** Access keys of the project: created, refreshed, then deleted. */
export const AccessKeysPage: FC = () => {
  const { accessKeys: labels, sections } = useIntlayer('studio-guide');
  const { locale } = useLocale();
  const [keys, setKeys] = useState<readonly SampleAccessKey[]>(ACCESS_KEYS);
  const [createdCount, setCreatedCount] = useState(ACCESS_KEYS.length);
  const [action, setAction] = useState<KeyAction>();
  const [selectedId, setSelectedId] = useState<string>();
  const [name, setName] = useState('');
  const [expiration, setExpiration] = useState<Expiration>('1y');
  const dateFormat = new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeZone: 'UTC',
  });

  const close = () => setAction(undefined);
  const ask = (nextAction: KeyAction, clientId: string) => {
    setSelectedId(clientId);
    setAction(nextAction);
  };
  const create = () => {
    const count = createdCount + 1;
    setCreatedCount(count);
    setKeys([
      ...keys,
      {
        clientId: `client-id-${count}`,
        name: name.trim() || 'local',
        expiration,
        secretVersion: 1,
      },
    ]);
    setName('');
    close();
  };
  const refresh = () => {
    setKeys(
      keys.map((key) =>
        key.clientId === selectedId
          ? { ...key, secretVersion: key.secretVersion + 1 }
          : key
      )
    );
    close();
  };
  const remove = () => {
    setKeys(keys.filter(({ clientId }) => clientId !== selectedId));
    close();
  };

  return (
    <>
      <GuideCard title={sections.accessKeys} description={labels.description}>
        {keys.length === 0 && (
          <span className="py-3 text-center text-sm text-muted-foreground">
            {labels.empty}
          </span>
        )}
        {keys.map((key) => {
          const expirationDate = getExpirationDate(key.expiration);

          return (
            <div
              key={key.clientId}
              className="flex flex-col gap-3 border-t border-neutral/20 pt-3"
            >
              <span className="flex items-center gap-2 text-sm font-medium">
                <KeyRound className="size-4 text-muted-foreground" />
                {key.name}
                <span className="ms-auto text-xs font-normal text-muted-foreground">
                  {expirationDate ? (
                    <>
                      {labels.expireOn} {dateFormat.format(expirationDate)}
                    </>
                  ) : (
                    labels.expirations.none
                  )}
                </span>
              </span>
              <span
                dir="ltr"
                className="flex flex-col gap-1 rounded-lg bg-text/5 px-3 py-2 font-mono text-xs text-muted-foreground"
              >
                <span>INTLAYER_CLIENT_ID={key.clientId}</span>
                <span>
                  INTLAYER_CLIENT_SECRET={getMaskedSecret(key.secretVersion)}
                </span>
              </span>
              <span className="flex justify-end gap-3">
                <Highlighted id="delete">
                  <Button
                    label={`${labels.delete.value}: ${key.name}`}
                    Icon={Trash}
                    variant="outline"
                    color="error"
                    size="sm"
                    onClick={() => ask('delete', key.clientId)}
                  >
                    {labels.delete}
                  </Button>
                </Highlighted>
                <Highlighted id="refresh">
                  <Button
                    label={`${labels.refresh.value}: ${key.name}`}
                    Icon={RotateCw}
                    variant="outline"
                    color="text"
                    size="sm"
                    onClick={() => ask('refresh', key.clientId)}
                  >
                    {labels.refresh}
                  </Button>
                </Highlighted>
              </span>
            </div>
          );
        })}
        <Highlighted id="create">
          <Button
            label={labels.create.value}
            Icon={Plus}
            color="text"
            size="sm"
            isFullWidth
            onClick={() => setAction('create')}
          >
            {labels.create}
          </Button>
        </Highlighted>
      </GuideCard>

      <ConfirmationDialog
        isOpen={action === 'create'}
        title={labels.create}
        confirmLabel={labels.create.value}
        onConfirm={create}
        onCancel={close}
      >
        <label className="flex flex-col gap-2 text-xs font-medium">
          {labels.name}
          <Input
            size="sm"
            placeholder={labels.namePlaceholder.value}
            value={name}
            onChange={(event) => setName(event.currentTarget.value)}
          />
        </label>
        <span className="flex flex-col gap-2 text-xs font-medium">
          {labels.expiresAt}
          <SwitchSelector
            size="xs"
            aria-label={labels.expiresAt.value}
            value={expiration}
            choices={EXPIRATIONS.map((choice) => ({
              content: labels.expirations[choice].value,
              value: choice,
            }))}
            onChange={(choice: Expiration) => setExpiration(choice)}
          />
        </span>
      </ConfirmationDialog>
      <ConfirmationDialog
        isOpen={action === 'refresh'}
        title={labels.refreshTitle}
        description={labels.refreshMessage}
        confirmLabel={labels.refresh.value}
        onConfirm={refresh}
        onCancel={close}
      />
      <ConfirmationDialog
        isOpen={action === 'delete'}
        title={labels.deleteTitle}
        description={labels.deleteMessage}
        confirmLabel={labels.delete.value}
        isDangerous
        onConfirm={remove}
        onCancel={close}
      />
    </>
  );
};
