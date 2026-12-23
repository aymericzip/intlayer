import { IDE } from '@intlayer/design-system/ide';
import { type MotionValue, useMotionValueEvent } from 'framer-motion';
import { type FC, useMemo, useState } from 'react';

export type StoryFile = {
  /** Path in the file tree. */
  path: string;
  lang: string;
  code: string;
};

type StoryIDEProps = {
  files: readonly StoryFile[];
  position: MotionValue<number>;
};

/** Design system IDE that opens the file of the current step. */
export const StoryIDE: FC<StoryIDEProps> = ({ files, position }) => {
  const [activeTab, setActiveTab] = useState(0);
  const pages = useMemo(
    () =>
      files.map(({ path, lang, code }) => ({
        path,
        content: `\`\`\`${lang}\n${code}\n\`\`\``,
        isOpen: true,
      })),
    [files]
  );

  useMotionValueEvent(position, 'change', (value) =>
    setActiveTab(Math.min(files.length - 1, Math.round(value)))
  );

  return (
    <IDE pages={pages} activeTab={activeTab} className="h-full shadow-lg" />
  );
};
