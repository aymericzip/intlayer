import { useSession, useUpdateProject } from '@intlayer/design-system/api';
import {
  Form,
  FormButton,
  FormInput,
  useForm,
} from '@intlayer/design-system/form';
import { H3 } from '@intlayer/design-system/headers';
import { FolderOpen } from 'lucide-react';
import { type FC, useEffect } from 'react';
import { useIntlayer } from 'react-intlayer';
import { type ProjectFormData, useProjectSchema } from './useProjectFormSchema';

export const ProjectEditionForm: FC = () => {
  const { session } = useSession();
  const isProjectAdmin =
    session?.roles?.includes('project_admin') ||
    session?.roles?.includes('admin');
  const { project } = session ?? {};
  const ProjectSchema = useProjectSchema();
  const { mutate: updateProject, isPending } = useUpdateProject();
  const form = useForm(ProjectSchema);
  const { title, nameInput, editButton } = useIntlayer('project-form');

  const onSubmitSuccess = (data: ProjectFormData) => {
    // The route updates the session's selected project
    if (project?.id) {
      updateProject(data);
    }
  };

  useEffect(() => {
    if (project) {
      form.reset(project);
    }
  }, [form.reset, project]);

  return (
    <>
      <div className="mb-8 flex items-center gap-2">
        <FolderOpen className="size-5" />
        <H3 className="mb-0">{title}</H3>
      </div>

      <Form
        toolName="updateProject"
        toolDescription="Fill the new name of the current project. The user reviews and saves it."
        onSubmitSuccess={onSubmitSuccess}
        className="w-full"
        form={form}
      >
        <FormInput
          name="name"
          toolParamDescription="New name of the project."
          id="project-edit-name"
          label={nameInput.label}
          placeholder={nameInput.placeholder.value}
          isRequired
          disabled={!isProjectAdmin}
        />

        {isProjectAdmin && (
          <FormButton
            className="mt-4 w-full"
            type="submit"
            color="text"
            isLoading={isPending}
            label={editButton.ariaLabel.value}
          >
            {editButton.text}
          </FormButton>
        )}
      </Form>
    </>
  );
};
