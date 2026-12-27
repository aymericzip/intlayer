import { useSession, useUpdateProject } from '@intlayer/design-system/api';
import {
  Form,
  FormButton,
  FormSwitchSelector,
  useForm,
} from '@intlayer/design-system/form';
import { Save } from '@intlayer/design-system/icons';
import { type FC, useEffect } from 'react';
import { useIntlayer } from 'react-intlayer';
import { z } from 'zod/mini';
import { isSettingsAdmin } from '#components/Dashboard/SettingsSectionLayout/settingsSections';
import {
  SettingsActions,
  SettingsHeader,
  SettingsRow,
  SettingsRows,
} from '../../SettingsSectionLayout';

const autoFillSchema = z.object({
  autoFill: z.boolean(),
});

type AutoFillFormData = z.infer<typeof autoFillSchema>;

export const AutoFillSettings: FC = () => {
  const { session } = useSession();
  const { project } = session ?? {};
  const isProjectAdmin = isSettingsAdmin('project', session?.roles);
  const { mutate: updateProject, isPending: isUpdating } = useUpdateProject();
  const { title, autoFillOnPushToggle, saveButton } =
    useIntlayer('auto-fill-settings');

  const defaultValues: AutoFillFormData = {
    autoFill: project?.autoFill ?? false,
  };

  const form = useForm(autoFillSchema, { defaultValues });

  useEffect(() => {
    form.reset({ autoFill: project?.autoFill ?? false });
  }, [project?.autoFill]);

  const handleSave = (data: AutoFillFormData) => {
    updateProject({ autoFill: data.autoFill });
  };

  return (
    <Form
      onSubmitSuccess={handleSave}
      className="flex w-full flex-col gap-6"
      form={form}
    >
      <SettingsHeader title={title} />

      <SettingsRows>
        <SettingsRow
          title={autoFillOnPushToggle.label}
          description={autoFillOnPushToggle.description}
          control={
            <FormSwitchSelector
              name="autoFill"
              disabled={!isProjectAdmin}
              color="text"
              size="sm"
            />
          }
        />
      </SettingsRows>

      {isProjectAdmin && (
        <SettingsActions>
          <FormButton
            type="submit"
            label={saveButton.ariaLabel.value}
            color="text"
            isLoading={isUpdating}
            disabled={!isProjectAdmin}
            isFullWidth={false}
            Icon={Save}
          >
            {saveButton.text}
          </FormButton>
        </SettingsActions>
      )}
    </Form>
  );
};
