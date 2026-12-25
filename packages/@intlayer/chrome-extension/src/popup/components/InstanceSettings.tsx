import { Button } from '@intlayer/design-system/button';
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

const INPUT_CLASS_NAME =
  'w-full rounded-lg border border-text/15 bg-transparent px-2 py-1 text-xs focus-visible:outline-2';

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
    <details className="border-t border-text/10 pt-2">
      <summary className="cursor-pointer text-xs text-neutral">
        {title}
        {': '}
        <span dir="ltr">
          {isCloud ? cloud : new URL(instance.studioUrl).host}
        </span>
      </summary>
      <form
        className="mt-2 flex flex-col gap-2"
        noValidate
        onSubmit={(event) => void handleSubmit(event)}
      >
        <label className="flex flex-col gap-1 text-xs">
          {studioUrl}
          <input
            className={INPUT_CLASS_NAME}
            type="url"
            name="studioUrl"
            dir="ltr"
            placeholder="https://studio.example.org"
            defaultValue={isCloud ? '' : instance.studioUrl}
          />
        </label>
        <label className="flex flex-col gap-1 text-xs">
          {backendUrl}
          <input
            className={INPUT_CLASS_NAME}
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
          label={connect.value}
          isLoading={isConnecting}
        >
          {connect}
        </Button>
        {!isCloud && (
          <button
            type="button"
            className="cursor-pointer text-start text-xs underline"
            onClick={() => onInstanceChange(CLOUD_INSTANCE)}
          >
            {useCloud}
          </button>
        )}
      </form>
    </details>
  );
};
