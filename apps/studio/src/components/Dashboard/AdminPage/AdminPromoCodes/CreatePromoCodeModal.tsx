import { Modal } from '@intlayer/design-system/modal';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { CreatePromoCodeForm } from './CreatePromoCodeForm';

type CreatePromoCodeModalProps = {
  isOpen: boolean;
  onClose: () => void;
  affiliateId?: string;
};

export const CreatePromoCodeModal: FC<CreatePromoCodeModalProps> = ({
  isOpen,
  onClose,
  affiliateId,
}) => {
  const content = useIntlayer('admin-promo-codes');
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={content.modalTitle}
      description={content.modalDesc}
      padding="md"
    >
      <CreatePromoCodeForm onSuccess={onClose} affiliateId={affiliateId} />
    </Modal>
  );
};
export default CreatePromoCodeModal;
