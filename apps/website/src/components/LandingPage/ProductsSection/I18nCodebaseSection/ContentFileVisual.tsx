import { CodeBlock } from '@intlayer/design-system/ide';
import type { FC } from 'react';

const FILE_NAME = 'bookingCard.content.ts';

const CONTENT_FILE = `import { t, type Dictionary } from 'intlayer';

export default {
  key: 'booking-card',
  content: {
    title: t({
      en: 'Dinner for two',
      fr: 'Dîner pour deux',
      es: 'Cena para dos',
    }),
  },
} satisfies Dictionary;`;

/** Content file, next to the component using it. */
export const ContentFileVisual: FC = () => (
  <div dir="ltr" className="flex min-w-0 flex-col gap-3 text-left">
    <span className="font-mono text-xs text-muted-foreground">{FILE_NAME}</span>
    <div className="overflow-x-auto">
      <CodeBlock
        lang="ts"
        className="text-[11px] md:text-[13px] max-md:[&_code]:leading-4! max-md:[&_pre]:leading-4!"
      >
        {CONTENT_FILE}
      </CodeBlock>
    </div>
  </div>
);
