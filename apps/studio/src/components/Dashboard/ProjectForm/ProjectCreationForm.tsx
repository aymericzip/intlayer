import type { ProjectAPI } from '@intlayer/backend-contract/project';
import { useAddProject } from '@intlayer/design-system/api';
import { Form, FormInputSubmit, useForm } from '@intlayer/design-system/form';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { type ProjectFormData, useProjectSchema } from './useProjectFormSchema';

type ProjectCreationFormProps = {
  onProjectCreated?: (project: ProjectAPI) => void;
};

export const ProjectCreationForm: FC<ProjectCreationFormProps> = ({
  onProjectCreated,
}) => {
  const ProjectSchema = useProjectSchema();
  const { mutate: addProject, isPending } = useAddProject();
  const form = useForm(ProjectSchema);
  const { nameInput, createProjectButton } = useIntlayer('project-form');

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
      className="w-full"
    >
      <FormInputSubmit
        name="name"
        toolParamDescription="Name of the new project."
        id="project-name-input"
        label={nameInput.label.value}
        placeholder={nameInput.shortPlaceholder.value}
        isRequired
        // oxlint-disable-next-line jsx-a11y/no-autofocus -- the first project is created in the page, without a modal to focus it
        autoFocus
        submitLabel={createProjectButton.ariaLabel.value}
        isLoading={isPending}
      />
    </Form>
  );
};
