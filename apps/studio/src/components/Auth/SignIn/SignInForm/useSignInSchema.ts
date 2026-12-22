import { useIntlayer } from 'react-intlayer';
import { z } from 'zod/mini';

export const useSignInSchema = () => {
  const {
    requiredErrorEmail,
    invalidTypeErrorEmail,
    requiredErrorPassword,
    invalidTypeErrorPassword,
  } = useIntlayer('sign-in-schema');

  return z.object({
    email: z.email({
      error: (issue) =>
        !issue.input ? requiredErrorEmail.value : invalidTypeErrorEmail.value,
    }),
    password: z
      .string({
        error: (issue) =>
          issue.input === undefined
            ? requiredErrorPassword.value
            : invalidTypeErrorPassword.value,
      })
      .check(z.minLength(1, { error: requiredErrorPassword.value })),
    rememberMe: z._default(z.boolean(), false),
  });
};
export type SignIn = z.infer<ReturnType<typeof useSignInSchema>>;
