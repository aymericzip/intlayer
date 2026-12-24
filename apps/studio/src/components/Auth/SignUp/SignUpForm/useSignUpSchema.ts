import { useIntlayer } from 'react-intlayer';
import { z } from 'zod/mini';

export const useSignUpSchema = () => {
  const {
    requiredErrorEmail,
    invalidTypeErrorEmail,
    requiredErrorPassword,
    invalidTypeErrorPassword,
    termsAndConditionsError,
  } = useIntlayer('sign-up-schema');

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
      .check(z.minLength(8, { error: invalidTypeErrorPassword.value })),
    termsAndConditions: z._default(z.boolean(), false).check(
      z.refine((value) => Boolean(value), {
        message: termsAndConditionsError.value,
      })
    ),
  });
};

export type SignUp = z.infer<ReturnType<typeof useSignUpSchema>>;
