import { useSignInMagicLink } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import {
  Form,
  FormButton,
  FormInput,
  useForm,
  useFormState,
} from '@intlayer/design-system/form';
import { Modal } from '@intlayer/design-system/modal';
import { cn } from '@intlayer/design-system/utils';
import { Mail } from 'lucide-react';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { type MagicLinkForm, useMagicLinkSchema } from './useMagicLinkSchema';

type MagicLinkButtonProps = {
  email?: string;
  className?: string;
  callbackUrl?: string;
};

export const MagicLinkButton: FC<MagicLinkButtonProps> = ({
  email,
  className,
  callbackUrl,
}) => {
  const { text, ariaLabel, successMessage, errorMessage, modal } =
    useIntlayer('magic-link-button');
  const { mutate: signInMagicLink, isPending } = useSignInMagicLink();
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const MagicLinkSchema = useMagicLinkSchema();
  const form = useForm(MagicLinkSchema, {
    defaultValues: {
      email: email ?? '',
    },
  });
  const { isSubmitting } = useFormState(form);

  const handleOpenModal = () => {
    setIsModalOpen(true);
    setStatus('idle');
    form.reset({ email: email ?? '' });
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    form.reset();
  };

  const handleSubmit = (data: MagicLinkForm) => {
    const origin = window.location.href;
    const finalCallbackUrl = callbackUrl
      ? new URL(callbackUrl, window.location.origin).toString()
      : origin;

    signInMagicLink(
      {
        email: data.email,
        callbackURL: finalCallbackUrl,
      },
      {
        onSuccess: () => {
          setStatus('success');

          setTimeout(() => {
            handleCloseModal();
          }, 4000);
        },
        onError: () => {
          setStatus('error');
        },
      }
    );
  };

  return (
    <>
      <div className="flex flex-col gap-2">
        <Button
          variant="outline"
          color="text"
          className={cn('w-full', className)}
          Icon={Mail}
          label={ariaLabel.value}
          onClick={handleOpenModal}
        >
          {text}
        </Button>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={modal.title.value}
        padding="lg"
        hasCloseButton
        border
        borderColor="neutral"
        roundedSize="2xl"
      >
        <div className="mt-6 flex w-full flex-col gap-6">
          <p className="text-sm text-neutral">{modal.description}</p>

          <Form
            onSubmitSuccess={handleSubmit}
            className="flex flex-col gap-4 py-4"
            form={form}
          >
            <FormInput
              name="email"
              id="magic-link-email"
              type="email"
              autoComplete="email"
              placeholder={modal.emailPlaceholder.value}
              isRequired
              autoFocus
            />
            {status === 'success' && (
              <p className="text-xs text-success">{successMessage}</p>
            )}
            {status === 'error' && !isModalOpen && (
              <p className="text-xs text-error">{errorMessage}</p>
            )}

            <div className="flex gap-3">
              <Button
                onClick={handleCloseModal}
                color="text"
                variant="outline"
                disabled={isPending || isSubmitting}
                label={modal.cancelButton.value}
                className="flex-1"
              >
                {modal.cancelButton}
              </Button>
              <FormButton
                type="submit"
                color="text"
                variant="default"
                isLoading={isPending}
                disabled={isPending}
                label={modal.sendButton.value}
                className="flex-1"
              >
                {modal.sendButton}
              </FormButton>
            </div>
          </Form>
        </div>
      </Modal>
    </>
  );
};
