import { useIntlayer } from 'react-intlayer';
import { z } from 'zod/mini';

/** Fields of a tag. Only the key is required: the others can be emptied. */
export const useTagSchema = () => {
  const {
    requiredErrorKey,
    invalidTypeErrorKey,
    requiredErrorName,
    invalidTypeErrorName,
    requiredErrorDescription,
    invalidTypeErrorDescription,
    requiredErrorInstructions,
    invalidTypeErrorInstructions,
  } = useIntlayer('tag-form-schema');

  return z.object({
    key: z
      .string({
        error: (issue) =>
          issue.input === undefined
            ? requiredErrorKey.value
            : invalidTypeErrorKey.value,
      })
      .check(
        z.minLength(1, { error: invalidTypeErrorKey.value }),
        z.maxLength(100, { error: invalidTypeErrorKey.value })
      ),

    name: z.optional(
      z
        .string({
          error: (issue) =>
            issue.input === undefined
              ? requiredErrorName.value
              : invalidTypeErrorName.value,
        })
        .check(z.maxLength(50, { error: invalidTypeErrorName.value }))
    ),

    description: z.optional(
      z.string({
        error: (issue) =>
          issue.input === undefined
            ? requiredErrorDescription.value
            : invalidTypeErrorDescription.value,
      })
    ),

    instructions: z.optional(
      z.string({
        error: (issue) =>
          issue.input === undefined
            ? requiredErrorInstructions.value
            : invalidTypeErrorInstructions.value,
      })
    ),
  });
};

export type TagFormData = z.infer<ReturnType<typeof useTagSchema>>;
