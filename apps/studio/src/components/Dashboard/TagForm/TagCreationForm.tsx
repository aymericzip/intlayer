import { useAddTag } from '@intlayer/design-system/api';
import {
  Form,
  FormButton,
  FormInput,
  useForm,
} from '@intlayer/design-system/form';
import { ModalActions } from '@intlayer/design-system/modal';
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
  const { keyInput, createTagButton } = useIntlayer('tag-form');

  const onSubmitSuccess: (data: TagFormData) => Promise<void> = async (data) =>
    addTag(data, {
      onSuccess: (response: any) => {
        if (response.data) {
          onTagCreated?.();
        }
      },
    });

  return (
    <Form
      toolName="createTag"
      toolDescription="Fill the form creating a tag that groups dictionaries. The user reviews and submits it."
      onSubmitSuccess={onSubmitSuccess}
      className="w-full"
      form={form}
    >
      <FormInput
        name="key"
        toolParamDescription="Unique key of the tag."
        id="tag-key-input"
        label={keyInput.label.value}
        description={keyInput.description}
        placeholder={keyInput.placeholder.value}
        isRequired
      />

      <ModalActions>
        <FormButton
          type="submit"
          color="text"
          isLoading={isPending}
          label={createTagButton.ariaLabel.value}
        >
          {createTagButton.text}
        </FormButton>
      </ModalActions>
    </Form>
  );
};
