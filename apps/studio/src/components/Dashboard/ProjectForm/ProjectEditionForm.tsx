import { useSession, useUpdateProject } from '@intlayer/design-system/api';
import {
  Form,
  FormButton,
  FormInput,
  useForm,
} from '@intlayer/design-system/form';
import { type FC, useEffect } from 'react';
import { useIntlayer } from 'react-intlayer';
import { isSettingsAdmin } from '#components/Dashboard/SettingsSectionLayout/settingsSections';
import { SettingsActions, SettingsHeader } from '../SettingsSectionLayout';
import { type ProjectFormData, useProjectSchema } from './useProjectFormSchema';

export const ProjectEditionForm: FC = () => {
  const { session } = useSession();
  const isProjectAdmin = isSettingsAdmin('project', session?.roles);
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
      <SettingsHeader title={title} className="mb-4" />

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
          <SettingsActions>
            <FormButton
              type="submit"
              color="text"
              isLoading={isPending}
              label={editButton.ariaLabel.value}
            >
              {editButton.text}
            </FormButton>
          </SettingsActions>
        )}
      </Form>
    </>
  );
};
