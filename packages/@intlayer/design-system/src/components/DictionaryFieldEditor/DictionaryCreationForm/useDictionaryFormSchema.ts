import { useIntlayer } from 'react-intlayer';
import { z } from 'zod/mini';

export const QUALIFIER_TYPES = ['none', 'item', 'variant'] as const;
export type QualifierType = (typeof QUALIFIER_TYPES)[number];

export const useDictionarySchema = () => {
  const {
    requiredErrorName,
    invalidTypeErrorName,
    requiredErrorItem,
    requiredErrorVariant,
  } = useIntlayer('dictionary-form-schema');

  return z
    .object({
      key: z._default(
        z
          .string({
            error: (issue) =>
              issue.input === undefined
                ? requiredErrorName.value
                : invalidTypeErrorName.value,
          })
          .check(z.minLength(1, { error: invalidTypeErrorName.value })),
        ''
      ),
      qualifierType: z._default(z.enum(QUALIFIER_TYPES), 'none'),
      /** A position (`1`) or a string id; parsed with `parseItemId` on submit. */
      item: z.optional(z.string()),
      variant: z.optional(z.string()),
    })
    .check(
      z.refine(
        ({ qualifierType, item }) =>
          qualifierType !== 'item' || Boolean(item?.trim()),
        {
          error: requiredErrorItem.value,
          path: ['item'],
        }
      ),
      z.refine(
        ({ qualifierType, variant }) =>
          qualifierType !== 'variant' || Boolean(variant?.trim()),
        {
          error: requiredErrorVariant.value,
          path: ['variant'],
        }
      )
    );
};

export type DictionaryFormData = z.infer<
  ReturnType<typeof useDictionarySchema>
>;
