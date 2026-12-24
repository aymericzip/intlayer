import { Modal } from '@intlayer/design-system/modal';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { SendInvitationForm } from './SendInvitationForm';

type SendInvitationModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export const SendInvitationModal: FC<SendInvitationModalProps> = ({
  isOpen,
  onClose,
}) => {
  const content = useIntlayer('send-invitation-modal');
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={content.sendAffiliateInvitation}
      description={content.inviteSomeoneToJoinThe}
      padding="md"
    >
      <SendInvitationForm onSuccess={onClose} />
    </Modal>
  );
};
