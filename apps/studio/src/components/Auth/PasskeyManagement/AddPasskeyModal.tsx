import {
  Form,
  FormButton,
  FormInput,
  useForm,
} from '@intlayer/design-system/form';
import { Modal, ModalActions } from '@intlayer/design-system/modal';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useAddPasskeySchema } from './useAddPasskeySchema';

type AddPasskeyModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { name: string }) => void;
  isSubmitting: boolean;
};

export const AddPasskeyModal: FC<AddPasskeyModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  isSubmitting,
}) => {
  const AddPasskeySchema = useAddPasskeySchema();
  const form = useForm(AddPasskeySchema, {
    defaultValues: {
      name: '',
    },
  });

  const { modalTitle, modalDescription, nameInput, submitButton } =
    useIntlayer('add-passkey-modal');

  const handleSubmit = (data: { name: string }) => {
    onSubmit(data);
    form.reset();
  };

  const handleClose = () => {
    form.reset();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={modalTitle}
      description={modalDescription}
      padding="md"
    >
      <Form
        toolName="createPasskey"
        toolDescription="Fill the name of a new passkey. The user submits the form and confirms on their device."
        onSubmitSuccess={handleSubmit}
        form={form}
      >
        <FormInput
          name="name"
          toolParamDescription="Name that identifies the passkey, e.g. the device it lives on."
          id="add-passkey-name-input"
          label={nameInput.label.value}
          placeholder={nameInput.placeholder.value}
          isRequired
        />

        <ModalActions isCancelDisabled={isSubmitting}>
          <FormButton
            type="submit"
            color="text"
            isLoading={isSubmitting}
            label={submitButton.ariaLabel.value}
          >
            {submitButton.text}
          </FormButton>
        </ModalActions>
      </Form>
    </Modal>
  );
};
