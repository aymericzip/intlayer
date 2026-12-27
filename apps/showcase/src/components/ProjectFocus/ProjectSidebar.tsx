import { Button } from '@intlayer/design-system/button';
import { ConfirmModal } from '@intlayer/design-system/confirm-modal';
import { Container } from '@intlayer/design-system/container';
import { FormButton } from '@intlayer/design-system/form';
import {
  Pencil,
  RefreshCw,
  ThumbsDown,
  ThumbsUp,
  Trash2,
} from '@intlayer/design-system/icons';
import { Modal, ModalActions } from '@intlayer/design-system/modal';
import { Showcase_Root_Path } from '@intlayer/design-system/routes';
import { Tag } from '@intlayer/design-system/tag';
import type { FC, ReactNode } from 'react';
import { useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { getStepStatus } from '#/components/SubmitProjectForm/ModalStatus';
import { useLocalizedNavigate } from '#/hooks/useLocalizedNavigate';
import { useShowcaseLike } from '#/hooks/useShowcaseLike';
import { useDeleteShowcaseProject } from '#/hooks/useShowcaseProjects';
import type { ShowcaseProject } from '#/utils/projectActions/types';
import { Link } from '#components/Link/Link';
import { StatusIcon } from '#components/StatusIcon';
import { StepList } from '#components/StepList';
import { EditProjectModal } from './EditProjectModal';
import { useScanProject } from './useScanProject';

interface ProjectSidebarProps {
  project: ShowcaseProject;
  formatDate: (dateStr?: string) => string;
}

const Fact: FC<{ label: ReactNode; value: ReactNode }> = ({ label, value }) => (
  <div className="flex items-baseline justify-between gap-4 py-3">
    <dt className="text-sm text-muted-foreground">{label}</dt>
    <dd className="text-end text-sm font-medium text-text">{value}</dd>
  </div>
);

export const ProjectSidebar: FC<ProjectSidebarProps> = ({
  project: initialProject,
  formatDate,
}) => {
  const content = useIntlayer('project-sidebar');
  const submitFormContent = useIntlayer('submit-project-form');
  const { editProject } = useIntlayer('edit-project-modal');
  const appContent = useIntlayer('showcase-index');
  const navigate = useLocalizedNavigate();
  const {
    scanStep,
    scanError,
    scannedProject,
    scanProject,
    cancelScan,
    resetScan,
  } = useScanProject();

  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const { mutateAsync: deleteShowcaseProject, isPending: isDeleting } =
    useDeleteShowcaseProject();
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  /** Remounts the modal on each opening, to start from the saved project. */
  const [editCount, setEditCount] = useState(0);
  const [editedProject, setEditedProject] = useState<ShowcaseProject | null>(
    null
  );

  // Use scanned result if available, then edited, otherwise fall back to initial data
  const project = scannedProject ?? editedProject ?? initialProject;

  const {
    score,
    isUpvoted,
    isDownVoted,
    isPending: isVoteDisabled,
    handleUpvote,
    handleDownvote,
  } = useShowcaseLike(project);

  const handleDelete = async () => {
    setDeleteError(null);
    try {
      await deleteShowcaseProject(initialProject.id);
      navigate({ to: Showcase_Root_Path });
    } catch (error) {
      setDeleteError(
        error instanceof Error ? error.message : content.deleteFailed.value
      );
    }
  };

  const isScanRunning =
    scanStep !== null && scanStep !== 'SUCCESS' && scanStep !== 'ERROR';

  const packageEntries = Object.entries(project.packageDetails ?? {});

  const { steps } = submitFormContent.modal;
  const scanSteps = [
    {
      id: 'bundle',
      label: steps.verifyBundle,
      status: getStepStatus(
        scanStep,
        false,
        'SCANNING_START',
        'SCANNING_SUCCESS'
      ),
    },
    ...(initialProject.githubUrl
      ? [
          {
            id: 'github',
            label: steps.verifyGithub,
            status: getStepStatus(
              scanStep,
              false,
              'VERIFY_GITHUB_START',
              'VERIFY_GITHUB_SUCCESS'
            ),
          },
        ]
      : []),
    {
      id: 'screenshot',
      label: steps.screenshotAndSave,
      status: getStepStatus(
        scanStep,
        false,
        'SCREENSHOT_START',
        'SCREENSHOT_SUCCESS'
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-8">
      <Modal
        isOpen={scanStep !== null}
        onClose={isScanRunning ? cancelScan : resetScan}
        title={
          scanError
            ? submitFormContent.modal.errorTitle
            : scanStep === 'SUCCESS'
              ? submitFormContent.modal.successTitle
              : submitFormContent.modal.title
        }
        description={
          scanError ??
          (scanStep === 'SUCCESS'
            ? submitFormContent.modal.successMessage
            : undefined)
        }
        padding="md"
      >
        {scanError || scanStep === 'SUCCESS' ? (
          <>
            <StatusIcon status={scanError ? 'error' : 'success'} />
            <ModalActions hasCancelButton={false}>
              <FormButton
                type="submit"
                color="text"
                onClick={resetScan}
                label={submitFormContent.modal.closeButton.value}
              >
                {submitFormContent.modal.closeButton}
              </FormButton>
            </ModalActions>
          </>
        ) : (
          <StepList steps={scanSteps} />
        )}
      </Modal>

      <header className="flex flex-col gap-5">
        <div className="flex items-center gap-4">
          {project.logoUrl && (
            <Container
              roundedSize="xl"
              border
              borderColor="neutral"
              className="size-12 shrink-0 overflow-hidden p-2"
            >
              <img
                src={project.logoUrl}
                alt=""
                className="size-full object-contain"
              />
            </Container>
          )}
          <h1 className="min-w-0 text-4xl leading-[1.05] font-medium text-balance wrap-break-word text-foreground md:text-5xl">
            {project.title}
          </h1>
        </div>
        <p className="text-lg leading-relaxed text-pretty whitespace-pre-wrap text-muted-foreground">
          {project.description}
        </p>
        {project.tags?.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {project.tags.map((tag) => (
              <li key={tag}>
                <Tag size="xs" color="neutral">
                  {tag}
                </Tag>
              </li>
            ))}
          </ul>
        )}
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <Link
          to={project.websiteUrl}
          signal="showcase_website_click"
          color="text"
          variant="button"
          roundedSize="full"
          label={content.visitWebsite.value}
          isExternalLink
        >
          {content.visitWebsite}
        </Link>
        {project.githubUrl && (
          <Link
            to={project.githubUrl}
            signal="showcase_repository_click"
            isExternalLink
            variant="button-outlined"
            color="text"
            roundedSize="full"
            label={content.githubRepo.value}
          >
            {content.githubRepo}
          </Link>
        )}
      </div>

      <dl className="flex flex-col divide-y divide-text/10 border-y border-text/10">
        <Fact label={content.published} value={formatDate(project.createdAt)} />
        <Fact
          label={content.lastScan}
          value={formatDate(project.lastScanDate)}
        />
        <Fact
          label={content.intlayerVersion}
          value={
            project.intlayerVersion ? (
              <bdi dir="ltr" className="font-mono">
                {project.intlayerVersion}
              </bdi>
            ) : (
              content.stable
            )
          }
        />
      </dl>

      <section className="flex items-center justify-between gap-4">
        <h2 className="text-base font-medium text-text">
          {content.rateThisProject}
        </h2>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="hoverable"
            color="text"
            size="icon-md"
            label={appContent.showcase.upvote.label.value}
            Icon={ThumbsUp}
            onClick={handleUpvote}
            disabled={isVoteDisabled}
            isActive={isUpvoted}
          />
          <span className="min-w-8 text-center font-medium text-text tabular-nums">
            {score}
          </span>
          <Button
            type="button"
            variant="hoverable"
            color="text"
            size="icon-md"
            label={appContent.showcase.downvote.label.value}
            Icon={ThumbsDown}
            onClick={handleDownvote}
            disabled={isVoteDisabled}
            isActive={isDownVoted}
          />
        </div>
      </section>

      {packageEntries.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-base font-medium text-text">
            {content.libsUsed}
          </h2>
          <ul
            dir="ltr"
            className="flex flex-col divide-y divide-text/10 font-mono text-sm"
          >
            {packageEntries.map(([packageName, version]) => (
              <li
                key={packageName}
                className="flex items-baseline justify-between gap-4 py-2"
              >
                <span className="min-w-0 truncate text-text">
                  {packageName}
                </span>
                <span className="shrink-0 text-muted-foreground">
                  {version}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Owner-only actions */}
      {initialProject.isOwner && (
        <div className="flex flex-wrap items-center gap-3 border-t border-text/10 pt-6">
          <Button
            type="button"
            variant="outline"
            color="text"
            roundedSize="full"
            label={content.scanProject.value}
            Icon={RefreshCw}
            isLoading={isScanRunning}
            disabled={isScanRunning}
            onClick={() => scanProject(project.id)}
          >
            {content.scanProject}
          </Button>
          <Button
            type="button"
            variant="outline"
            color="text"
            roundedSize="full"
            label={editProject.value}
            Icon={Pencil}
            disabled={isScanRunning}
            onClick={() => {
              setEditCount((count) => count + 1);
              setEditModalOpen(true);
            }}
          >
            {editProject}
          </Button>
          <Button
            type="button"
            variant="hoverable"
            color="error"
            label={content.deleteProject.value}
            Icon={Trash2}
            disabled={isScanRunning}
            onClick={() => setDeleteConfirmOpen(true)}
          >
            {content.deleteProject}
          </Button>

          {/* Edit modal */}
          <EditProjectModal
            key={editCount}
            isOpen={editModalOpen}
            project={project}
            onClose={() => setEditModalOpen(false)}
            onUpdated={(updated) => {
              // The API returns `id` (not `_id`), so normalise before storing.
              setEditedProject({
                ...updated,
                id: updated.id,
              });
              setEditModalOpen(false);
            }}
          />

          {/* Delete confirmation modal */}
          <ConfirmModal
            isOpen={deleteConfirmOpen}
            onClose={() => setDeleteConfirmOpen(false)}
            onConfirm={handleDelete}
            title={content.deleteConfirmTitle}
            description={content.deleteConfirmDescription}
            confirmLabel={content.deleteConfirm.value}
            isDestructive
            isLoading={isDeleting}
          >
            {deleteError && (
              <p role="alert" className="text-sm text-error">
                {deleteError}
              </p>
            )}
          </ConfirmModal>
        </div>
      )}
    </div>
  );
};
