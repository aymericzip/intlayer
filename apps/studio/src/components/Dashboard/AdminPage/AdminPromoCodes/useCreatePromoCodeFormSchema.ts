import { useIntlayer } from 'react-intlayer';
import { z } from 'zod/mini';

export const useCreatePromoCodeFormSchema = () => {
  const content = useIntlayer('admin-promo-codes');

  return z
    .object({
      code: z
        .string()
        .check(
          z.minLength(1, content.codeRequiredError.value),
          z.regex(/^[a-zA-Z0-9_-]+$/, content.codeRegexError.value)
        ),
      discountType: z.enum(['amount', 'percentage']),
      discountValue: z.coerce
        .number()
        .check(z.minimum(1, content.discountValueMinError.value)),
      expiresAt: z.optional(z.string()),
      startsAt: z.optional(z.string()),
      plan: z.enum(['all', 'premium', 'enterprise', 'lifetime']),
      period: z.enum(['all', 'monthly', 'yearly']),
      /** Left empty by default: no maximum. */
      maxRedemptions: z.optional(
        z.pipe(
          z.transform((value) => (value === '' ? undefined : value)),
          z.optional(z.coerce.number().check(z.int(), z.minimum(1)))
        )
      ),
      isPublic: z.boolean(),
    })
    .check(
      z.refine(({ isPublic, expiresAt }) => !isPublic || Boolean(expiresAt), {
        error: content.publicNeedsEndError.value,
        path: ['isPublic'],
      })
    );
};

export type CreatePromoCodeFormData = z.infer<
  ReturnType<typeof useCreatePromoCodeFormSchema>
>;
