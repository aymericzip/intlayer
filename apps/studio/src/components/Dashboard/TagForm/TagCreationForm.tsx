import { useAddTag } from '@intlayer/design-system/api';
import {
  Form,
  FormAutoSizedTextArea,
  FormButton,
  FormInput,
  useForm,
} from '@intlayer/design-system/form';
import { ModalActions } from '@intlayer/design-system/modal';
import { replaceSpacesOnInput } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { type TagFormData, useTagSchema } from './useTagFormSchema';

type TagCreationFormProps = {
  onTagCreated?: () => void;
};

export const TagCreationForm: FC<TagCreationFormProps> = ({ onTagCreated }) => {
  const TagSchema = useTagSchema();
  const { mutate: addTag, isPending } = useAddTag();
  const form = useForm(TagSchema);
  const {
    keyInput,
    nameInput,
    descriptionInput,
    instructionsInput,
    createTagButton,
  } = useIntlayer('tag-form');

  const handleSubmit = ({
    key,
    name,
    description,
    instructions,
  }: TagFormData) =>
    addTag(
      {
        key,
        // A field typed then emptied is left out
        name: name || undefined,
        description: description || undefined,
        instructions: instructions || undefined,
      },
      {
        onSuccess: (response) => {
          if (!response.data) return;

          // The modal keeps the form mounted for the next creation
          form.reset();
          onTagCreated?.();
        },
      }
    );

  return (
    <Form
      toolName="createTag"
      toolDescription="Fill the form creating a tag that groups dictionaries. The user reviews and submits it."
      onSubmitSuccess={handleSubmit}
      className="w-full"
      form={form}
    >
      <FormInput
        name="key"
        toolParamDescription="Unique key of the tag."
        label={keyInput.label}
        description={keyInput.description}
        placeholder={keyInput.placeholder.value}
        isRequired
        onInput={replaceSpacesOnInput}
      />
      <FormInput
        name="name"
        toolParamDescription="Display name of the tag."
        label={nameInput.label}
        description={nameInput.description}
        placeholder={nameInput.placeholder.value}
      />
      <FormAutoSizedTextArea
        name="description"
        toolParamDescription="What the tag groups."
        label={descriptionInput.label}
        description={descriptionInput.description}
        placeholder={descriptionInput.placeholder.value}
      />
      <FormAutoSizedTextArea
        name="instructions"
        toolParamDescription="Instructions given to the AI when it translates dictionaries with this tag."
        label={instructionsInput.label}
        description={instructionsInput.description}
        placeholder={instructionsInput.placeholder.value}
      />
      <ModalActions>
        <FormButton
          type="submit"
          color="text"
          label={createTagButton.ariaLabel.value}
          isLoading={isPending}
        >
          {createTagButton.text}
        </FormButton>
      </ModalActions>
    </Form>
  );
};
