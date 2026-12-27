import {
  useListPasskeys,
  useSession,
  useUpdateUser,
  useUploadUserAvatar,
} from '@intlayer/design-system/api';
import { Avatar } from '@intlayer/design-system/avatar';
import { Button } from '@intlayer/design-system/button';
import {
  Form,
  FormButton,
  FormInput,
  useForm,
} from '@intlayer/design-system/form';
import {
  Lock as LockIcon,
  Pencil as PenIcon,
} from '@intlayer/design-system/icons';
import { Modal, ModalActions } from '@intlayer/design-system/modal';
import {
  PROFILE_COLUMNS_CLASS_NAME,
  ProfileBanner,
  ProfileCard,
} from '@intlayer/design-system/studio';
import {
  type ChangeEvent,
  type FC,
  Suspense,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useIntlayer } from 'react-intlayer';
import { ChangePasswordModal } from '#components/Auth/ChangePassword';
import { DeleteUser } from '#components/Auth/DeleteUser';
import { PasskeyManagement } from '#components/Auth/PasskeyManagement';
import { TwoFactorAuth } from '#components/Auth/TwoFactorAuth';
import { ConnectedAccounts } from './ConnectedAccounts';
import { ProfileSkeleton } from './ProfileSkeleton';
import {
  type ProfileFormData,
  useProfileFormSchema,
} from './useProfileFormSchema';

const ProfileFormContent: FC = () => {
  const { session } = useSession();
  const { user } = session ?? {};
  const ProfileFormSchema = useProfileFormSchema();
  const form = useForm(ProfileFormSchema);
  const {
    title,
    nameInput,
    editButton,
    changePasswordTitle,
    twoFactorTitle,
    passkeyTitle,
    changeAvatar,
  } = useIntlayer('profile-form');
  const { mutate: updateUser, isPending } = useUpdateUser();
  const { mutate: uploadAvatar, isPending: isUploadingAvatar } =
    useUploadUserAvatar();
  const { data: passkeysData, refetch: refetchPasskeys } = useListPasskeys();
  const passkeys = passkeysData?.data ?? [];
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    uploadAvatar(file);
    // Reset so selecting the same file again triggers onChange
    e.target.value = '';
  };

  const onSubmitSuccess = (data: ProfileFormData) => {
    if (!user) return;
    updateUser(
      { ...data, id: String(user.id) },
      { onSuccess: () => setIsEditProfileOpen(false) }
    );
  };

  const handleCloseEditProfile = () => {
    setIsEditProfileOpen(false);
    form.reset(user);
  };

  useEffect(() => {
    if (user) {
      form.reset(user);
    }
  }, [form.reset, user]);

  return (
    <div className="flex w-full max-w-6xl flex-col items-center justify-center gap-8">
      <input
        ref={avatarInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={handleAvatarChange}
      />
      <ProfileBanner
        avatar={
          <Avatar
            size="2xl"
            src={user?.image ?? undefined}
            fullname={user?.name}
            isLoading={isUploadingAvatar}
            onClick={() => avatarInputRef.current?.click()}
            hoverable
            alt={changeAvatar.value}
          />
        }
        name={user?.name}
        email={user?.email}
        actions={
          <>
            <Button
              onClick={() => setIsChangePasswordOpen(true)}
              color="text"
              variant="outline"
              Icon={LockIcon}
              label={changePasswordTitle.value}
            >
              {changePasswordTitle}
            </Button>
            <Button
              onClick={() => setIsEditProfileOpen(true)}
              color="text"
              Icon={PenIcon}
              label={editButton.ariaLabel.value}
            >
              {editButton.text}
            </Button>
          </>
        }
      />

      <div className={PROFILE_COLUMNS_CLASS_NAME}>
        <div className="flex w-full flex-col gap-6">
          <ConnectedAccounts />
        </div>

        <div className="flex w-full flex-col gap-6">
          <ProfileCard title={twoFactorTitle}>
            <TwoFactorAuth />
          </ProfileCard>
          <ProfileCard title={passkeyTitle}>
            <PasskeyManagement
              passkeys={passkeys}
              onPasskeyAdded={refetchPasskeys}
              onPasskeyDeleted={refetchPasskeys}
            />
          </ProfileCard>
        </div>
      </div>

      <DeleteUser />

      <Modal
        isOpen={isEditProfileOpen}
        onClose={handleCloseEditProfile}
        title={title.value}
        padding="md"
      >
        {isEditProfileOpen && (
          <Form
            toolName="updateProfile"
            toolDescription="Fill the display name of the signed-in user. The user reviews and saves it."
            onSubmitSuccess={onSubmitSuccess}
            className="w-full"
            form={form}
          >
            <FormInput
              name="name"
              toolParamDescription="New display name of the user."
              id="profile-name-input"
              label={nameInput.label}
              placeholder={nameInput.placeholder.value}
              isRequired
            />
            <ModalActions>
              <FormButton
                type="submit"
                color="text"
                isLoading={isPending}
                label={editButton.ariaLabel.value}
              >
                {editButton.text}
              </FormButton>
            </ModalActions>
          </Form>
        )}
      </Modal>

      <ChangePasswordModal
        isOpen={isChangePasswordOpen}
        onClose={() => setIsChangePasswordOpen(false)}
      />
    </div>
  );
};

export const ProfileForm: FC = () => (
  <Suspense fallback={<ProfileSkeleton />}>
    <ProfileFormContent />
  </Suspense>
);
