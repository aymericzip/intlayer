import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { CopyButton } from '@intlayer/design-system/copy-button';
import { HideShow } from '@intlayer/design-system/hide-show';
import {
  Plus,
  RefreshCw as RefreshCcw,
  Trash2 as Trash,
} from '@intlayer/design-system/icons';
import { Input } from '@intlayer/design-system/input';
import {
  EmptyState,
  SettingsDetail,
  SettingsHeader,
} from '@intlayer/design-system/studio';
import { SwitchSelector } from '@intlayer/design-system/switch-selector';
import { type FC, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { ConfirmationDialog } from '../ConfirmationDialog';
import { Highlighted } from '../Highlighted';
import {
  ACCESS_KEYS,
  CREATION_DATE,
  EXPIRATIONS,
  type Expiration,
  getExpirationDate,
  getSampleSecret,
  type SampleAccessKey,
} from '../sampleAccessKeys';

type KeyAction = 'create' | 'refresh' | 'delete';

/** Value masked until it is revealed, with a button to copy it. */
const Credential: FC<{ text: string }> = ({ text }) => (
  <div className="flex items-center gap-1" dir="ltr">
    <HideShow
      text={text}
      isSingleLine
      className="min-w-0 flex-1 hover:bg-transparent"
    />
    <CopyButton content={text} />
  </div>
);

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
      <div className="flex w-full min-w-0 flex-col gap-6">
        <SettingsHeader
          title={sections.accessKeys}
          description={labels.description}
          actions={
            <Highlighted id="create">
              <Button
                label={labels.create.value}
                Icon={Plus}
                color="text"
                size="sm"
                onClick={() => setAction('create')}
              >
                {labels.create}
              </Button>
            </Highlighted>
          }
        />
        {keys.length === 0 ? (
          <EmptyState size="sm" glyph="key" title={labels.empty} />
        ) : (
          <>
            {keys.map((key) => {
              const expirationDate = getExpirationDate(key.expiration);

              return (
                <Container
                  key={key.clientId}
                  roundedSize="2xl"
                  border
                  borderColor="neutral"
                  background="none"
                  padding="md"
                  className="flex flex-col gap-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
                    <h4 className="min-w-0 flex-1 basis-40 font-medium wrap-anywhere text-text">
                      {key.name}
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      <Highlighted id="refresh">
                        <Button
                          label={`${labels.refresh.value}: ${key.name}`}
                          Icon={RefreshCcw}
                          variant="outline"
                          color="text"
                          size="sm"
                          onClick={() => ask('refresh', key.clientId)}
                        >
                          {labels.refresh}
                        </Button>
                      </Highlighted>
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
                    </div>
                  </div>
                  <dl className="divide-y divide-neutral/20 border-t border-neutral/20">
                    <SettingsDetail label="clientId">
                      <Credential text={key.clientId} />
                    </SettingsDetail>
                    <SettingsDetail label="clientSecret">
                      <Credential text={getSampleSecret(key.secretVersion)} />
                    </SettingsDetail>
                    <SettingsDetail label={labels.addedOn}>
                      {dateFormat.format(CREATION_DATE)}
                    </SettingsDetail>
                    <SettingsDetail label={labels.expireOn}>
                      {expirationDate ? dateFormat.format(expirationDate) : '-'}
                    </SettingsDetail>
                  </dl>
                </Container>
              );
            })}
            <p className="text-sm text-error">{labels.warning}</p>
          </>
        )}
      </div>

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
