import { useIntlayer } from 'react-intlayer';
import { z } from 'zod/mini';

export const useChangePasswordSchema = () => {
  const {
    requiredErrorPassword,
    invalidTypeErrorPassword,
    invalidPasswordLengthError,
    requiredErrorNewPassword,
    invalidTypeErrorNewPassword,
  } = useIntlayer('change-password-form-schema');

  return z.object({
    currentPassword: z
      .string({
        error: (issue) =>
          issue.input === undefined
            ? requiredErrorPassword.value
            : invalidTypeErrorPassword.value,
      })
      .check(z.minLength(1, { error: requiredErrorPassword.value })),
    newPassword: z
      .string({
        error: (issue) =>
          issue.input === undefined
            ? requiredErrorNewPassword.value
            : invalidTypeErrorNewPassword.value,
      })
      .check(z.minLength(8, { error: invalidPasswordLengthError.value })),
    revokeOtherSessions: z._default(z.boolean(), false),
  });
};
export type ChangePassword = z.infer<
  ReturnType<typeof useChangePasswordSchema>
>;
