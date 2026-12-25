import { Button } from '@intlayer/design-system/button';
import { Input } from '@intlayer/design-system/input';
import type { FunctionComponent, TargetedSubmitEvent } from 'preact';
import { useIntlayer } from 'preact-intlayer';
import { useState } from 'preact/hooks';
import {
  CLOUD_INSTANCE,
  checkStudioInstance,
  type InstanceError,
  isCloudInstance,
  normalizeInstanceUrl,
  type StudioInstance,
} from '../../instance/studioInstance';

/** Connects the panel to a self-hosted Studio, or back to the hosted one. */
export const InstanceSettings: FunctionComponent<{
  instance: StudioInstance;
  onInstanceChange: (instance: StudioInstance) => void;
}> = ({ instance, onInstanceChange }) => {
  const { title, cloud, studioUrl, backendUrl, connect, useCloud, errors } =
    useIntlayer('instance-settings');
  const [error, setError] = useState<InstanceError | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const isCloud = isCloudInstance(instance);

  const handleSubmit = async (
    event: TargetedSubmitEvent<HTMLFormElement>
  ): Promise<void> => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const nextStudioUrl = normalizeInstanceUrl(
      String(formData.get('studioUrl'))
    );
    const nextBackendUrl = normalizeInstanceUrl(
      String(formData.get('backendUrl'))
    );

    if (!nextStudioUrl || !nextBackendUrl) {
      setError('invalidUrl');
      return;
    }

    const nextInstance = {
      studioUrl: nextStudioUrl,
      backendUrl: nextBackendUrl,
    };

    setError(null);
    setIsConnecting(true);
    // Called before any `await`: the permission prompt needs the click
    const nextError = await checkStudioInstance(nextInstance);
    setIsConnecting(false);

    if (nextError) setError(nextError);
    else onInstanceChange(nextInstance);
  };

  return (
    <details className="border-t border-text/10 pt-3">
      <summary className="cursor-pointer text-xs text-muted-foreground">
        {title}
        {': '}
        <span dir="ltr">
          {isCloud ? cloud : new URL(instance.studioUrl).host}
        </span>
      </summary>
      <form
        className="mt-3 flex flex-col gap-3"
        noValidate
        onSubmit={(event) => void handleSubmit(event)}
      >
        <label className="flex flex-col gap-1.5 text-xs">
          {studioUrl}
          <Input
            size="sm"
            type="url"
            name="studioUrl"
            dir="ltr"
            placeholder="https://studio.example.org"
            defaultValue={isCloud ? '' : instance.studioUrl}
          />
        </label>
        <label className="flex flex-col gap-1.5 text-xs">
          {backendUrl}
          <Input
            size="sm"
            type="url"
            name="backendUrl"
            dir="ltr"
            placeholder="https://back.example.org"
            defaultValue={isCloud ? '' : instance.backendUrl}
          />
        </label>
        {error && (
          <p className="m-0 text-xs text-error" role="alert">
            {errors[error]}
          </p>
        )}
        <Button
          type="submit"
          size="sm"
          color="text"
          roundedSize="full"
          label={connect.value}
          isLoading={isConnecting}
        >
          {connect}
        </Button>
        {!isCloud && (
          <Button
            label={useCloud.value}
            variant="link"
            color="text"
            size="sm"
            onClick={() => onInstanceChange(CLOUD_INSTANCE)}
          >
            {useCloud}
          </Button>
        )}
      </form>
    </details>
  );
};
