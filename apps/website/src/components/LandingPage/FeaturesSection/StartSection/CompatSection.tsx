import { IDE } from '@intlayer/design-system/ide';
import { type FC, useMemo } from 'react';
import { FrameworkSelector } from '../FrameworkSelector';
import { COMPAT_FRAMEWORKS } from './compatLibraries';
import { COMPAT_SAMPLES, getCompatConfiguration } from './compatSamples';
import { useCompatSelection } from './useCompatSelection';

const toCodeFence = (lang: string, code: string): string =>
  `\`\`\`${lang}\n${code}\n\`\`\``;

/** Tab of the bundler configuration, after the component and its messages. */
const BUNDLER_TAB = 2;

/** Namespace of the messages in every sample. */
const MESSAGES_KEY = 'booking';

/** Project already translated: its own files, and the change to make. */
export const CompatSection: FC = () => {
  const { framework, library } = useCompatSelection();
  const libraryId = library.id;

  const pages = useMemo(() => {
    const { component, messages, bundler, contentRule } =
      COMPAT_SAMPLES[libraryId];

    return [
      ...[component, messages, bundler].map(({ path, lang, code }) => ({
        path,
        content: toCodeFence(lang, code),
        isOpen: true,
        definitions:
          path === component.path
            ? [{ key: MESSAGES_KEY, path: messages.path }]
            : undefined,
      })),
      {
        path: 'intlayer.config.ts',
        content: toCodeFence('ts', getCompatConfiguration(contentRule)),
        isOpen: false,
      },
    ];
  }, [libraryId]);

  return (
    <div className="flex h-full flex-col items-center gap-2 md:gap-3">
      <div className="min-h-0 w-full flex-1">
        <IDE
          key={libraryId}
          pages={pages}
          activeTab={BUNDLER_TAB}
          className="h-full shadow-lg"
        />
      </div>
      <FrameworkSelector frameworks={COMPAT_FRAMEWORKS} value={framework} />
    </div>
  );
};
