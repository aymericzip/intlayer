import { FormButton } from '@intlayer/design-system/form';
import { Check } from '@intlayer/design-system/icons';
import { Modal, ModalActions } from '@intlayer/design-system/modal';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ConfigCodePreview } from './ConfigCodePreview';

type ConfigFilePreviewModalProps = {
  isOpen: boolean;
  onClose: () => void;
  fileContent: string;
  onConfirm: () => void;
  isLoading?: boolean;
};

export const ConfigFilePreviewModal: FC<ConfigFilePreviewModalProps> = ({
  isOpen,
  onClose,
  fileContent,
  onConfirm,
  isLoading,
}) => {
  const content = useIntlayer('repository-link');

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      padding="md"
      title={content.modal?.confirmTitle}
    >
      <ConfigCodePreview className="max-h-[55dvh]">
        {fileContent}
      </ConfigCodePreview>

      <ModalActions>
        <FormButton
          type="submit"
          onClick={onConfirm}
          color="text"
          Icon={Check}
          isLoading={isLoading}
          label={content.actions?.useThisFile?.value}
        >
          {content.actions?.useThisFile}
        </FormButton>
      </ModalActions>
    </Modal>
  );
};
