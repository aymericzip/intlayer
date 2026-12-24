import { useVerifyBackupCode } from '@intlayer/design-system/api';
import {
  Form,
  FormButton,
  FormInput,
  useForm,
} from '@intlayer/design-system/form';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { z } from 'zod/mini';

const backupCodeSchema = z.object({
  code: z.string().check(z.trim(), z.minLength(1)),
});

type BackupCode = z.infer<typeof backupCodeSchema>;

type BackupCodeFormProps = {
  onVerified: () => Promise<void>;
};

/** Second factor for a user without their authenticator app. */
export const BackupCodeForm: FC<BackupCodeFormProps> = ({ onVerified }) => {
  const { codeLabel, codePlaceholder, verifyButton } =
    useIntlayer('backup-code-tab');
  const form = useForm(backupCodeSchema, { defaultValues: { code: '' } });
  const { mutateAsync: verifyBackupCode } = useVerifyBackupCode();

  const handleSubmit = async (data: BackupCode) => {
    const result = await verifyBackupCode(data);

    // better-auth resolves on a wrong code, with `error` set
    if (!result.error) await onVerified();
  };

  return (
    <Form
      isSubmittedOnEnter
      form={form}
      onSubmitSuccess={handleSubmit}
      className="gap-y-3"
    >
      <FormInput
        name="code"
        layoutClassName="px-0"
        label={codeLabel}
        placeholder={codePlaceholder.value}
        autoComplete="one-time-code"
        dir="ltr"
        autoFocus
      />
      <FormButton
        type="submit"
        color="text"
        label={verifyButton.value}
        isFullWidth
      >
        {verifyButton}
      </FormButton>
    </Form>
  );
};
