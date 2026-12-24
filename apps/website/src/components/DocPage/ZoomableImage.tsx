import { Modal } from '@intlayer/design-system/modal';
import { MoveDiagonal } from 'lucide-react';
import { type FC, type ReactNode, type SyntheticEvent, useState } from 'react';
import { useIntlayer } from 'react-intlayer';

type ZoomableImageProps = {
  /** The image, in all its theme variants. */
  children: ReactNode;
  /** The same image, sized for the modal. */
  enlargedImage: ReactNode;
  alt?: string;
};

/** A table holding the image would enlarge itself on the same event. */
const stopPropagation = (event: SyntheticEvent) => event.stopPropagation();

/** Image opening in a modal on click, announced by an icon on hover. */
export const ZoomableImage: FC<ZoomableImageProps> = ({
  children,
  enlargedImage,
  alt,
}) => {
  const { enlargeImage } = useIntlayer('zoomable-image');
  const [isOpen, setIsOpen] = useState(false);
  // Kept mounted once opened, for the closing animation
  const [hasOpened, setHasOpened] = useState(false);

  const openImage = (event: SyntheticEvent) => {
    stopPropagation(event);
    setHasOpened(true);
    setIsOpen(true);
  };

  return (
    <>
      <button
        type="button"
        aria-label={alt ? `${enlargeImage.value} – ${alt}` : enlargeImage.value}
        aria-haspopup="dialog"
        onClick={openImage}
        onKeyDown={stopPropagation}
        className="group/zoom relative m-auto block w-fit max-w-full cursor-zoom-in rounded-lg outline-offset-4"
      >
        {children}
        <span
          aria-hidden="true"
          className="absolute inset-e-2 top-2 rounded-lg border bg-background/80 p-1.5 text-text opacity-0 backdrop-blur transition-opacity group-hover/zoom:opacity-100 group-focus-visible/zoom:opacity-100 motion-reduce:transition-none"
        >
          <MoveDiagonal className="size-4" />
        </span>
      </button>
      {hasOpened && (
        <Modal
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          size="unset"
          padding="sm"
          roundedSize="2xl"
          hasCloseButton
          className="bg-background"
          aria-label={alt || enlargeImage.value}
        >
          {enlargedImage}
        </Modal>
      )}
    </>
  );
};
