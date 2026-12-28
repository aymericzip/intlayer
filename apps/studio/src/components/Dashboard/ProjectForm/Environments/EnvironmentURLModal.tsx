import { MagneticButton } from '@intlayer/design-system/button';
import { Input } from '@intlayer/design-system/input';
import { Modal, ModalActions } from '@intlayer/design-system/modal';
import { type FC, type FormEvent, useId, useState } from 'react';
import { useIntlayer } from 'react-intlayer';

/** Whether a value is an absolute http(s) URL. */
const isWebURL = (value: string): boolean =>
  URL.canParse(value) && /^https?:$/.test(new URL(value).protocol);

type EnvironmentURLModalProps = {
  environmentName: string;
  /** URL of the environment, none when it uses the one of the project. */
  applicationURL?: string;
  /** URL used when the environment has none. */
  projectURL?: string;
  isSaving: boolean;
  /** Receives `undefined` to use the URL of the project. */
  onSave: (applicationURL: string | undefined) => void;
  onClose: () => void;
};

/** Edits the URL the application is served on in an environment. */
export const EnvironmentURLModal: FC<EnvironmentURLModalProps> = ({
  environmentName,
  applicationURL = '',
  projectURL,
  isSaving,
  onSave,
  onClose,
}) => {
  const { editUrl, urlDescription, urlLabel, invalidUrl, saveUrl } =
    useIntlayer('environments-form');
  const [value, setValue] = useState(applicationURL);
  const [isInvalid, setIsInvalid] = useState(false);
  const inputId = useId();
  const errorId = useId();

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const url = value.trim();

    if (url && !isWebURL(url)) {
      setIsInvalid(true);
      return;
    }

    onSave(url || undefined);
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={editUrl({ name: environmentName })}
      padding="md"
    >
      <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
        <p className="text-sm text-neutral">{urlDescription}</p>
        <div className="flex flex-col gap-2">
          <label htmlFor={inputId} className="text-sm font-medium">
            {urlLabel}
          </label>
          <Input
            id={inputId}
            type="url"
            dir="ltr"
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
              setIsInvalid(false);
            }}
            placeholder={projectURL ?? 'https://staging.example.com'}
            aria-invalid={isInvalid}
            aria-describedby={isInvalid ? errorId : undefined}
          />
          {isInvalid && (
            <span id={errorId} className="text-xs font-medium text-error">
              {invalidUrl}
            </span>
          )}
        </div>
        <ModalActions>
          <MagneticButton
            type="submit"
            color="text"
            label={saveUrl.value}
            isLoading={isSaving}
          >
            {saveUrl}
          </MagneticButton>
        </ModalActions>
      </form>
    </Modal>
  );
};
