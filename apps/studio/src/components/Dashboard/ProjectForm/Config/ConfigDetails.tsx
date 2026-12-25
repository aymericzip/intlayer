import type { ProjectConfiguration } from '@intlayer/backend-contract/project';
import { mergeDefaultsReplacingArrays } from '@intlayer/config/client';
import {
  usePushProjectConfiguration,
  useSession,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { Popover, PopoverStatic } from '@intlayer/design-system/popover';
import { Website_Doc_IntlayerStudio } from '@intlayer/design-system/routes';
import { Tag } from '@intlayer/design-system/tag';
import { useToast } from '@intlayer/design-system/toaster';
import { useMutation } from '@tanstack/react-query';
import { getLocaleName, type Locale } from 'intlayer';
import { GitBranch, Info, Pencil, Upload } from 'lucide-react';
import {
  type FC,
  type PropsWithChildren,
  type ReactNode,
  useRef,
  useState,
} from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { EmptyState } from '#components/EmptyState/EmptyState';
import {
  CopyableCode,
  PUSH_CONFIGURATION_COMMAND,
} from '#components/EmptyState/SetupSteps';
import { Link } from '#components/Link/Link';
import { SettingsDetail, SettingsHeader } from '../../SettingsSectionLayout';
import { parseConfigContent } from '../RepositoryLink/parseConfigContent';
import { ConfigEditionForm } from './ConfigEditionForm';
import { ConfigFilePreviewModal } from './ConfigFilePreviewModal';
import { ConfigImportFlow } from './ConfigImportFlow';

type ConfigSectionProps = PropsWithChildren<{ title: ReactNode }>;

/** Group of read-only values of the configuration. */
const ConfigSection: FC<ConfigSectionProps> = ({ title, children }) => (
  <section className="flex flex-col gap-3">
    <h4 className="text-sm font-medium text-text">{title}</h4>
    <dl className="divide-y divide-neutral/20 border-t border-neutral/20">
      {children}
    </dl>
  </section>
);

type ConfigDetailsProps = {
  projectConfig?: ProjectConfiguration;
};

export const ConfigDetails: FC<ConfigDetailsProps> = ({ projectConfig }) => {
  const { locale } = useLocale();
  const { session } = useSession();
  const { project } = session ?? {};
  const isProjectAdmin =
    session?.roles?.includes('project_admin') ||
    session?.roles?.includes('admin');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isImportFlowOpen, setIsImportFlowOpen] = useState(false);
  const [filePreview, setFilePreview] = useState<{
    content: string;
    parsedConfig: ProjectConfiguration;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const { mutateAsync: parseConfig, isPending: isParsingConfig } = useMutation({
    mutationFn: (content: string) => parseConfigContent({ data: { content } }),
  });
  const { mutate: pushProjectConfiguration, isPending: isPushingConfig } =
    usePushProjectConfiguration();
  const {
    noConfig,
    updateConfig,
    pushConfigDocLink,
    title,
    i18nSection,
    authSection,
    aiSection,
  } = useIntlayer('project-config-detail');
  const { editButton, uploadFileButton, loadFromRepoButton } = useIntlayer(
    'config-edition-form'
  );

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const content = await file.text();
      const parsedConfig = await parseConfig(content);
      setFilePreview({
        content,
        parsedConfig: parsedConfig as ProjectConfiguration,
      });
    } catch (error) {
      toast({
        title: 'Failed to parse configuration file',
        description: (error as Error).message,
        variant: 'error',
      });
    } finally {
      e.target.value = '';
    }
  };

  const handleConfirmUpload = () => {
    if (!filePreview) return;
    const merged = mergeDefaultsReplacingArrays(
      filePreview.parsedConfig,
      project?.configuration ?? {}
    );
    pushProjectConfiguration(merged as ProjectConfiguration, {
      onSuccess: () => {
        setFilePreview(null);
        toast({ title: 'Configuration updated', variant: 'success' });
      },
      onError: (error: any) => {
        toast({
          title: 'Failed to push configuration',
          description: (error as Error).message,
          variant: 'error',
        });
      },
    });
  };

  if (!projectConfig) {
    return (
      <div className="flex flex-col gap-4">
        <SettingsHeader title={title} />

        <EmptyState
          size="sm"
          glyph="sliders"
          title={noConfig.title}
          description={noConfig.description}
        >
          <CopyableCode
            code={PUSH_CONFIGURATION_COMMAND}
            className="max-w-full overflow-x-auto text-sm"
          />
          <Link
            label={pushConfigDocLink.label.value}
            to={`${Website_Doc_IntlayerStudio}#using-studio`}
            isExternalLink
            color="text"
          >
            {pushConfigDocLink.text}
          </Link>
        </EmptyState>
      </div>
    );
  }

  const { internationalization, editor, ai } = projectConfig;
  const notSet = (
    <span className="text-neutral">{aiSection.apiKey.notConfigured}</span>
  );

  return (
    <div className="flex w-full flex-col gap-8">
      <SettingsHeader
        title={title}
        actions={
          isProjectAdmin && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept=".ts,.js,.mjs,.cjs,.json"
                className="hidden"
                onChange={handleFileChange}
              />
              <PopoverStatic identifier="config-upload">
                <Button
                  variant="hoverable"
                  size="icon-md"
                  color="text"
                  Icon={Upload}
                  label={uploadFileButton.ariaLabel.value}
                  isLoading={isParsingConfig}
                  onClick={() => fileInputRef.current?.click()}
                />
                <PopoverStatic.Detail identifier="config-upload" xAlign="end">
                  <Container padding="sm" roundedSize="xl">
                    <span className="text-nowrap">
                      {uploadFileButton.popover}
                    </span>
                  </Container>
                </PopoverStatic.Detail>
              </PopoverStatic>

              <PopoverStatic identifier="config-import-repo">
                <Button
                  variant="hoverable"
                  size="icon-md"
                  color="text"
                  Icon={GitBranch}
                  label={loadFromRepoButton.ariaLabel.value}
                  onClick={() => setIsImportFlowOpen(true)}
                />
                <PopoverStatic.Detail
                  identifier="config-import-repo"
                  xAlign="end"
                >
                  <Container padding="sm" roundedSize="xl">
                    <span className="text-nowrap">
                      {loadFromRepoButton.popover}
                    </span>
                  </Container>
                </PopoverStatic.Detail>
              </PopoverStatic>

              <Button
                variant="outline"
                size="sm"
                color="text"
                Icon={Pencil}
                className="ms-2"
                label={editButton.ariaLabel.value}
                onClick={() => setIsEditModalOpen(true)}
              >
                {editButton.popover}
              </Button>
            </>
          )
        }
      />

      {isProjectAdmin && (
        <>
          <ConfigEditionForm
            projectConfig={projectConfig}
            isOpen={isEditModalOpen}
            onClose={() => setIsEditModalOpen(false)}
          />
          <ConfigImportFlow
            isOpen={isImportFlowOpen}
            onOpen={() => setIsImportFlowOpen(true)}
            onClose={() => setIsImportFlowOpen(false)}
          />
          <ConfigFilePreviewModal
            isOpen={!!filePreview}
            onClose={() => setFilePreview(null)}
            fileContent={filePreview?.content ?? ''}
            onConfirm={handleConfirmUpload}
            isLoading={isPushingConfig}
          />
        </>
      )}

      <ConfigSection title={i18nSection.title}>
        <SettingsDetail label={i18nSection.defaultLocaleTitle}>
          {internationalization?.defaultLocale
            ? getLocaleName(internationalization.defaultLocale, locale)
            : notSet}
        </SettingsDetail>
        <SettingsDetail label={i18nSection.localeListTitle}>
          {internationalization?.locales?.length ? (
            <ul className="flex flex-wrap gap-1.5">
              {internationalization.locales.map((availableLocale) => (
                <li key={availableLocale}>
                  <Tag size="xs" roundedSize="full">
                    {getLocaleName(availableLocale as Locale, locale)}
                  </Tag>
                </li>
              ))}
            </ul>
          ) : (
            notSet
          )}
        </SettingsDetail>
      </ConfigSection>

      <ConfigSection title={authSection.title}>
        <SettingsDetail label={authSection.applicationURL.title}>
          {editor?.applicationURL ? (
            <Link
              to={editor.applicationURL}
              label={authSection.applicationURL.label.value}
              isExternalLink
              color="text"
            >
              <bdi dir="ltr">{editor.applicationURL}</bdi>
            </Link>
          ) : (
            notSet
          )}
        </SettingsDetail>
        {Boolean(editor?.additionalApplicationURLs?.length) && (
          <SettingsDetail label={authSection.additionalApplicationURLs}>
            <ul className="flex list-none flex-col gap-1">
              {editor?.additionalApplicationURLs?.map((url) => (
                <li key={url}>
                  <Link
                    to={url}
                    label={authSection.applicationURL.label.value}
                    isExternalLink
                    color="text"
                  >
                    <bdi dir="ltr">{url}</bdi>
                  </Link>
                </li>
              ))}
            </ul>
          </SettingsDetail>
        )}
      </ConfigSection>

      {ai && (
        <ConfigSection title={aiSection.title}>
          <SettingsDetail label={aiSection.provider.title}>
            {ai.provider ? String(ai.provider) : notSet}
          </SettingsDetail>
          <SettingsDetail label={aiSection.model.title}>
            {ai.model ? <bdi dir="ltr">{String(ai.model)}</bdi> : notSet}
          </SettingsDetail>
          <SettingsDetail label={aiSection.apiKey.title}>
            {ai.apiKey ? aiSection.apiKey.configured : notSet}
          </SettingsDetail>
          <SettingsDetail label={aiSection.applicationContext.title}>
            {ai.applicationContext ? (
              <p className="whitespace-pre-line">
                {String(ai.applicationContext)}
              </p>
            ) : (
              notSet
            )}
          </SettingsDetail>
        </ConfigSection>
      )}

      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm text-neutral">
        <span>{updateConfig.message}</span>
        <Popover identifier="config-push-command">
          <Popover.Trigger
            identifier="config-push-command"
            aria-label={updateConfig.runCommand.value}
            className="cursor-pointer rounded-full p-0.5 transition-colors hover:text-text"
          >
            <Info className="size-4" />
          </Popover.Trigger>
          <Popover.Panel
            identifier="config-push-command"
            roundedSize="xl"
            className="max-w-[calc(100vw-1rem)] flex-col gap-2 p-3 text-sm text-text"
          >
            <span>{updateConfig.runCommand}</span>
            <CopyableCode
              code={PUSH_CONFIGURATION_COMMAND}
              className="overflow-x-auto"
            />
          </Popover.Panel>
        </Popover>
        <Link
          label={pushConfigDocLink.label.value}
          to={`${Website_Doc_IntlayerStudio}#using-studio`}
          isExternalLink
          color="text"
        >
          {pushConfigDocLink.text}
        </Link>
      </div>
    </div>
  );
};
