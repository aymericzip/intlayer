import type { Webhook } from '@intlayer/backend-contract/project';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { Pencil, Play, Trash2 as Trash } from '@intlayer/design-system/icons';
import { SwitchSelector } from '@intlayer/design-system/switch-selector';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';

type WebhookItemProps = {
  webhook: Webhook;
  isProjectAdmin: boolean;
  /** The list is being saved. */
  isSaving: boolean;
  /** The webhook is saved and enabled, and no other one is running. */
  isTriggerable: boolean;
  isTriggering: boolean;
  onToggle: (isEnabled: boolean) => void;
  onTrigger: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

/** A webhook with its on/off switch, and the button that runs it alone. */
export const WebhookItem: FC<WebhookItemProps> = ({
  webhook,
  isProjectAdmin,
  isSaving,
  isTriggerable,
  isTriggering,
  onToggle,
  onTrigger,
  onEdit,
  onDelete,
}) => {
  const { webhooksSection } = useIntlayer('build-settings');
  const { list, modal } = webhooksSection;

  return (
    <Container
      roundedSize="2xl"
      border={true}
      background="none"
      borderColor="neutral"
      className="flex-row items-center justify-between gap-4 px-4 py-3"
    >
      <SwitchSelector
        value={Boolean(webhook.enabled)}
        onChange={onToggle}
        disabled={!isProjectAdmin || isSaving}
        color="text"
        size="sm"
        className="shrink-0"
        aria-label={`${modal.enabledLabel.value}: ${webhook.name}`}
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="truncate text-sm font-medium">{webhook.name}</span>
        <span className="block truncate text-xs text-neutral">
          <bdi dir="ltr">{webhook.url}</bdi>
        </span>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Button
          variant="hoverable"
          color="text"
          size="icon-sm"
          disabled={!isProjectAdmin || !isTriggerable}
          isLoading={isTriggering}
          onClick={onTrigger}
          label={list.trigger.value}
          Icon={Play}
        />
        <Button
          variant="hoverable"
          color="text"
          size="icon-sm"
          disabled={!isProjectAdmin}
          onClick={onEdit}
          label={list.edit.value}
          Icon={Pencil}
        />
        <Button
          variant="hoverable"
          color="text"
          className="hover:text-error"
          size="icon-sm"
          disabled={!isProjectAdmin}
          onClick={onDelete}
          label={list.delete.value}
          Icon={Trash}
        />
      </div>
    </Container>
  );
};
