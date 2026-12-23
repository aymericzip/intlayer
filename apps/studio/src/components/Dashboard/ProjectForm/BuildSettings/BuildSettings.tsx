import type {
  ProjectConfigCI,
  Webhook,
} from '@intlayer/backend-contract/project';
import {
  useGetCIConfig,
  useSession,
  useTriggerBuild,
  useUpdateProject,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import {
  Form,
  FormButton,
  FormSwitchSelector,
  useForm,
} from '@intlayer/design-system/form';
import { H3, H4 } from '@intlayer/design-system/headers';
import {
  CheckCircle,
  Pencil,
  Play,
  Plus,
  Trash,
  XCircle,
  Zap,
} from 'lucide-react';
import { type FC, useEffect, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { z } from 'zod/mini';
import { CIWorkflowModal } from './CIWorkflowModal';
import { WebhookModal } from './WebhookModal';

type WebhookItemProps = {
  webhook: Webhook;
  index: number;
  isProjectAdmin: boolean;
  onEdit: (index: number) => void;
  onDelete: (index: number) => void;
};

const WebhookItem: FC<WebhookItemProps> = ({
  webhook,
  index,
  isProjectAdmin,
  onEdit,
  onDelete,
}) => {
  const { webhooksSection } = useIntlayer('build-settings');

  return (
    <Container
      roundedSize="2xl"
      border={true}
      background="none"
      borderColor="text"
      className="flex-row justify-between px-6 py-2"
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-center gap-2">
          <span className="truncate font-semibold">{webhook.name}</span>
          {webhook.enabled ? (
            <span className="flex items-center gap-1 rounded-full bg-text/10 px-2 py-0.5 text-xs font-medium text-text">
              <CheckCircle size={12} /> {webhooksSection.list.enabled}
            </span>
          ) : (
            <span className="flex items-center gap-1 rounded-full bg-neutral/10 px-2 py-0.5 text-xs font-medium text-neutral">
              <XCircle size={12} /> {webhooksSection.list.disabled}
            </span>
          )}
        </div>
        <span className="block truncate text-xs text-neutral">
          {webhook.url}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant="hoverable"
          color="text"
          size="icon-sm"
          disabled={!isProjectAdmin}
          onClick={() => onEdit(index)}
          label={webhooksSection.list.edit.value}
          Icon={Pencil}
        />
        <Button
          variant="hoverable"
          color="text"
          className="hover:text-error"
          size="icon-sm"
          disabled={!isProjectAdmin}
          onClick={() => onDelete(index)}
          label={webhooksSection.list.delete.value}
          Icon={Trash}
        />
      </div>
    </Container>
  );
};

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
  const isProjectAdmin =
    session?.roles?.includes('project_admin') ||
    session?.roles?.includes('admin');

  const { mutate: updateProject, isPending: isUpdating } = useUpdateProject();
  const { mutate: triggerBuild, isPending: isBuilding } = useTriggerBuild();

  const {
    title,
    gitProviderSection,
    autoCommitSection,
    componentContextSection,
    webhooksSection,
    saveButton,
  } = useIntlayer('build-settings');

  // We keep a local state for the webhooks list that syncs with DB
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

  const handleModalConfirm = (data: Webhook) => {
    const newList = [...webhooksList];
    if (editingIndex !== null) {
      // Update existing
      newList[editingIndex] = { ...newList[editingIndex], ...data };
    } else {
      // Add new
      newList.push(data);
    }
    setWebhooksList(newList);

    // Auto-save to backend
    updateProject({
      webhooks: {
        autoTriggerBuilds: form.getValues('autoTriggerBuilds'),
        autoCommitDictionaries: form.getValues('autoCommitDictionaries'),
        includeComponentContext: form.getValues('includeComponentContext'),
        webhooks: newList,
      },
    });
  };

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
        className="flex w-full flex-col gap-8"
        form={form}
      >
        <div className="mb-2 flex items-center gap-2">
          <Zap className="size-5" />
          <H3 className="mb-0">{title}</H3>
        </div>

        {/* Git Provider Integration Section */}
        <Container
          roundedSize="2xl"
          border={true}
          borderColor="text"
          className="flex flex-col gap-4 px-6 py-4"
        >
          <div className="flex gap-4">
            <div className="flex flex-1 flex-col gap-1">
              <H4 className="capitalize">
                {provider
                  ? gitProviderSection.title({ provider })
                  : gitProviderSection.noProvider}
              </H4>
              <p className="max-w-md text-sm text-neutral">
                {gitProviderSection.description}
              </p>
            </div>
            <div className="flex-0">
              <FormSwitchSelector
                name="autoTriggerBuilds"
                disabled={!isProjectAdmin || !provider}
                color="text"
                size="sm"
              />
            </div>
          </div>

          {provider && (
            <div className="mt-2 flex flex-wrap justify-end gap-2 pt-4">
              <Button
                color="text"
                label={gitProviderSection.configureCIButton.ariaLabel.value}
                onClick={handleCheckCI}
                disabled={isLoadingCI}
                isLoading={isLoadingCI}
              >
                {gitProviderSection.configureCIButton.text}
              </Button>
            </div>
          )}
        </Container>

        {/* Commit CMS edits back to the codebase */}
        <Container
          roundedSize="2xl"
          border={true}
          borderColor="text"
          className="flex flex-col gap-4 px-6 py-4"
        >
          <div className="flex gap-4">
            <div className="flex flex-1 flex-col gap-1">
              <H4>{autoCommitSection.title}</H4>
              <p className="max-w-md text-sm text-neutral">
                {autoCommitSection.description}
              </p>
            </div>
            <div className="flex-0">
              <FormSwitchSelector
                name="autoCommitDictionaries"
                disabled={!isProjectAdmin || !provider}
                color="text"
                size="sm"
              />
            </div>
          </div>
        </Container>

        {/* Component code sent to the AI as translation context */}
        <Container
          roundedSize="2xl"
          border={true}
          borderColor="text"
          className="flex flex-col gap-4 px-6 py-4"
        >
          <div className="flex gap-4">
            <div className="flex flex-1 flex-col gap-1">
              <H4>{componentContextSection.title}</H4>
              <p className="max-w-md text-sm text-neutral">
                {componentContextSection.description}
              </p>
            </div>
            <div className="flex-0">
              <FormSwitchSelector
                name="includeComponentContext"
                disabled={!isProjectAdmin || !provider}
                color="text"
                size="sm"
              />
            </div>
          </div>
        </Container>

        {/* Webhooks List Section */}
        <div className="flex flex-col gap-4">
          <div className="flex gap-4">
            <div className="flex flex-1 flex-col gap-1">
              <H4>{webhooksSection.title}</H4>
              <p className="text-sm text-neutral">
                {webhooksSection.description}
              </p>
            </div>
          </div>
          <div className="ms-auto flex flex-0 gap-2">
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

          {/* List Display */}
          <div className="flex flex-col gap-3">
            {webhooksList.length === 0 ? (
              <Container
                roundedSize="2xl"
                border={true}
                background="none"
                borderColor="neutral"
                className="h-20 items-center justify-center px-6 py-2"
              >
                <p className="text-sm text-neutral">
                  {webhooksSection.noWebhooks}
                </p>
              </Container>
            ) : (
              webhooksList.map((webhook, index) => (
                <WebhookItem
                  key={index}
                  webhook={webhook}
                  index={index}
                  isProjectAdmin={!!isProjectAdmin}
                  onEdit={handleOpenEdit}
                  onDelete={handleDelete}
                />
              ))
            )}
          </div>
        </div>

        {/* Global Save Button */}
        {isProjectAdmin && (
          <div className="flex justify-end border-t border-dotted border-neutral/30 p-3">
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
          </div>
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
        ciStatus={ciStatus?.data}
      />
    </>
  );
};
