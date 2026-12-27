import {
  useEnableTwoFactor,
  useSession,
  useVerifyTotp,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { CopyButton } from '@intlayer/design-system/copy-button';
import {
  Form,
  FormButton,
  FormInputPassword,
  FormOTP,
  useForm,
  useFormState,
} from '@intlayer/design-system/form';
import { Modal, ModalActions } from '@intlayer/design-system/modal';
import { SlideTransition } from '@intlayer/design-system/slide-transition';
import type { FC } from 'react';
import { useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { QRCode } from 'react-qr-code';
import {
  type TwoFactorAuthForm,
  type TwoFactorAuthOTPSchema,
  useTwoFactorAuthOTPSchema,
  useTwoFactorAuthSchema,
} from './useTwoFactorAuthSchema';

type TwoFactorData = {
  totpURI: string;
  backupCodes: string[];
};

const MODAL_STEPS = ['enable', 'qrcode', 'backupCodes'] as const;

type ModalType = (typeof MODAL_STEPS)[number] | null;

export const EnableTwoFactor: FC = () => {
  const { enableButton, modal, qrCode, backupCodes } =
    useIntlayer('two-factor-auth');
  const { revalidateSession } = useSession();
  const { mutateAsync: enableTwoFactor, isPending: isEnablingTwoFactor } =
    useEnableTwoFactor();
  const { mutateAsync: verifyTotp, isPending: isVerifyingTotp } =
    useVerifyTotp();
  const [modalType, setModalType] = useState<ModalType>(null);
  const [twoFactorData, setTwoFactorData] = useState<TwoFactorData | null>(
    null
  );

  const TwoFactorAuthSchema = useTwoFactorAuthSchema();
  const form = useForm(TwoFactorAuthSchema, {
    defaultValues: {
      password: '',
    },
  });
  const { isSubmitting } = useFormState(form);

  const isModalOpen = modalType !== null;

  const handleOpenModal = () => {
    setModalType('enable');
    form.reset();
  };

  const handleCloseModal = () => {
    setModalType(null);
    form.reset();
  };

  const handleSubmit = async ({ password }: TwoFactorAuthForm) => {
    const { data } = await enableTwoFactor({ password });

    // better-auth resolves on a wrong password, without `data`
    if (!data || !('totpURI' in data)) return;

    setTwoFactorData({ totpURI: data.totpURI, backupCodes: data.backupCodes });
    setModalType('qrcode');
    form.reset();
  };

  const handleVerifyCode = async (code: string) => {
    if (isVerifyingTotp) return;

    const result = await verifyTotp({ code });

    // The backup codes only work once a code proved that the app is set up
    if (!result.error) setModalType('backupCodes');
  };

  const handleBackupCodesDone = () => {
    setTwoFactorData(null);
    revalidateSession();
    handleCloseModal();
  };

  const renderModalContent = () => {
    if (modalType === 'qrcode' && twoFactorData) {
      return (
        <QRCodeVerification
          data={twoFactorData}
          onVerify={handleVerifyCode}
          isVerifying={isVerifyingTotp}
        />
      );
    }

    if (modalType === 'backupCodes' && twoFactorData) {
      return (
        <BackupCodesDisplay
          backupCodes={twoFactorData.backupCodes}
          onDone={handleBackupCodesDone}
        />
      );
    }

    if (modalType === 'enable') {
      return (
        <Form
          onSubmitSuccess={handleSubmit}
          className="flex w-full flex-col"
          form={form}
        >
          <FormInputPassword
            name="password"
            id="enable-two-factor-password"
            autoComplete="current-password"
            placeholder={modal.passwordPlaceholder.value}
            isRequired
            autoFocus
          />

          <ModalActions isCancelDisabled={isEnablingTwoFactor || isSubmitting}>
            <FormButton
              type="submit"
              color="text"
              isLoading={isEnablingTwoFactor}
              label={modal.confirmButton.value}
            >
              {modal.confirmButton}
            </FormButton>
          </ModalActions>
        </Form>
      );
    }

    return null;
  };

  const { title, description } =
    modalType === 'qrcode'
      ? qrCode
      : modalType === 'backupCodes'
        ? backupCodes
        : modal.enable;

  return (
    <>
      <Button
        onClick={handleOpenModal}
        color="text"
        label={enableButton.ariaLabel.value}
      >
        {enableButton.text}
      </Button>

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={title}
        description={description}
        hasCloseButton={modalType !== 'backupCodes'}
        padding="md"
      >
        {modalType && (
          <SlideTransition
            stepKey={modalType}
            stepIndex={MODAL_STEPS.indexOf(modalType)}
          >
            {renderModalContent()}
          </SlideTransition>
        )}
      </Modal>
    </>
  );
};

// QR Code Verification Component
const QRCodeVerification: FC<{
  data: TwoFactorData;
  onVerify: (code: string) => Promise<void>;
  isVerifying: boolean;
}> = ({ data, onVerify, isVerifying }) => {
  const { qrCode } = useIntlayer('two-factor-auth');
  const TwoFactorAuthOTPSchema = useTwoFactorAuthOTPSchema();
  const form = useForm(TwoFactorAuthOTPSchema);

  const handleSubmit = ({ code }: TwoFactorAuthOTPSchema) => onVerify(code);
  const manualKey = new URL(data.totpURI).searchParams.get('secret');

  return (
    <Form
      form={form}
      onSubmitSuccess={handleSubmit}
      autoComplete
      className="flex flex-col gap-4"
    >
      <div className="mx-auto w-fit items-center justify-center rounded-lg bg-white p-4">
        <QRCode size={200} value={data.totpURI} />
      </div>

      {manualKey && (
        <div className="flex flex-col gap-1 text-center text-sm text-neutral">
          {qrCode.manualKey}
          <code className="wrap-anywhere text-text select-all" dir="ltr">
            {manualKey}
          </code>
        </div>
      )}

      <div className="m-auto my-2 flex max-w-sm flex-col gap-2">
        <label htmlFor="verification-code" className="text-sm font-medium">
          {qrCode.codeLabel}
        </label>
        <FormOTP
          id="verification-code"
          name="code"
          type="text"
          placeholder={qrCode.codePlaceholder.value}
          maxLength={6}
          onComplete={onVerify}
          autoFocus
        />
      </div>

      <ModalActions className="mt-0">
        <FormButton
          type="submit"
          color="text"
          isLoading={isVerifying}
          label={qrCode.submitButton.value}
        >
          {qrCode.submitButton}
        </FormButton>
      </ModalActions>
    </Form>
  );
};

// Backup Codes Display Component
const BackupCodesDisplay: FC<{
  backupCodes: string[];
  onDone: () => void;
}> = ({ backupCodes: codes, onDone }) => {
  const { backupCodes } = useIntlayer('two-factor-auth');

  return (
    <div className="flex w-full flex-col">
      <div className="m-auto grid max-w-sm grid-cols-2 gap-2">
        {codes.map((code) => (
          <div
            key={code}
            dir="ltr"
            className="bg-neutral/10 px-3 py-2 font-mono text-sm"
          >
            {code}
          </div>
        ))}
      </div>

      <ModalActions hasCancelButton={false}>
        <CopyButton
          content={codes.join('\n')}
          size="md"
          color="text"
          variant="outline"
          label={backupCodes.copyButton.value}
        >
          {backupCodes.copyButton}
        </CopyButton>
        <FormButton
          type="submit"
          onClick={onDone}
          color="text"
          label={backupCodes.doneButton.value}
        >
          {backupCodes.doneButton}
        </FormButton>
      </ModalActions>
    </div>
  );
};
