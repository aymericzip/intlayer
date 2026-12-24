import { useDisableTwoFactor, useSession } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import {
  Form,
  FormButton,
  FormInputPassword,
  useForm,
  useFormState,
} from '@intlayer/design-system/form';
import { Modal, ModalActions } from '@intlayer/design-system/modal';
import type { FC } from 'react';
import { useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  type TwoFactorAuthForm,
  useTwoFactorAuthSchema,
} from './useTwoFactorAuthSchema';

export const DisableTwoFactor: FC = () => {
  const { disableButton, modal } = useIntlayer('two-factor-auth');
  const { revalidateSession } = useSession();
  const { mutateAsync: disableTwoFactor, isPending: isDisablingTwoFactor } =
    useDisableTwoFactor();
  const [isOpen, setIsOpen] = useState(false);

  const TwoFactorAuthSchema = useTwoFactorAuthSchema();
  const form = useForm(TwoFactorAuthSchema);
  const { isSubmitting } = useFormState(form);

  const handleOpenModal = () => {
    setIsOpen(true);
    form.reset();
  };

  const handleCloseModal = () => {
    setIsOpen(false);
    form.reset();
  };

  const handleSubmit = async ({ password }: TwoFactorAuthForm) => {
    const result = await disableTwoFactor({ password });

    // better-auth resolves on a wrong password, with `error` set
    if (result.error) return;

    handleCloseModal();
    await revalidateSession();
  };

  return (
    <>
      <Button
        onClick={handleOpenModal}
        color="text"
        label={disableButton.ariaLabel.value}
      >
        {disableButton.text}
      </Button>

      <Modal
        isOpen={isOpen}
        onClose={handleCloseModal}
        title={modal.disable.title}
        description={modal.disable.description}
        padding="md"
      >
        {isOpen && (
          <Form
            onSubmitSuccess={handleSubmit}
            className="flex w-full flex-col"
            autoComplete
            form={form}
          >
            <FormInputPassword
              name="password"
              id="disable-two-factor-password"
              autoComplete="current-password"
              placeholder={modal.passwordPlaceholder.value}
              isRequired
              autoFocus
            />

            <ModalActions
              isCancelDisabled={isDisablingTwoFactor || isSubmitting}
            >
              <FormButton
                type="submit"
                color="text"
                isLoading={isDisablingTwoFactor}
                label={modal.confirmButton.value}
              >
                {modal.confirmButton}
              </FormButton>
            </ModalActions>
          </Form>
        )}
      </Modal>
    </>
  );
};
