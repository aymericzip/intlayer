'use client';

import { useAddDictionary, useGetProjects } from '@api/index';
import { useSession } from '@api/useAuth';
import {
  Form,
  FormButton,
  FormInput,
  FormMultiSelect,
  FormSelect,
  useForm,
  useWatch,
} from '@components/Form';
import { ModalActions } from '@components/Modal';
import { MultiSelect, Select } from '@components/Select';
import { parseItemId } from '@intlayer/core/dictionaryManipulator';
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
};

/** Rendered inside `<Form>` so `useWatch` reads its context. */
const DictionaryCreationFormFields: FC<{
  isPending: boolean;
  projectsData: ReturnType<typeof useGetProjects>['data'];
}> = ({ isPending, projectsData }) => {
  const {
    keyInput,
    createDictionaryButton,
    projectInput,
    qualifierTypeSelect,
    itemInput,
    variantInput,
  } = useIntlayer('dictionary-form');

  const qualifierType = (useWatch({ name: 'qualifierType' }) ??
    'none') as QualifierType;

  return (
    <>
      <FormInput
        name="key"
        toolParamDescription="Unique key of the dictionary, e.g. home-page."
        label={keyInput.label.value}
        placeholder={keyInput.placeholder.value}
        isRequired
      />

      <FormMultiSelect name="projectIds" label={projectInput.label.value}>
        <MultiSelect.Trigger
          getBadgeValue={(value) =>
            projectsData?.data?.find((project) => String(project.id) === value)
              ?.name ?? value
          }
        >
          <MultiSelect.Input placeholder={projectInput.placeholder.value} />
        </MultiSelect.Trigger>
        <MultiSelect.Content>
          <MultiSelect.List>
            {projectsData?.data?.map((project) => (
              <MultiSelect.Item
                key={String(project.id)}
                value={String(project.id)}
              >
                {project.name}
              </MultiSelect.Item>
            ))}
          </MultiSelect.List>
        </MultiSelect.Content>
      </FormMultiSelect>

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
            />
          </m.div>
        )}
      </AnimatePresence>

      <ModalActions>
        <FormButton
          type="submit"
          color="text"
          isLoading={isPending}
          label={createDictionaryButton.ariaLabel.value}
        >
          {createDictionaryButton.text}
        </FormButton>
      </ModalActions>
    </>
  );
};

export const DictionaryCreationForm: FC<DictionaryCreationFormProps> = ({
  onDictionaryCreated,
}) => {
  const { session } = useSession();
  const { project } = session ?? {};
  const { mutate: addDictionary, isPending } = useAddDictionary();
  const { data: projectsData } = useGetProjects();
  const DictionarySchema = useDictionarySchema(String(project?.id));
  const form = useForm(DictionarySchema, {
    defaultValues: {
      projectIds: [project?.id],
      qualifierType: 'none',
    },
  });

  const onSubmitSuccess = (data: DictionaryFormData) => {
    const qualifiers: Record<string, unknown> = {};
    const itemId = data.item?.trim();
    if (data.qualifierType === 'item' && itemId) {
      qualifiers.item = parseItemId(itemId);
    } else if (data.qualifierType === 'variant' && data.variant) {
      qualifiers.variant = data.variant;
    }

    addDictionary(
      {
        dictionary: {
          key: data.key,
          projectIds: data.projectIds,
          ...qualifiers,
        },
      },
      {
        onSuccess: () => {
          onDictionaryCreated?.();
        },
      }
    );
  };

  return (
    <Form
      toolName="createDictionary"
      toolDescription="Fill the form creating a content dictionary. The user picks the projects and the dictionary type, then creates it."
      onSubmitSuccess={onSubmitSuccess}
      className="m-auto w-full max-w-100"
      form={form}
    >
      <DictionaryCreationFormFields
        isPending={isPending}
        projectsData={projectsData}
      />
    </Form>
  );
};
