import { Form, FormButton, useForm } from '@intlayer/design-system/form';
import { Check } from '@intlayer/design-system/icons';
import { Modal, ModalActions } from '@intlayer/design-system/modal';
import { useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProjectFormFields } from '#/components/SubmitProjectForm/ProjectFormFields';
import type { SubmitProjectFormData } from '#/components/SubmitProjectForm/useSubmitProjectFormSchema';
import { useSubmitProjectFormSchema } from '#/components/SubmitProjectForm/useSubmitProjectFormSchema';
import { useUpdateShowcaseProject } from '#/hooks/useShowcaseProjects';
import type { ShowcaseProject } from '#/utils/projectActions/types';
import { StatusIcon } from '#components/StatusIcon';

interface EditProjectModalProps {
  project: ShowcaseProject;
  isOpen: boolean;
  onClose: () => void;
  onUpdated: (project: ShowcaseProject) => void;
}

export const EditProjectModal = ({
  project,
  isOpen,
  onClose,
  onUpdated,
}: EditProjectModalProps) => {
  const content = useIntlayer('edit-project-modal');

  const { mutateAsync: updateShowcaseProject } = useUpdateShowcaseProject();
  const schema = useSubmitProjectFormSchema();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const form = useForm(schema, {
    defaultValues: {
      name: project.title,
      url: project.websiteUrl,
      githubUrl: project.githubUrl ?? '',
      useCases: project.tags ?? [],
    },
  });

  const onSubmit = async (data: SubmitProjectFormData) => {
    setError(null);

    try {
      const result = await updateShowcaseProject({
        projectId: project.id,
        name: data.name,
        url: data.url,
        githubUrl: data.githubUrl ?? '',
        useCases: data.useCases,
      });

      setSuccess(true);
      onUpdated(result.data);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : content.failedToUpdateProject.value
      );
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title={success ? content.projectUpdated : content.editProject}
      padding="md"
    >
      {success ? (
        <>
          <StatusIcon status="success" />
          <ModalActions hasCancelButton={false}>
            <FormButton
              type="submit"
              color="text"
              onClick={onClose}
              label={content.close.value}
            >
              {content.close}
            </FormButton>
          </ModalActions>
        </>
      ) : (
        <Form
          onSubmitSuccess={onSubmit}
          className="flex flex-col gap-2"
          form={form}
        >
          <ProjectFormFields />
          {error && (
            <p role="alert" className="text-sm text-error">
              {error}
            </p>
          )}
          <ModalActions>
            <FormButton
              type="submit"
              color="text"
              label={content.saveChanges.value}
              Icon={Check}
            >
              {content.saveChanges}
            </FormButton>
          </ModalActions>
        </Form>
      )}
    </Modal>
  );
};
