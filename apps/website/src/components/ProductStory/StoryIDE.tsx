import { IDE } from '@intlayer/design-system/ide';
import { type MotionValue, useMotionValueEvent } from 'framer-motion';
import { type FC, useMemo, useRef, useState } from 'react';

export type StoryFile = {
  /** Path in the file tree. */
  path: string;
  lang: string;
  code: string;
};

type StoryIDEProps = {
  files: readonly StoryFile[];
  position: MotionValue<number>;
  /** File shown first, instead of the one of the current step. */
  initialFile?: number;
};

/** Design system IDE that opens the file of the current step. */
export const StoryIDE: FC<StoryIDEProps> = ({
  files,
  position,
  initialFile,
}) => {
  const getStepFile = (value: number) =>
    Math.min(files.length - 1, Math.round(value));
  const [activeTab, setActiveTab] = useState(
    () => initialFile ?? getStepFile(position.get())
  );
  const stepFileRef = useRef(getStepFile(position.get()));
  const pages = useMemo(
    () =>
      files.map(({ path, lang, code }) => ({
        path,
        content: `\`\`\`${lang}\n${code}\n\`\`\``,
        isOpen: true,
      })),
    [files]
  );

  // The file opened by the visitor stays until the next step
  useMotionValueEvent(position, 'change', (value) => {
    const stepFile = getStepFile(value);
    if (stepFile === stepFileRef.current) return;

    stepFileRef.current = stepFile;
    setActiveTab(stepFile);
  });

  return (
    <IDE pages={pages} activeTab={activeTab} className="h-full shadow-lg" />
  );
};
