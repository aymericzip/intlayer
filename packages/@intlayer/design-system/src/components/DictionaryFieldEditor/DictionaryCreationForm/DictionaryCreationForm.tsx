'use client';

import { useAddDictionary } from '@api/index';
import { useSession } from '@api/useAuth';
import {
  Form,
  FormCreateButton,
  FormInput,
  FormInputSubmit,
  FormSelect,
  useForm,
  useWatch,
} from '@components/Form';
import { ModalActions } from '@components/Modal';
import { Select } from '@components/Select';
import { parseItemId } from '@intlayer/core/dictionaryManipulator';
import { replaceSpacesOnInput } from '@utils/replaceSpaces';
import { AnimatePresence, m } from 'framer-motion';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  type DictionaryFormData,
  QUALIFIER_TYPES,
  type QualifierType,
  useDictionarySchema,
} from './useDictionaryFormSchema';

type DictionaryCreationFormProps = {
  onDictionaryCreated?: () => void;
  /** Type of the created dictionary. When omitted, the user picks it. */
  qualifierType?: QualifierType;
};

/** Rendered inside `<Form>` so `useWatch` reads its context. */
const DictionaryCreationFormFields: FC<{
  isPending: boolean;
  hasTypeSelect: boolean;
}> = ({ isPending, hasTypeSelect }) => {
  const {
    keyInput,
    createDictionaryButton,
    qualifierTypeSelect,
    itemInput,
    variantInput,
  } = useIntlayer('dictionary-form');

  const qualifierType = (useWatch({ name: 'qualifierType' }) ??
    'none') as QualifierType;

  const keyInputProps = {
    name: 'key',
    toolParamDescription: 'Unique key of the dictionary, e.g. home-page.',
    label: keyInput.label.value,
    placeholder: keyInput.placeholder.value,
    onInput: replaceSpacesOnInput,
    isRequired: true,
    // The form can load after the modal opened, which then has no field to focus
    autoFocus: true,
  };

  // The key is the only field: the button sits next to it
  if (!hasTypeSelect && qualifierType === 'none') {
    return (
      <FormInputSubmit
        {...keyInputProps}
        submitLabel={createDictionaryButton.ariaLabel.value}
        isLoading={isPending}
      />
    );
  }

  return (
    <>
      <FormInput {...keyInputProps} />

      {hasTypeSelect && (
        <FormSelect
          name="qualifierType"
          label={qualifierTypeSelect.label.value}
          description={qualifierTypeSelect.description.value}
        >
          <Select.Trigger>
            <Select.Value />
          </Select.Trigger>
          <Select.Content>
            {QUALIFIER_TYPES.map((type) => (
              <Select.Item key={type} value={type}>
                {qualifierTypeSelect[type]}
              </Select.Item>
            ))}
          </Select.Content>
        </FormSelect>
      )}

      <AnimatePresence mode="wait">
        {qualifierType === 'item' && (
          <m.div
            key="item-input"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <FormInput
              name="item"
              toolParamDescription="Index of the item in its collection."
              label={itemInput.label.value}
              placeholder={itemInput.placeholder.value}
              description={itemInput.description.value}
              isRequired
            />
          </m.div>
        )}

        {qualifierType === 'variant' && (
          <m.div
            key="variant-input"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <FormInput
              name="variant"
              toolParamDescription="Name of the variant this dictionary holds."
              label={variantInput.label.value}
              placeholder={variantInput.placeholder.value}
              description={variantInput.description.value}
              onInput={replaceSpacesOnInput}
              isRequired
            />
          </m.div>
        )}
      </AnimatePresence>

      <ModalActions hasCancelButton={false}>
        <FormCreateButton
          isLoading={isPending}
          label={createDictionaryButton.ariaLabel.value}
        />
      </ModalActions>
    </>
  );
};

export const DictionaryCreationForm: FC<DictionaryCreationFormProps> = ({
  onDictionaryCreated,
  qualifierType,
}) => {
  const { session } = useSession();
  const { project } = session ?? {};
  const { mutate: addDictionary, isPending } = useAddDictionary();
  const DictionarySchema = useDictionarySchema();
  const form = useForm(DictionarySchema, {
    defaultValues: {
      qualifierType: qualifierType ?? 'none',
    },
  });

  const onSubmitSuccess = (data: DictionaryFormData) => {
    const qualifiers: Record<string, unknown> = {};
    const itemId = data.item?.trim();
    const variant = data.variant?.trim();
    if (data.qualifierType === 'item' && itemId) {
      qualifiers.item = parseItemId(itemId);
    } else if (data.qualifierType === 'variant' && variant) {
      qualifiers.variant = variant;
    }

    addDictionary(
      {
        dictionary: {
          key: data.key,
          // Other projects can be linked later, from the dictionary page
          projectIds: project?.id ? [String(project.id)] : [],
          ...qualifiers,
        },
      },
      {
        onSuccess: () => {
          // The modal keeps the form mounted for the next creation
          form.reset();
          onDictionaryCreated?.();
        },
      }
    );
  };

  return (
    <Form
      toolName="createDictionary"
      toolDescription="Fill the form creating a content dictionary. The user reviews it, then creates it in the current project."
      onSubmitSuccess={onSubmitSuccess}
      className="w-full"
      form={form}
    >
      <DictionaryCreationFormFields
        isPending={isPending}
        hasTypeSelect={!qualifierType}
      />
    </Form>
  );
};
