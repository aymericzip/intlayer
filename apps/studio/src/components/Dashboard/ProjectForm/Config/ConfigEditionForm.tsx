import type { ProjectConfiguration } from '@intlayer/backend-contract/project';
import {
  usePushProjectConfiguration,
  useSession,
} from '@intlayer/design-system/api';
import { Badge } from '@intlayer/design-system/badge';
import {
  Form,
  FormAutoSizedTextArea,
  FormButton,
  FormInput,
  FormInputPassword,
  FormMultiSelect,
  FormSelect,
  useForm,
  useWatch,
} from '@intlayer/design-system/form';
import { Modal, ModalActions } from '@intlayer/design-system/modal';
import { MultiSelect, Select } from '@intlayer/design-system/select';
import { ALL_LOCALES } from '@intlayer/types/allLocales';
import { AiProviders, type URLType } from '@intlayer/types/config';
import { getLocaleName, type Locale } from 'intlayer';
import { Save } from 'lucide-react';
import {
  type FC,
  type PropsWithChildren,
  type ReactNode,
  useEffect,
  useMemo,
} from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { formatMaskedAPIKey } from '#utils/formatMaskedAPIKey';
import {
  type ConfigFormData,
  parseURLLines,
  useConfigFormSchema,
} from './useConfigFormSchema';

type ConfigFieldsetProps = PropsWithChildren<{ title: ReactNode }>;

/** Group of fields of the form, under its title. */
const ConfigFieldset: FC<ConfigFieldsetProps> = ({ title, children }) => (
  <fieldset className="flex min-w-0 flex-col gap-4">
    <legend className="mb-4 w-full border-b border-neutral/20 pb-2 text-base font-medium text-text">
      {title}
    </legend>
    {children}
  </fieldset>
);

type ConfigEditionFormProps = {
  projectConfig: ProjectConfiguration;
  isOpen: boolean;
  onClose: () => void;
};

const allLocales = Object.values(ALL_LOCALES) as Locale[];
const allAiProviders = Object.values(AiProviders);

