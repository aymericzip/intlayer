import type { ListedTagAPI } from '@intlayer/backend-contract/tag';
import {
  useAddTag,
  useAuditTag,
  useSession,
  useUpdateTag,
} from '@intlayer/design-system/api';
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
import { Save, Trash2, WandSparkles } from '@intlayer/design-system/icons';
import { PopoverStatic } from '@intlayer/design-system/popover';
import { type FC, type PropsWithChildren, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { SidebarPinButton } from '#components/Dashboard/SidebarPinButton/SidebarPinButton';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate.ts';
import { useTagSidebar } from '#hooks/useTagSidebar';
import { DeleteTagModal } from './DeleteTagModal';
import { TagPageLayout, type TagPageTab } from './TagPageLayout';
import { type TagFormData, useTagSchema } from './useTagFormSchema';

const TAG_FORM_ID = 'tag-edition-form';

const TAG_FIELDS = ['key', 'name', 'description', 'instructions'] as const;

type TagEditionFormProps = PropsWithChildren<{
  /** Without `id`, the tag is only written in dictionaries: saving creates it. */
  tag: ListedTagAPI;
  tab: TagPageTab;
  onTabChange: (tab: TagPageTab) => void;
}>;

/** Page of a tag: its fields in a tab, the given dictionaries in the other. */
export const TagEditionForm: FC<TagEditionFormProps> = ({
  tag,
  tab,
  onTabChange,
  children,
}) => {
  const navigate = useLocalizedNavigate();
  const TagSchema = useTagSchema();
  const { session } = useSession();
  const canWriteTags = session?.permissions?.includes('tag:write') ?? false;
  const canDeleteTags = session?.permissions?.includes('tag:admin') ?? false;
  const { pin, unpin, isPinned } = useTagSidebar();
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const { mutate: auditTag, isPending: isAuditing } = useAuditTag();
  const { mutate: updateTag, isPending: isUpdating } = useUpdateTag();
  const { mutate: addTag, isPending: isCreating } = useAddTag();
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
  const isSaving = isUpdating || isCreating;

  const handleSubmit = (data: TagFormData) => {
    if (!tag.id) {
      addTag(
        {
          // The dictionaries hold this key
          key: tag.key,
          name: data.name || undefined,
          description: data.description || undefined,
          instructions: data.instructions || undefined,
        },
        {
          onSuccess: (response) => {
            if (response.data) form.reset(response.data);
          },
        }
      );
      return;
    }

    updateTag(
      { tagId: tag.id, tag: data },
      {
        onSuccess: (response) => {
          if (!response.data) return;

          form.reset(response.data);

          // The key is part of the URL
          if (response.data.key !== tag.key) {
            navigate({
              to: '/tags/$tagKey',
              params: { tagKey: response.data.key },
            });
          }
        },
      }
    );
  };

  const handleAudit = () => {
    const tagToAudit = form.getValues();
    auditTag(
      { tag: { ...tag, ...tagToAudit } },
      {
        onSuccess: (response) => {
          if (!response.data?.fileContent) return;

          form.reset({
            ...tagToAudit,
            ...response.data.fileContent,
            ...(!tag.id && { key: tag.key }),
          });
        },
      }
    );
  };

  const formValues = useWatch({ form });
  const isEdited = TAG_FIELDS.some(
    (field) => (formValues[field] ?? '') !== (tag[field] ?? '')
  );

  const deleteButtonElement = tag.id && (
    <FormButton
      type="button"
      variant="hoverable"
      color="error"
      label={deleteButton.ariaLabel.value}
      disabled={!canDeleteTags || isSubmitting || isSaving}
      Icon={Trash2}
      onClick={() => setIsDeleteModalOpen(true)}
    >
      {deleteButton.text}
    </FormButton>
  );
  const saveButtonElement = isEdited && (
    <FormButton
      type="submit"
      form={TAG_FORM_ID}
      color="text"
      className="ms-auto"
      label={editButton.ariaLabel.value}
      disabled={!canWriteTags || isSaving}
      isLoading={isSaving}
      Icon={Save}
    >
      {editButton.text}
    </FormButton>
  );

  return (
    <>
      {tag.id && (
        <DeleteTagModal
          tagId={tag.id}
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          onDelete={() => unpin(tag.key)}
        />
      )}
      <TagPageLayout
        title={tag.name || tag.key}
        tab={tab}
        onTabChange={onTabChange}
        rightContent={
          <SidebarPinButton
            identifier={tag.key}
            isPinned={isPinned(tag.key)}
            onPin={() => pin(tag.key)}
            onUnpin={() => unpin(tag.key)}
          />
        }
        footer={
          tab === 'details' &&
          (deleteButtonElement || saveButtonElement) && (
            <>
              {deleteButtonElement}
              {saveButtonElement}
            </>
          )
        }
      >
        {tab === 'dictionaries' ? (
          children
        ) : (
          <Form
            id={TAG_FORM_ID}
            toolName="updateTag"
            toolDescription="Fill the details of the tag being viewed. The user reviews and saves them."
            onSubmitSuccess={handleSubmit}
            className="flex w-full flex-col gap-8 px-4 md:px-10"
            form={form}
          >
            <div className="flex items-start gap-8 max-md:flex-col-reverse max-md:items-end max-md:gap-4">
              <div className="grid w-full min-w-0 flex-1 grid-cols-2 gap-8 max-md:grid-cols-1">
                <FormEditableFieldInput
                  name="key"
                  toolParamDescription="Unique key of the tag."
                  label={keyInput.label}
                  placeholder={keyInput.placeholder.value}
                  description={keyInput.description}
                  disabled={!tag.id}
                  isRequired
                />
                <FormEditableFieldInput
                  name="name"
                  toolParamDescription="Display name of the tag."
                  label={nameInput.label}
                  placeholder={nameInput.placeholder.value}
                  description={nameInput.description}
                />
              </div>
              {/* Slot of the folded width: the label unfolds over the fields
                instead of pushing them, as in the details of a dictionary */}
              <PopoverStatic
                identifier="audit-tag"
                className="shrink-0 justify-end [@media(hover:hover)]:w-9"
              >
                <FormButton
                  type="button"
                  variant="outline-subtle"
                  roundedSize="sm"
                  isExpanding
                  label={auditButton.label.value}
                  Icon={WandSparkles}
                  onClick={handleAudit}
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
            </div>

            <div className="grid grid-cols-2 gap-8 max-md:grid-cols-1">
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
        )}
      </TagPageLayout>
    </>
  );
};
