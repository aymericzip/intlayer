import {
  Form,
  FormButton,
  FormInputPassword,
  useForm,
} from '@intlayer/design-system/form';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  type DefinePassword,
  useDefinePasswordSchema,
} from './useDefinePasswordSchema';

type DefinePasswordFormProps = {
  onSubmitSuccess: (data: DefinePassword) => Promise<void> | void;
};

export const DefinePasswordForm: FC<DefinePasswordFormProps> = ({
  onSubmitSuccess,
}) => {
  const { newPasswordInput, definePasswordButton } = useIntlayer(
    'define-password-schema'
  );
  const { minimumLength } = useIntlayer('password-rule');
  const form = useForm(useDefinePasswordSchema());

  return (
    <Form
      isSubmittedOnEnter
      onSubmitSuccess={onSubmitSuccess}
      autoComplete
      method="post"
      className="gap-y-3"
      form={form}
    >
      <FormInputPassword
        name="newPassword"
        layoutClassName="px-0"
        label={newPasswordInput.label}
        description={minimumLength}
        placeholder={newPasswordInput.placeholder.value}
        autoComplete="new-password"
        isRequired
        autoFocus
      />
      <FormButton
        isFullWidth
        type="submit"
        color="text"
        label={definePasswordButton.ariaLabel.value}
      >
        {definePasswordButton.text}
      </FormButton>
    </Form>
  );
};
