import { useIntlayer } from 'react-intlayer';
import { z } from 'zod/mini';

export const useDefinePasswordSchema = () => {
  const {
    invalidPasswordLengthError,
    requiredErrorNewPassword,
    invalidTypeErrorNewPassword,
  } = useIntlayer('define-password-form-schema');

  return z.object({
    newPassword: z
      .string({
        error: (issue) =>
          issue.input === undefined
            ? requiredErrorNewPassword.value
            : invalidTypeErrorNewPassword.value,
      })
      .check(z.minLength(8, { error: invalidPasswordLengthError.value })),
  });
};
export type DefinePassword = z.infer<
  ReturnType<typeof useDefinePasswordSchema>
>;
