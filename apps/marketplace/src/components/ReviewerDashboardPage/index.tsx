import { Button } from '@intlayer/design-system/button';
import { ConfirmModal } from '@intlayer/design-system/confirm-modal';
import { Container } from '@intlayer/design-system/container';
import { Clock, Eye, EyeOff, Trash2 } from '@intlayer/design-system/icons';
import { Loader } from '@intlayer/design-system/loader';
import { Marketplace_Root_Path } from '@intlayer/design-system/routes';
import { type FC, type ReactNode, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Link } from '#components/Link/Link';
import {
  useDeleteReviewerProfile,
  useGetMyMissions,
  useGetMyReviewerProfile,
  useUpdateReviewerProfile,
} from '#hooks/useReviewerAPI';
import { ReviewerMissionList } from './ReviewerMissionList';
import { ReviewerOnboarding } from './ReviewerOnboarding';
import { ReviewerProfileCard } from './ReviewerProfileCard';

/** Setting of the profile: its text, and its action at the end of the line. */
const SettingRow: FC<{
  title: ReactNode;
  description: ReactNode;
  children: ReactNode;
}> = ({ title, description, children }) => (
  <div className="flex flex-wrap items-center gap-x-8 gap-y-4 p-6">
    <div className="flex min-w-60 flex-1 flex-col gap-1">
      <h2 className="text-base font-medium">{title}</h2>
      <p className="text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
    </div>
    {children}
  </div>
);

export const ReviewerDashboardPage: FC = () => {
  const {
    title,
    notRegisteredMessage,
    myMissionsTitle,
    myBookingsTitle,
    myBookingsAriaLabel,
    browseReviewersButton,
    pendingMessage,
    missionsAriaLabel,
    loadingMissionsAriaLabel,
    profilePreviewAriaLabel,
    profileVisibilityTitle,
    hideProfileButton,
    showProfileButton,
    hiddenProfileInfo,
    visibleProfileInfo,
    deleteProfileButton,
    deleteConfirmTitle,
    deleteConfirmDescription,
    deleteConfirmButton,
  } = useIntlayer('reviewer-dashboard-page');
  const { data: profileData, isLoading: profileLoading } =
    useGetMyReviewerProfile();
  const { data: missionsData, isLoading: missionsLoading } = useGetMyMissions({
    role: 'reviewer',
  });
  const { data: bookingsData, isLoading: bookingsLoading } = useGetMyMissions({
    role: 'client',
  });
  const { mutate: updateProfile, isPending: isUpdating } =
    useUpdateReviewerProfile();
  const { mutate: deleteProfile, isPending: isDeleting } =
    useDeleteReviewerProfile();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const profile = profileData?.data ?? null;
  const missions = missionsData?.data ?? [];
  const bookings = bookingsData?.data ?? [];

  if (profileLoading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Loader />
      </div>
    );
  }

  const visibilityButton = profile?.isHidden
    ? showProfileButton
    : hideProfileButton;

  // Bookings this user made as a client — shown to everyone, reviewer or not,
  // so a client always has a way back to the missions they created.
  const clientBookingsSection = (
    <section aria-label={myBookingsAriaLabel.value} className="flex flex-col">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-medium">{myBookingsTitle}</h2>
        <Link
          to={Marketplace_Root_Path}
          color="text"
          variant="button-outlined"
          size="sm"
          roundedSize="full"
          label={browseReviewersButton.value}
        >
          {browseReviewersButton}
        </Link>
      </div>
      {bookingsLoading ? (
        <Loader />
      ) : (
        <ReviewerMissionList missions={bookings} perspective="client" />
      )}
    </section>
  );

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-12 md:px-8">
      <h1 className="text-4xl leading-[1.05] font-medium text-balance md:text-5xl">
        {title}
      </h1>

      {!profile ? (
        <div className="flex flex-col gap-10">
          {clientBookingsSection}

          <div className="flex flex-col gap-6 border-t border-text/10 pt-10">
            <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
              {notRegisteredMessage}
            </p>
            <ReviewerOnboarding />
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-10 lg:flex-row lg:items-start">
          {/* Left — edit form + missions */}
          <div className="flex min-w-0 flex-1 flex-col gap-10">
            {profile.status === 'pending' && (
              <p
                role="status"
                className="flex items-start gap-3 text-base leading-relaxed text-muted-foreground"
              >
                <Clock aria-hidden className="mt-1 size-4 shrink-0" />
                {pendingMessage}
              </p>
            )}
            <ReviewerOnboarding existingProfile={profile} />

            <Container
              roundedSize="3xl"
              border
              borderColor="neutral"
              className="w-full divide-y divide-text/10 bg-background"
            >
              <SettingRow
                title={profileVisibilityTitle}
                description={
                  profile.isHidden ? hiddenProfileInfo : visibleProfileInfo
                }
              >
                <Button
                  color="text"
                  variant="outline"
                  roundedSize="full"
                  label={visibilityButton.value}
                  onClick={() => updateProfile({ isHidden: !profile.isHidden })}
                  isLoading={isUpdating}
                  Icon={profile.isHidden ? Eye : EyeOff}
                >
                  {visibilityButton}
                </Button>
              </SettingRow>
              <SettingRow
                title={deleteProfileButton}
                description={deleteConfirmDescription}
              >
                <Button
                  color="error"
                  variant="outline"
                  roundedSize="full"
                  label={deleteProfileButton.value}
                  onClick={() => setShowDeleteConfirm(true)}
                  Icon={Trash2}
                >
                  {deleteProfileButton}
                </Button>
              </SettingRow>
            </Container>

            <ConfirmModal
              isOpen={showDeleteConfirm}
              onClose={() => setShowDeleteConfirm(false)}
              onConfirm={() => {
                deleteProfile();
                setShowDeleteConfirm(false);
              }}
              title={deleteConfirmTitle}
              description={deleteConfirmDescription}
              confirmLabel={deleteConfirmButton.value}
              isDestructive
              isSensitive
              isLoading={isDeleting}
            />

            <section aria-label={missionsAriaLabel.value}>
              <h2 className="mb-4 text-xl font-medium">{myMissionsTitle}</h2>
              {missionsLoading ? (
                <div role="status" aria-label={loadingMissionsAriaLabel.value}>
                  <Loader />
                </div>
              ) : (
                <ReviewerMissionList
                  missions={missions}
                  perspective="reviewer"
                />
              )}
            </section>

            {clientBookingsSection}
          </div>

          {/* Right — live preview card */}
          <aside
            aria-label={profilePreviewAriaLabel.value}
            className="w-full shrink-0 lg:sticky lg:top-20 lg:w-88"
          >
            <ReviewerProfileCard profile={profile} />
          </aside>
        </div>
      )}
    </div>
  );
};
