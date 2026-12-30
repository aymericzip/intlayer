import { useIntlayer } from 'react-intlayer';
import { z } from 'zod/mini';

type GlossaryTermSchemaOptions = {
  /** A translator only adds a term for the languages they are given. */
  isTranslationRequired: boolean;
};

/** Schema of the glossary term form, within the limits of the backend. */
export const useGlossaryTermSchema = ({
  isTranslationRequired,
}: GlossaryTermSchemaOptions) => {
  const { form } = useIntlayer('glossary-dashboard');

  return z
    .object({
      term: z
        .string()
        .check(
          z.trim(),
          z.minLength(1, { error: form.termRequired.value }),
          z.maxLength(200)
        ),
      isKept: z.boolean(),
      translations: z.record(
        z.string(),
        z.optional(z.string().check(z.maxLength(500)))
      ),
      description: z.string().check(z.maxLength(500)),
    })
    .check(
      z.refine(
        ({ translations }) =>
          !isTranslationRequired ||
          Object.values(translations).some((translation) =>
            translation?.trim()
          ),
        { path: ['term'], error: form.translationRequired.value }
      )
    );
};
