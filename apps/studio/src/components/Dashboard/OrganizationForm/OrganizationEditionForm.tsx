import { useSession, useUpdateOrganization } from '@intlayer/design-system/api';
import {
  Form,
  FormButton,
  FormInput,
  useForm,
} from '@intlayer/design-system/form';
import { type FC, useEffect } from 'react';
import { useIntlayer } from 'react-intlayer';
import { SettingsActions, SettingsHeader } from '../SettingsSectionLayout';
import {
  type OrganizationFormData,
  useOrganizationSchema,
} from './useOrganizationFormSchema';

export const OrganizationEditionForm: FC = () => {
  const { session } = useSession();
  const { organization, roles } = session ?? {};
  const isOrganizationAdmin =
    roles?.includes('org_admin') || roles?.includes('admin');

  const OrganizationSchema = useOrganizationSchema();
  const { mutate: updateOrganization, isPending } = useUpdateOrganization();
  const form = useForm(OrganizationSchema);
  const { title, nameInput, editButton } = useIntlayer('organization-form');

  const onSubmitSuccess = (data: OrganizationFormData) => {
    updateOrganization(data);
  };

  useEffect(() => {
    if (organization) {
      form.reset(organization);
    }
  }, [form.reset, organization]);

  return (
    <>
      <SettingsHeader title={title} className="mb-4" />
      <Form
        toolName="updateOrganization"
        toolDescription="Fill the new name of the current organization. The user reviews and saves it."
        onSubmitSuccess={onSubmitSuccess}
        className="w-full"
        form={form}
      >
        <FormInput
          name="name"
          toolParamDescription="New name of the organization."
          id="organization-edit-name"
          label={nameInput.label.value}
          placeholder={nameInput.placeholder.value}
          isRequired
          defaultValue={organization?.name}
          disabled={!isOrganizationAdmin}
        />

        <SettingsActions>
          <FormButton
            type="submit"
            color="text"
            disabled={!isOrganizationAdmin || isPending || !organization}
            isLoading={isPending}
            label={editButton.ariaLabel.value}
          >
            {editButton.text}
          </FormButton>
        </SettingsActions>
      </Form>
    </>
  );
};
