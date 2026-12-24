import type { ProjectAPI } from '@intlayer/backend-contract/project';
import { useAddProject } from '@intlayer/design-system/api';
import {
  Form,
  FormButton,
  FormInput,
  useForm,
} from '@intlayer/design-system/form';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { type ProjectFormData, useProjectSchema } from './useProjectFormSchema';

type ProjectCreationFormProps = {
  onProjectCreated?: (project: ProjectAPI) => void;
  layout?: 'stacked' | 'inline';
};

export const ProjectCreationForm: FC<ProjectCreationFormProps> = ({
  onProjectCreated,
  layout = 'stacked',
}) => {
  const ProjectSchema = useProjectSchema();
  const { mutate: addProject, isPending } = useAddProject();
  const form = useForm(ProjectSchema);
  const { nameInput, createProjectButton } = useIntlayer('project-form');
  const isInline = layout === 'inline';

  const onSubmitSuccess = (data: ProjectFormData) =>
    addProject(data, {
      onSuccess: (result) => {
        // The backend already made it the active project.
        if (result.data) onProjectCreated?.(result.data);
      },
    });

  return (
    <Form
      toolName="createProject"
      toolDescription="Fill the form creating a project in the current organization. The user reviews and submits it."
      onSubmitSuccess={onSubmitSuccess}
      form={form}
      className={
        isInline
          ? 'flex w-full flex-col gap-2 sm:flex-row sm:items-start'
          : 'w-full'
      }
    >
      <FormInput
        name="name"
        toolParamDescription="Name of the new project."
        id="project-name-input"
        label={nameInput.label.value}
        placeholder={
          isInline
            ? nameInput.shortPlaceholder.value
            : nameInput.placeholder.value
        }
        isRequired
        className={isInline ? 'h-10 py-0 text-sm md:py-0' : undefined}
        layoutClassName={
          isInline
            ? 'min-w-0 w-auto flex-1 gap-1 px-0 py-0 [&>div:first-child]:sr-only'
            : undefined
        }
      />

      <FormButton
        className={
          isInline
            ? 'h-10 w-full shrink-0 px-5 text-sm sm:w-auto'
            : 'mt-4 w-full'
        }
        size={isInline ? 'custom' : undefined}
        type="submit"
        color="text"
        isLoading={isPending}
        label={createProjectButton.ariaLabel.value}
      >
        {createProjectButton.text}
      </FormButton>
    </Form>
  );
};
