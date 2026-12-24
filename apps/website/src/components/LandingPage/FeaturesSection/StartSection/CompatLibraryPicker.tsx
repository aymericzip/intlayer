import { TechLogo } from '@intlayer/design-system/tech-logo';
import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import type { CompatLibrary } from './compatLibraries';
import { useStartingPoint } from './StartingPointContext';
import { useCompatSelection } from './useCompatSelection';

const LOGO_CLASS_NAME = 'size-4 shrink-0 object-contain sm:size-5';

const LibraryLogo: FC<Pick<CompatLibrary, 'logo'>> = ({ logo }) =>
  'tech' in logo ? (
    <TechLogo name={logo.tech} aria-hidden className={LOGO_CLASS_NAME} />
  ) : (
    <img
      src={logo.url}
      alt=""
      width={20}
      height={20}
      className={LOGO_CLASS_NAME}
    />
  );

type CompatLibraryPickerProps = { label: string };

/** Libraries of the framework picked, each showing its own files. */
export const CompatLibraryPicker: FC<CompatLibraryPickerProps> = ({
  label,
}) => {
  const { setLibraryId } = useStartingPoint();
  const { libraries, library } = useCompatSelection();

  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {libraries.map(({ id, name, logo }) => {
        const isSelected = library.id === id;

        return (
          <button
            key={id}
            type="button"
            aria-pressed={isSelected}
            onClick={() => setLibraryId(id)}
            className={cn(
              'flex cursor-pointer items-center gap-1.5 rounded-lg border px-2 py-1.5 text-xs font-medium text-foreground transition-colors',
              isSelected
                ? 'border-transparent ring-1 ring-text'
                : 'border-neutral/40 hover:border-neutral'
            )}
          >
            <LibraryLogo logo={logo} />
            <bdi>{name}</bdi>
          </button>
        );
      })}
    </div>
  );
};
