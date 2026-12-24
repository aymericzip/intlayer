import { useVerifyTotp } from '@intlayer/design-system/api';
import {
  Form,
  FormButton,
  FormOTP,
  useForm,
} from '@intlayer/design-system/form';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { z } from 'zod/mini';

const CODE_LENGTH = 6;

const totpSchema = z.object({
  code: z.string().check(z.length(CODE_LENGTH)),
});

type AuthenticatorFormProps = {
  onVerified: () => Promise<void>;
};

/** Second factor from an authenticator app, sent at the last digit. */
export const AuthenticatorForm: FC<AuthenticatorFormProps> = ({
  onVerified,
}) => {
  const { codeLabel, codePlaceholder, verifyButton } = useIntlayer('totp-form');
  const { mutateAsync: verifyTotp, isPending } = useVerifyTotp();
  const form = useForm(totpSchema, { defaultValues: { code: '' } });

  const verify = async (code: string) => {
    if (isPending) return;

    const result = await verifyTotp({ code });

    // better-auth resolves on a wrong code, with `error` set
    if (result.error) {
      form.reset({ code: '' });
      return;
    }

    await onVerified();
  };

  return (
    <Form
      form={form}
      onSubmitSuccess={({ code }) => verify(code)}
      className="items-center gap-y-3"
    >
      <FormOTP
        name="code"
        maxLength={CODE_LENGTH}
        aria-label={codeLabel.value}
        placeholder={codePlaceholder.value}
        onComplete={verify}
        containerClassName="justify-center"
        autoFocus
      />
      <FormButton
        type="submit"
        color="text"
        label={verifyButton.value}
        isLoading={isPending}
        isFullWidth
      >
        {verifyButton}
      </FormButton>
    </Form>
  );
};