export const ConfigEditionForm: FC<ConfigEditionFormProps> = ({
  projectConfig,
  isOpen,
  onClose,
}) => {
  const { locale } = useLocale();
  const { session } = useSession();
  const isProjectAdmin =
    session?.roles?.includes('project_admin') ||
    session?.roles?.includes('admin');
  const { mutate: pushProjectConfiguration, isPending } =
    usePushProjectConfiguration();
  const { title, i18nSection, authSection, aiSection, saveButton } =
    useIntlayer('config-edition-form');

  const configSchema = useConfigFormSchema();

  const defaultValues: ConfigFormData = useMemo(
    () => ({
      locales: (projectConfig?.internationalization?.locales as Locale[]) ?? [],
      defaultLocale: projectConfig?.internationalization
        ?.defaultLocale as Locale,
      applicationURL: projectConfig?.editor?.applicationURL,
      additionalApplicationURLs:
        projectConfig?.editor?.additionalApplicationURLs?.join('\n') ?? '',
      // AI Configuration
      aiProvider:
        (projectConfig?.ai?.provider as string | undefined) ?? undefined,
      aiModel: (projectConfig?.ai?.model as string | undefined) ?? undefined,
      // Don't set apiKey default value - it should be empty so user can enter a new one
      // If apiKeyConfigured is true, the field will be empty but user knows it's set
      aiApiKey: '',
      aiApplicationContext:
        (projectConfig?.ai?.applicationContext as string | undefined) ??
        undefined,
    }),
    [projectConfig]
  );

  const form = useForm(configSchema, {
    defaultValues,
  });

  const selectedLocales = useWatch({ form, name: 'locales' });

  useEffect(() => {
    if (projectConfig) {
      form.reset(defaultValues);
    }
  }, [form, projectConfig, defaultValues]);

  const onSubmitSuccess = (data: ConfigFormData) => {
    const aiConfig: Partial<ProjectConfiguration['ai']> = {
      // Keeps the options without a field here: base URL, switch of the own key
      ...projectConfig.ai,
      // The session only has a masked key, the backend keeps the stored one
      apiKey: undefined,
      provider: data.aiProvider as any,
      model: data.aiModel as any,
      applicationContext: data.aiApplicationContext as any,
    };

    // Only include apiKey if user provided a new value
    // Empty string means user didn't change it, so backend will preserve existing value
    if (data.aiApiKey && data.aiApiKey.trim() !== '') {
      aiConfig.apiKey = data.aiApiKey;
    }

    const configuration: ProjectConfiguration = {
      internationalization: {
        locales: data.locales as Locale[],
        defaultLocale: data.defaultLocale as Locale,
      },
      editor: {
        applicationURL: data.applicationURL!,
        additionalApplicationURLs: parseURLLines(
          data.additionalApplicationURLs
        ) as URLType[],
        cmsURL: projectConfig.editor?.cmsURL,
      },
      ai: Object.keys(aiConfig).length > 0 ? aiConfig : undefined,
    };

    pushProjectConfiguration(configuration, {
      onSuccess: () => {
        onClose();
      },
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      padding="md"
      className="max-w-2xl"
    >
      <Form
        toolName="updateProjectConfiguration"
        toolDescription="Fill the configuration of the current project: application URL and AI settings. The user picks the locales and the AI provider, then saves."
        onSubmitSuccess={onSubmitSuccess}
        className="flex flex-col gap-8"
        form={form}
      >
        <ConfigFieldset title={i18nSection.title}>
          <FormMultiSelect
            name="locales"
            label={i18nSection.localesInput.label.value}
            description={i18nSection.localesInput.description.value}
            isRequired
            disabled={!isProjectAdmin}
            onValueChange={(values: any) => {
              const valueArray = [values].flat();
              form.setValue('locales', valueArray as Locale[]);

              // If default locale is not in the new locales, reset it
              const currentDefault = form.getValues('defaultLocale');
              if (!valueArray.includes(currentDefault)) {
                form.setValue('defaultLocale', valueArray[0] as Locale);
              }
            }}
          >
            <MultiSelect.Trigger
              suppressHydrationWarning
              getBadgeValue={(value) =>
                getLocaleName(value as Locale, locale) ?? value
              }
            >
              <MultiSelect.Input
                placeholder={i18nSection.localesInput.placeholder.value}
              />
            </MultiSelect.Trigger>
            <MultiSelect.Content>
              <MultiSelect.List>
                {allLocales.map((localeItem) => (
                  <MultiSelect.Item
                    key={localeItem}
                    value={localeItem}
                    suppressHydrationWarning
                  >
                    {getLocaleName(localeItem, locale)}
                  </MultiSelect.Item>
                ))}
              </MultiSelect.List>
            </MultiSelect.Content>
          </FormMultiSelect>

          <FormSelect
            name="defaultLocale"
            label={i18nSection.defaultLocaleInput.label.value}
            description={i18nSection.defaultLocaleInput.description.value}
            isRequired
            disabled={!isProjectAdmin}
          >
            <Select.Trigger>
              <Select.Value
                placeholder={i18nSection.defaultLocaleInput.placeholder.value}
              />
            </Select.Trigger>
            <Select.Content>
              {selectedLocales.map((localeItem) => (
                <Select.Item
                  key={localeItem}
                  value={localeItem}
                  suppressHydrationWarning
                >
                  {getLocaleName(localeItem as Locale, locale)}
                </Select.Item>
              ))}
            </Select.Content>
          </FormSelect>
        </ConfigFieldset>

        <ConfigFieldset title={authSection.title}>
          <FormInput
            name="applicationURL"
            toolParamDescription="URL of the application, used by the visual editor."
            label={authSection.applicationURLInput.label.value}
            placeholder={authSection.applicationURLInput.placeholder.value}
            description={authSection.applicationURLInput.description.value}
            disabled={!isProjectAdmin}
          />
          <FormAutoSizedTextArea
            name="additionalApplicationURLs"
            dir="ltr"
            toolParamDescription="Other URLs serving the same application, one per line."
            label={authSection.additionalApplicationURLsInput.label.value}
            placeholder={
              authSection.additionalApplicationURLsInput.placeholder.value
            }
            description={
              authSection.additionalApplicationURLsInput.description.value
            }
            disabled={!isProjectAdmin}
          />
        </ConfigFieldset>

        <ConfigFieldset title={aiSection.title}>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormSelect
              name="aiProvider"
              label={aiSection.providerInput.label.value}
              disabled={!isProjectAdmin}
            >
              <Select.Trigger>
                <Select.Value
                  placeholder={aiSection.providerInput.placeholder.value}
                />
              </Select.Trigger>
              <Select.Content>
                {allAiProviders.map((provider) => (
                  <Select.Item key={provider} value={provider}>
                    {provider}
                  </Select.Item>
                ))}
              </Select.Content>
            </FormSelect>

            <FormInput
              name="aiModel"
              toolParamDescription="AI model used for translations."
              label={aiSection.modelInput.label.value}
              placeholder={aiSection.modelInput.placeholder.value}
              disabled={!isProjectAdmin}
            />
          </div>

          <FormInputPassword
            name="aiApiKey"
            toolParamDescription="Leave empty: the user pastes this secret themselves."
            autoComplete="off"
            className="w-auto"
            label={aiSection.apiKeyInput.label.value}
            placeholder={aiSection.apiKeyInput.placeholder.value}
            description={
              <>
                {aiSection.apiKeyInput.description}
                {projectConfig?.ai?.apiKey && (
                  <span className="mt-1.5 flex items-center gap-2">
                    {aiSection.apiKeyInput.currentKey}
                    <Badge
                      color="neutral"
                      variant="outline"
                      size="sm"
                      className="max-w-full truncate font-mono"
                      dir="ltr"
                    >
                      {formatMaskedAPIKey(projectConfig.ai.apiKey)}
                    </Badge>
                  </span>
                )}
              </>
            }
            disabled={!isProjectAdmin}
          />

          <FormAutoSizedTextArea
            name="aiApplicationContext"
            toolParamDescription="Description of the application, sent to the AI as translation context."
            label={aiSection.applicationContextInput.label.value}
            placeholder={aiSection.applicationContextInput.placeholder.value}
            description={aiSection.applicationContextInput.description.value}
            disabled={!isProjectAdmin}
          />
        </ConfigFieldset>

        {isProjectAdmin && (
          <ModalActions>
            <FormButton
              label={saveButton.ariaLabel.value}
              color="text"
              type="submit"
              isLoading={isPending}
              Icon={Save}
            >
              {saveButton.text}
            </FormButton>
          </ModalActions>
        )}
      </Form>
    </Modal>
  );
};
