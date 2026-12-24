import { useAddTag } from '@intlayer/design-system/api';
import { Form, FormInputSubmit, useForm } from '@intlayer/design-system/form';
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
  const { keyInput, createTagButton } = useIntlayer('tag-form');

  const onSubmitSuccess: (data: TagFormData) => Promise<void> = async (data) =>
    addTag(data, {
      onSuccess: (response: any) => {
        if (response.data) {
          // The modal keeps the form mounted for the next creation
          form.reset();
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
      <FormInputSubmit
        name="key"
        toolParamDescription="Unique key of the tag."
        id="tag-key-input"
        label={keyInput.label.value}
        description={keyInput.description}
        placeholder={keyInput.placeholder.value}
        isRequired
        onInput={replaceSpacesOnInput}
        submitLabel={createTagButton.ariaLabel.value}
        isLoading={isPending}
      />
    </Form>
  );
};
