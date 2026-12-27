import { Container } from '@intlayer/design-system/container';
import { Image as ImageIcon } from '@intlayer/design-system/icons';
import { Loader } from '@intlayer/design-system/loader';
import { cn } from '@intlayer/design-system/utils';
import { type ChangeEvent, type FC, useRef } from 'react';

/** Picture formats the API accepts. */
export const ACCEPTED_PICTURE_TYPES =
  'image/jpeg,image/png,image/webp,image/gif';

type PicturePickerProps = {
  /** Name of the action, for screen readers. */
  label: string;
  src?: string;
  isLoading?: boolean;
  onSelect: (file: File) => void;
  /** Sets the ratio and the width of the picture. */
  className?: string;
};

/** Picture replaced with a click, through the file dialog. */
export const PicturePicker: FC<PicturePickerProps> = ({
  label,
  src,
  isLoading = false,
  onSelect,
  className,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Allows to choose the same file again
    event.target.value = '';
    if (file) onSelect(file);
  };

  return (
    <Container
      roundedSize="2xl"
      border
      borderColor="neutral"
      className={cn('relative overflow-hidden', className)}
    >
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_PICTURE_TYPES}
        className="hidden"
        onChange={handleChange}
      />
      <button
        type="button"
        aria-label={label}
        aria-busy={isLoading}
        onClick={() => inputRef.current?.click()}
        className="flex size-full cursor-pointer items-center justify-center bg-text/5 transition-opacity outline-none hover:opacity-80 focus-visible:ring-2 focus-visible:ring-text/60 focus-visible:ring-inset motion-reduce:transition-none"
      >
        {src ? (
          <img src={src} alt="" className="size-full object-cover" />
        ) : (
          <ImageIcon aria-hidden className="size-5 text-muted-foreground" />
        )}
      </button>
      {isLoading && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-background/70">
          <Loader />
        </div>
      )}
    </Container>
  );
};
