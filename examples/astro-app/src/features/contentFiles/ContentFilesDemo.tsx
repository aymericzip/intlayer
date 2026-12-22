import { type FC, type ReactNode, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  IntlayerIsland,
  type IslandProps,
} from '../../components/islands/IntlayerIsland';
import { Panel } from '../../components/ui/Panel';

const MAX_MESSAGE_COUNT = 3;

const FilePanel: FC<{
  title: ReactNode;
  /** Path of the source, relative to the project */
  path: string;
  children: ReactNode;
}> = ({ title, path, children }) => (
  <Panel
    title={
      <span className="flex flex-wrap items-baseline justify-between gap-2">
        {title}
        <span dir="ltr" className="font-mono text-xs text-neutral">
          {path}
        </span>
      </span>
    }
  >
    {children}
  </Panel>
);

/** The same `useIntlayer` reads content from every kind of file. */
const ContentFilesDemoContent: FC = () => {
  const content = useIntlayer('content-files-card');
  const perLocale = useIntlayer('per-locale-demo');
  const markdownFile = useIntlayer('markdown-file-demo');
  const embeddedFile = useIntlayer('embedded-file-demo');
  const profile = useIntlayer('schema-profile');
  const icuMessages = useIntlayer('icu-messages');
  const poMessages = useIntlayer('po-messages');
  const [messageCount, setMessageCount] = useState(1);

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <FilePanel
        title={content.perLocale}
        path="perLocale.{en,fr,es}.content.ts"
      >
        <div className="text-sm font-medium">{perLocale.title}</div>
        <p className="mt-1 text-sm text-neutral">{perLocale.description}</p>
      </FilePanel>

      <FilePanel
        title={content.markdownFile}
        path="guide.{en,fr,es}.content.md"
      >
        <div className="mb-1 flex gap-2 text-xs text-neutral">
          <span>{markdownFile.metadata.title}</span>·
          <span>
            {content.readingTime({
              minutes: markdownFile.metadata.readingTime.value,
            })}
          </span>
        </div>
        <div className="prose-content">{markdownFile}</div>
      </FilePanel>

      <FilePanel title={content.embeddedFile} path="files/terms.{en,fr,es}.md">
        <div className="prose-content">{embeddedFile.terms}</div>
      </FilePanel>

      <FilePanel title={content.schema} path="schema: 'profile'">
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm">
          <dt className="text-neutral">name</dt>
          <dd>{profile.name}</dd>
          <dt className="text-neutral">role</dt>
          <dd>{profile.role}</dd>
          <dt className="text-neutral">{content.yearsOfExperience}</dt>
          <dd>{profile.yearsOfExperience}</dd>
        </dl>
      </FilePanel>

      <FilePanel title={content.icu} path="locales/icu-messages/{locale}.json">
        <p className="text-sm">{icuMessages.greeting({ name: 'Ada' })}</p>
        <div className="mt-2 flex items-center gap-3 text-sm">
          <label className="flex items-center gap-2 text-xs text-neutral">
            {content.messages}
            <input
              type="range"
              min={0}
              max={MAX_MESSAGE_COUNT}
              value={messageCount}
              onChange={(event) => setMessageCount(Number(event.target.value))}
              className="w-20 accent-(--accent)"
            />
          </label>
          {icuMessages.inbox(messageCount)}
        </div>
      </FilePanel>

      <FilePanel title={content.po} path="locale-po/po-messages.{locale}.po">
        <div className="text-sm font-medium">{poMessages.headline}</div>
        <p className="mt-1 text-sm text-neutral">{poMessages.tooling}</p>
      </FilePanel>
    </div>
  );
};

/** Island of the card: rendered by Astro at build time, hydrated in the browser. */
export const ContentFilesDemo: FC<IslandProps> = ({ locale }) => (
  <IntlayerIsland locale={locale}>
    <ContentFilesDemoContent />
  </IntlayerIsland>
);
