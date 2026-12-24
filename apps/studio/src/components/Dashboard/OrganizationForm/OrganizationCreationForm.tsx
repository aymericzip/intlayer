import type { OrganizationAPI } from '@intlayer/backend-contract/organization';
import { useAddOrganization } from '@intlayer/design-system/api';
import {
  Form,
  FormButton,
  FormInput,
  useForm,
} from '@intlayer/design-system/form';
import { ModalActions } from '@intlayer/design-system/modal';
import { Plus } from 'lucide-react';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  type OrganizationFormData,
  useOrganizationSchema,
} from './useOrganizationFormSchema';

type OrganizationCreationFormProps = {
  onOrganizationCreated?: (organization: OrganizationAPI) => void;
};

export const OrganizationCreationForm: FC<OrganizationCreationFormProps> = ({
  onOrganizationCreated,
}) => {
  const organizationSchema = useOrganizationSchema();
  const { mutate: addOrganization, isPending: isAddingOrganization } =
    useAddOrganization();
  const form = useForm(organizationSchema);
  const { nameInput, createOrganizationButton } =
    useIntlayer('organization-form');

  const onSubmitSuccess = (data: OrganizationFormData) =>
    addOrganization(data, {
      onSuccess: (result) => {
        if (!result.data) return;

        // The backend already made it the active organization.
        onOrganizationCreated?.(result.data);
      },
    });

  return (
    <Form
      toolName="createOrganization"
      toolDescription="Fill the form creating an Intlayer organization. The user reviews and submits it."
      onSubmitSuccess={onSubmitSuccess}
      form={form}
    >
      <FormInput
        name="name"
        toolParamDescription="Name of the new organization."
        id="organization-name-input"
        label={nameInput.label.value}
        placeholder={nameInput.placeholder.value}
        isRequired
      />

      <ModalActions>
        <FormButton
          type="submit"
          color="text"
          isLoading={isAddingOrganization}
          label={createOrganizationButton.ariaLabel.value}
          Icon={Plus}
        >
          {createOrganizationButton.text}
        </FormButton>
      </ModalActions>
    </Form>
  );
};
