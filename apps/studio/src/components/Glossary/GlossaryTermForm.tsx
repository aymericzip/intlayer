import type { GlossaryTermAPI } from '@intlayer/backend-contract/glossary';
import {
  useAddGlossaryTerm,
  useSession,
  useUpdateGlossaryTerm,
} from '@intlayer/design-system/api';
import { useDictionaryAccess } from '@intlayer/design-system/dictionary-field-editor';
import {
  Form,
  FormButton,
  FormCheckbox,
  FormInput,
  useForm,
  useWatch,
} from '@intlayer/design-system/form';
import { ModalActions } from '@intlayer/design-system/modal';
import type { Locale } from '@intlayer/types/allLocales';
import { getLocaleName } from 'intlayer';
import type { FC } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { useGlossaryTermSchema } from './useGlossaryTermSchema';
import {
  getAddedTerm,
  getGlossaryTermFormValues,
  getTermChanges,
  type GlossaryTermFormValues,
} from './utils/glossaryTerms';

type GlossaryTermFormProps = {
  /** Edited term, absent for a new one. */
  term?: GlossaryTermAPI;
  onSaved: () => void;
};

/**
 * Adds or edits a term of the glossary. A reviewer only fills the languages
 * they are given; the term, its meaning and "do not translate" act on every
 * language, and stay locked for them.
 */
export const GlossaryTermForm: FC<GlossaryTermFormProps> = ({
  term,
  onSaved,
}) => {
  const {
    form: labels,
    columns,
    doNotTranslate,
    addTerm,
  } = useIntlayer('glossary-dashboard');
  const { locale: interfaceLocale } = useLocale();
  const { session } = useSession();
  const access = useDictionaryAccess();
  const addGlossaryTerm = useAddGlossaryTerm();
  const updateGlossaryTerm = useUpdateGlossaryTerm();

  const isTranslator = access.write === 'translations';
  const schema = useGlossaryTermSchema({
    isTranslationRequired: isTranslator && !term,
  });
  const form = useForm(schema, {
    defaultValues: getGlossaryTermFormValues(term),
  });
  const isKept = useWatch({ form, name: 'isKept' });

  const { locales: projectLocales = [], defaultLocale } =
    session?.project?.configuration?.internationalization ?? {};
  // The term is written in the default locale, unless it says otherwise
  const locales = [
    ...new Set<string>([
      ...projectLocales.filter((locale) => locale !== defaultLocale),
      ...Object.keys(term?.translations ?? {}),
    ]),
  ];

  const saveTerm = (values: GlossaryTermFormValues) => {
    if (!term?.id) {
      addGlossaryTerm.mutate(getAddedTerm(values), { onSuccess: onSaved });
      return;
    }

    const changes = getTermChanges(term, values);

    if (Object.keys(changes).length === 0) {
      onSaved();
      return;
    }

    updateGlossaryTerm.mutate(
      { termId: term.id, term: changes },
      { onSuccess: onSaved }
    );
  };

  return (
    <Form form={form} onSubmitSuccess={saveTerm} className="w-full">
      <FormInput
        name="term"
        label={columns.term.value}
        disabled={isTranslator && Boolean(term)}
        isRequired
        dir="auto"
      />
      <FormInput
        name="description"
        label={labels.meaning.value}
        description={labels.meaningDescription}
        disabled={isTranslator && Boolean(term)}
        dir="auto"
      />
      <FormCheckbox
        name="isKept"
        inputLabel={doNotTranslate}
        disabled={isTranslator}
      />
      {!isKept &&
        locales.map((locale) => (
          <FormInput
            key={locale}
            name={`translations.${locale}`}
            label={getLocaleName(locale as Locale, interfaceLocale)}
            disabled={access.lockedLocales.includes(locale)}
            lang={locale}
            dir="auto"
          />
        ))}
      <ModalActions>
        <FormButton
          type="submit"
          color="text"
          label={term ? labels.save.value : addTerm.value}
          isLoading={addGlossaryTerm.isPending || updateGlossaryTerm.isPending}
        >
          {term ? labels.save : addTerm}
        </FormButton>
      </ModalActions>
    </Form>
  );
};
