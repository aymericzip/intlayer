import {
  useListPasskeys,
  useSession,
  useUpdateUser,
  useUploadUserAvatar,
} from '@intlayer/design-system/api';
import { Avatar } from '@intlayer/design-system/avatar';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import {
  Form,
  FormButton,
  FormInput,
  useForm,
} from '@intlayer/design-system/form';
import { Modal, ModalActions } from '@intlayer/design-system/modal';
import { LockIcon, PenIcon } from 'lucide-react';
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

  const hasPasswordColumn =
    user?.lastLoginMethod === 'email' || user?.lastLoginMethod === 'passkey';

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
      <Container
        roundedSize="2xl"
        border
        borderColor="neutral"
        className="w-full flex-row flex-wrap items-center gap-6 p-5"
      >
        <input
          ref={avatarInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={handleAvatarChange}
        />
        <Avatar
          size="2xl"
          src={user?.image ?? undefined}
          fullname={user?.name}
          isLoading={isUploadingAvatar}
          onClick={() => avatarInputRef.current?.click()}
          hoverable
          alt={changeAvatar.value}
        />
        <div className="flex flex-col gap-1">
          <span className="text-2xl font-medium text-text">{user?.name}</span>
          <span className="text-sm text-neutral">{user?.email}</span>
        </div>
        <div className="ms-auto mt-auto flex flex-row gap-2">
          {hasPasswordColumn ? (
            <Button
              onClick={() => setIsChangePasswordOpen(true)}
              color="text"
              variant="outline"
              Icon={LockIcon}
              label={changePasswordTitle.value}
            >
              {changePasswordTitle}
            </Button>
          ) : (
            <span className="h-full"></span>
          )}
          <Button
            onClick={() => setIsEditProfileOpen(true)}
            color="text"
            Icon={PenIcon}
            label={editButton.ariaLabel.value}
          >
            {editButton.text}
          </Button>
        </div>
      </Container>

      <div className="grid w-full grid-cols-1 items-start gap-6 md:grid-cols-2">
        <div className="flex w-full flex-col gap-6">
          <ConnectedAccounts />
        </div>

        <div className="flex w-full flex-col gap-6">
          <Container
            roundedSize="2xl"
            border
            borderColor="neutral"
            className="relative w-full p-5"
          >
            <h2 className="mb-4 text-base font-medium text-text">
              {twoFactorTitle}
            </h2>
            <TwoFactorAuth />
          </Container>
          <Container
            roundedSize="2xl"
            border
            borderColor="neutral"
            className="w-full p-5"
          >
            <h2 className="mb-4 text-base font-medium text-text">
              {passkeyTitle}
            </h2>
            <PasskeyManagement
              passkeys={passkeys}
              onPasskeyAdded={refetchPasskeys}
              onPasskeyDeleted={refetchPasskeys}
            />
          </Container>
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
