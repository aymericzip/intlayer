import { Container } from '@intlayer/design-system/container';
import { CodeBlock } from '@intlayer/design-system/ide';
import { Modal } from '@intlayer/design-system/modal';
import type { Dictionary } from '@intlayer/types/dictionary';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';

type DictionaryPreviewModalProps = {
  isOpen: boolean;
  onClose: () => void;
  dictionary: Dictionary | null;
};

export const DictionaryPreviewModal: FC<DictionaryPreviewModalProps> = ({
  isOpen,
  onClose,
  dictionary,
}) => {
  const content = useIntlayer('dictionary-list');

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        dictionary
          ? `${content.previewModal.title.value} — ${dictionary.key}`
          : content.previewModal.title.value
      }
      size="lg"
      padding="md"
    >
      {dictionary && (
        <Container
          roundedSize="2xl"
          className="w-full overflow-x-auto bg-text/80 p-2"
        >
          <CodeBlock lang="json">
            {JSON.stringify(dictionary, null, 2)}
          </CodeBlock>
        </Container>
      )}
    </Modal>
  );
};
