import type { TagAPI } from '@intlayer/backend-contract/tag';
import {
  useAuditTag,
  useSession,
  useUpdateTag,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import {
  Form,
  FormButton,
  FormEditableFieldInput,
  FormEditableFieldTextArea,
  useForm,
  useFormState,
  useWatch,
} from '@intlayer/design-system/form';
import {
  ArrowLeft,
  Save,
  WandSparkles,
  CircleX as XCircle,
} from '@intlayer/design-system/icons';
import { PopoverStatic } from '@intlayer/design-system/popover';
import { App_Dashboard_Tags_Path } from '@intlayer/design-system/routes';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate.ts';
import { DeleteTagModal } from './DeleteTagModal';
import { type TagFormData, useTagSchema } from './useTagFormSchema';

type TagEditionFormProps = {
  tag: TagAPI;
  showReturnButton?: boolean;
};

export const TagEditionForm: FC<TagEditionFormProps> = ({
  tag,
  showReturnButton = true,
}) => {
  const navigate = useLocalizedNavigate();
  const TagSchema = useTagSchema();
  const { session } = useSession();
  const canWriteTags = session?.permissions?.includes('tag:write') ?? false;
  const canDeleteTags = session?.permissions?.includes('tag:admin') ?? false;
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const { mutate: auditTag, isPending: isAuditing } = useAuditTag();
  const { mutate: updateTag, isPending: isUpdating } = useUpdateTag();
  const form = useForm(TagSchema, {
    defaultValues: tag,
  });
  const { isSubmitting } = useFormState(form);
  const {
    keyInput,
    nameInput,
    descriptionInput,
    instructionsInput,
    editButton,
    auditButton,
    deleteButton,
  } = useIntlayer('tag-form');
  const { returnToTagList } = useIntlayer('tag-details');

  const onSubmitSuccess = (data: TagFormData) => {
    updateTag(
      { tagId: tag.id, tag: data },
      {
        onSuccess: (response) => {
          if (response.data) {
            form.reset(response.data);
          }
        },
      }
    );
  };

  const handleOnAuditFile = () => {
    const tagToAudit = form.getValues();
    auditTag(
      { tag: { ...tag, ...tagToAudit } },
      {
        onSuccess: (response) => {
          if (!response.data?.fileContent) return;

          form.reset({ ...tagToAudit, ...response.data.fileContent });
        },
      }
    );
  };

  const formValues = useWatch({ form });
  const isEdited = Boolean(
    tag &&
    (formValues.key !== tag.key ||
      formValues.name !== tag.name ||
      formValues.description !== tag.description ||
      formValues.instructions !== tag.instructions)
  );

  return (
    <>
      <DeleteTagModal
        tag={tag}
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
      />
      <Form
        toolName="updateTag"
        toolDescription="Fill the details of the tag being viewed. The user reviews and saves them."
        onSubmitSuccess={onSubmitSuccess}
        className="flex w-full flex-col gap-8"
        form={form}
      >
        <div className="flex items-center gap-2 px-4 md:px-10">
          {showReturnButton && (
            <Button
              type="button"
              onClick={() => navigate({ to: App_Dashboard_Tags_Path })}
              variant="hoverable"
              className="z-10 me-auto"
              color="text"
              Icon={ArrowLeft}
              label={returnToTagList.label.value}
            >
              {returnToTagList.text}
            </Button>
          )}

          <div className="flex items-center gap-2 max-md:flex-col">
            <PopoverStatic
              identifier="audit-tag"
              className="ms-auto max-md:w-full"
            >
              <FormButton
                type="button"
                label={auditButton.label.value}
                Icon={WandSparkles}
                isExpanding
                variant="outline"
                color="neutral"
                className="max-md:w-full"
                onClick={handleOnAuditFile}
                disabled={!canWriteTags || isSubmitting || isAuditing}
                isLoading={isAuditing}
              >
                {auditButton.label}
              </FormButton>
              <PopoverStatic.Detail identifier="audit-tag" xAlign="end">
                <Container padding="sm" roundedSize="xl">
                  <span className="text-nowrap">{auditButton.popover}</span>
                </Container>
              </PopoverStatic.Detail>
            </PopoverStatic>

            <FormButton
              type="button"
              variant="outline"
              color="error"
              isLoading={isUpdating}
              label={deleteButton.ariaLabel.value}
              disabled={!canDeleteTags || isSubmitting || isUpdating}
              Icon={XCircle}
              onClick={() => setIsDeleteModalOpen(true)}
            >
              {deleteButton.text}
            </FormButton>
            {isEdited && (
              <FormButton
                type="submit"
                color="text"
                label={editButton.ariaLabel.value}
                disabled={!canWriteTags || isUpdating}
                isLoading={isUpdating}
                Icon={Save}
              >
                {editButton.text}
              </FormButton>
            )}
          </div>
        </div>

        <div className="flex size-full gap-8 px-4 max-md:flex-col md:px-10">
          <FormEditableFieldInput
            name="key"
            toolParamDescription="Unique key of the tag."
            id="tag-key-input"
            label={keyInput.label.value}
            placeholder={keyInput.placeholder.value}
            description={keyInput.description}
            isRequired
          />

          <FormEditableFieldInput
            name="name"
            toolParamDescription="Display name of the tag."
            id="tag-name-input"
            label={nameInput.label}
            placeholder={nameInput.placeholder.value}
            description={nameInput.description}
          />
        </div>

        <div className="flex size-full flex-1 gap-8 px-4 max-md:flex-col md:px-10">
          <FormEditableFieldTextArea
            name="description"
            toolParamDescription="What the tag groups."
            label={descriptionInput.label}
            placeholder={descriptionInput.placeholder.value}
            description={descriptionInput.description}
          />

          <FormEditableFieldTextArea
            name="instructions"
            toolParamDescription="Instructions given to the AI when it translates dictionaries with this tag."
            label={instructionsInput.label}
            placeholder={instructionsInput.placeholder.value}
            description={instructionsInput.description}
          />
        </div>
      </Form>
    </>
  );
};
