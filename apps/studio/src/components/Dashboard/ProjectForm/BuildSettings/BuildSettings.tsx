import type {
  ProjectConfigCI,
  Webhook,
} from '@intlayer/backend-contract/project';
import {
  useGetCIConfig,
  useSession,
  useTriggerBuild,
  useTriggerWebhook,
  useUpdateProject,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import {
  Form,
  FormButton,
  FormSwitchSelector,
  useForm,
} from '@intlayer/design-system/form';
import { Play, Plus } from '@intlayer/design-system/icons';
import { useToast } from '@intlayer/design-system/toaster';
import { type FC, useEffect, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { z } from 'zod/mini';
import { isSettingsAdmin } from '#components/Dashboard/SettingsSectionLayout/settingsSections';
import { EmptyState } from '#components/EmptyState/EmptyState';
import {
  SettingsActions,
  SettingsHeader,
  SettingsRow,
  SettingsRows,
} from '../../SettingsSectionLayout';
import { CIWorkflowModal } from './CIWorkflowModal';
import { WebhookItem } from './WebhookItem';
import { WebhookModal } from './WebhookModal';

// Only validation needed here is for the global toggles
const buildSettingsSchema = z.object({
  autoTriggerBuilds: z.boolean(),
  autoCommitDictionaries: z.boolean(),
  includeComponentContext: z.boolean(),
});

type BuildSettingsFormData = z.infer<typeof buildSettingsSchema>;

export const BuildSettings: FC = () => {
  const { session } = useSession();
  const { project } = session ?? {};
  const isProjectAdmin = isSettingsAdmin('project', session?.roles);

  const { mutate: updateProject, isPending: isUpdating } = useUpdateProject();
  const { mutate: triggerBuild, isPending: isBuilding } = useTriggerBuild();
  const {
    mutate: triggerWebhook,
    isPending: isTriggeringWebhook,
    variables: triggeredIndex,
  } = useTriggerWebhook();
  const { toast } = useToast();

  const {
    title,
    gitProviderSection,
    autoCommitSection,
    componentContextSection,
    webhooksSection,
    saveButton,
  } = useIntlayer('build-settings');

  // We keep a local state for the webhooks list that syncs with DB
  const savedWebhooks: Webhook[] = project?.webhooks?.webhooks ?? [];
  const [webhooksList, setWebhooksList] = useState<Webhook[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [isCIModalOpen, setIsCIModalOpen] = useState(false);

  // CI Configuration
  const {
    data: ciStatus,
    isLoading: isLoadingCI,
    refetch: checkCI,
  } = useGetCIConfig({
    enabled: false, // Only fetch when button clicked
  });

  // Initialize from project data
  useEffect(() => {
    if (project?.webhooks?.webhooks) {
      setWebhooksList(project.webhooks.webhooks as Webhook[]);
    }
  }, [project?.webhooks?.webhooks]);

  const defaultValues: BuildSettingsFormData = {
    autoTriggerBuilds: project?.webhooks?.autoTriggerBuilds ?? false,
    autoCommitDictionaries: project?.webhooks?.autoCommitDictionaries ?? false,
    includeComponentContext: project?.webhooks?.includeComponentContext ?? true,
  };

  const form = useForm(buildSettingsSchema, {
    defaultValues,
  });

  const handleOpenAdd = () => {
    setEditingIndex(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (index: number) => {
    setEditingIndex(index);
    setIsModalOpen(true);
  };

  /** Shows the new list and saves it right away. */
  const saveWebhooks = (newList: Webhook[], onError?: () => void) => {
    setWebhooksList(newList);
    updateProject(
      {
        webhooks: {
          autoTriggerBuilds: form.getValues('autoTriggerBuilds'),
          autoCommitDictionaries: form.getValues('autoCommitDictionaries'),
          includeComponentContext: form.getValues('includeComponentContext'),
          webhooks: newList,
        },
      },
      { onError }
    );
  };

  const handleModalConfirm = (data: Webhook) => {
    const newList = [...webhooksList];
    if (editingIndex !== null) {
      // Update existing
      newList[editingIndex] = { ...newList[editingIndex], ...data };
    } else {
      // Add new
      newList.push(data);
    }
    saveWebhooks(newList);
  };

  const handleToggle = (index: number, isEnabled: boolean) => {
    const previousList = webhooksList;

    saveWebhooks(
      webhooksList.map((webhook, webhookIndex) =>
        webhookIndex === index ? { ...webhook, enabled: isEnabled } : webhook
      ),
      () => setWebhooksList(previousList)
    );
  };

  const handleTrigger = (savedIndex: number) =>
    triggerWebhook(savedIndex, {
      onSuccess: ({ data }) => {
        // The request succeeds even when the called service refuses it
        if (!data || data.success) return;

        toast({
          title: webhooksSection.list.triggerFailed.value,
          description: data.message,
          variant: 'error',
        });
      },
    });

  const handleDelete = (index: number) => {
    setWebhooksList((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSaveAll = (formData: BuildSettingsFormData) => {
    const config: ProjectConfigCI = {
      autoTriggerBuilds: formData.autoTriggerBuilds,
      autoCommitDictionaries: formData.autoCommitDictionaries,
      includeComponentContext: formData.includeComponentContext,
      webhooks: webhooksList,
    };

    updateProject(
      { webhooks: config },
      {
        onSuccess: () => {
          // Optional toast here
        },
      }
    );
  };

  const handleCheckCI = async () => {
    const result = await checkCI();
    if (result.data) {
      setIsCIModalOpen(true);
    }
    setIsCIModalOpen(true);
  };

  const provider = project?.repository?.provider;

  return (
    <>
      <Form
        onSubmitSuccess={handleSaveAll}
        className="flex w-full flex-col gap-6"
        form={form}
      >
        <SettingsHeader title={title} />

        <SettingsRows>
          <SettingsRow
            title={
              <span className="capitalize">
                {provider
                  ? gitProviderSection.title({ provider })
                  : gitProviderSection.noProvider}
              </span>
            }
            description={gitProviderSection.description}
            control={
              <FormSwitchSelector
                name="autoTriggerBuilds"
                disabled={!isProjectAdmin || !provider}
                color="text"
                size="sm"
              />
            }
          >
            {provider && (
              <Button
                variant="outline"
                color="text"
                size="sm"
                className="mt-3 self-start"
                label={gitProviderSection.configureCIButton.ariaLabel.value}
                onClick={handleCheckCI}
                disabled={isLoadingCI}
                isLoading={isLoadingCI}
              >
                {gitProviderSection.configureCIButton.text}
              </Button>
            )}
          </SettingsRow>
          {/* Commit CMS edits back to the codebase */}
          <SettingsRow
            title={autoCommitSection.title}
            description={autoCommitSection.description}
            control={
              <FormSwitchSelector
                name="autoCommitDictionaries"
                disabled={!isProjectAdmin || !provider}
                color="text"
                size="sm"
              />
            }
          />
          {/* Component code sent to the AI as translation context */}
          <SettingsRow
            title={componentContextSection.title}
            description={componentContextSection.description}
            control={
              <FormSwitchSelector
                name="includeComponentContext"
                disabled={!isProjectAdmin || !provider}
                color="text"
                size="sm"
              />
            }
          />
        </SettingsRows>

        {/* Webhooks List Section */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
            <div className="flex min-w-0 flex-1 basis-60 flex-col gap-1">
              <h4 className="text-sm font-medium text-text">
                {webhooksSection.title}
              </h4>
              <p className="text-sm text-neutral">
                {webhooksSection.description}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                color="text"
                size="sm"
                label={webhooksSection.triggerAllButton.ariaLabel.value}
                onClick={() => triggerBuild(undefined)}
                disabled={
                  !isProjectAdmin || isBuilding || webhooksList.length === 0
                }
                isLoading={isBuilding}
                Icon={Play}
              >
                {webhooksSection.triggerAllButton.text}
              </Button>
              <Button
                variant="default"
                label={webhooksSection.addButton.ariaLabel.value}
                onClick={handleOpenAdd}
                disabled={!isProjectAdmin}
                Icon={Plus}
                color="text"
                size="sm"
              >
                {webhooksSection.addButton.text}
              </Button>
            </div>
          </div>

          {/* List Display */}
          <div className="flex flex-col gap-3">
            {webhooksList.length === 0 ? (
              <EmptyState
                size="sm"
                glyph="webhook"
                title={webhooksSection.noWebhooks}
              />
            ) : (
              webhooksList.map((webhook, index) => {
                // The backend runs a webhook by its position in the saved list
                const savedIndex = savedWebhooks.indexOf(webhook);
                const isSaved = savedIndex !== -1;

                return (
                  <WebhookItem
                    key={index}
                    webhook={webhook}
                    isProjectAdmin={Boolean(isProjectAdmin)}
                    isSaving={isUpdating}
                    isTriggerable={
                      isSaved &&
                      Boolean(webhook.enabled) &&
                      !isUpdating &&
                      !isTriggeringWebhook
                    }
                    isTriggering={
                      isSaved &&
                      isTriggeringWebhook &&
                      triggeredIndex === savedIndex
                    }
                    onToggle={(isEnabled) => handleToggle(index, isEnabled)}
                    onTrigger={() => handleTrigger(savedIndex)}
                    onEdit={() => handleOpenEdit(index)}
                    onDelete={() => handleDelete(index)}
                  />
                );
              })
            )}
          </div>
        </div>

        {/* Global Save Button */}
        {isProjectAdmin && (
          <SettingsActions>
            <FormButton
              type="submit"
              label={saveButton.ariaLabel.value}
              color="text"
              isLoading={isUpdating}
              disabled={!isProjectAdmin}
              isFullWidth={false}
            >
              {saveButton.text}
            </FormButton>
          </SettingsActions>
        )}
      </Form>

      <WebhookModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleModalConfirm}
        initialValues={
          editingIndex !== null ? webhooksList[editingIndex] : undefined
        }
      />

      <CIWorkflowModal
        isOpen={isCIModalOpen}
        onClose={() => setIsCIModalOpen(false)}
        provider={provider}
        isLoading={isLoadingCI}
        onRetry={() => void checkCI()}
        ciStatus={ciStatus?.data}
      />
    </>
  );
};
