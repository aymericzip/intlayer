import type { JSX } from '@solidjs/web';
import { useIntlayer } from 'solid-intlayer';
import { type Component, createSignal } from 'solid-js';
import { Panel } from '../../components/ui/Panel';

const MAX_MESSAGE_COUNT = 3;

const FilePanel: Component<{
  title: JSX.Element;
  /** Path of the source, relative to the project */
  path: string;
  children: JSX.Element;
}> = (props) => (
  <Panel
    title={
      <span class="flex flex-wrap items-baseline justify-between gap-2">
        {props.title}
        <span dir="ltr" class="font-mono text-xs text-neutral">
          {props.path}
        </span>
      </span>
    }
  >
    {props.children}
  </Panel>
);

/** The same `useIntlayer` reads content from every kind of file. */
export const ContentFilesDemo: Component = () => {
  const content = useIntlayer('content-files-card');
  const perLocale = useIntlayer('per-locale-demo');
  const markdownFile = useIntlayer('markdown-file-demo');
  const embeddedFile = useIntlayer('embedded-file-demo');
  const profile = useIntlayer('schema-profile');
  const icuMessages = useIntlayer('icu-messages');
  const poMessages = useIntlayer('po-messages');
  const [messageCount, setMessageCount] = createSignal(1);

  return (
    <div class="grid gap-4 md:grid-cols-2">
      <FilePanel
        title={content.perLocale}
        path="perLocale.{en,fr,es}.content.ts"
      >
        <div class="text-sm font-medium">{perLocale.title}</div>
        <p class="mt-1 text-sm text-neutral">{perLocale.description}</p>
      </FilePanel>

      <FilePanel
        title={content.markdownFile}
        path="guide.{en,fr,es}.content.md"
      >
        <div class="mb-1 flex gap-2 text-xs text-neutral">
          <span>{markdownFile.metadata.title}</span>·
          <span>
            {content.readingTime({
              minutes: markdownFile.metadata.readingTime.value,
            })}
          </span>
        </div>
        <div class="prose-content">{markdownFile}</div>
      </FilePanel>

      <FilePanel title={content.embeddedFile} path="files/terms.{en,fr,es}.md">
        <div class="prose-content">{embeddedFile.terms}</div>
      </FilePanel>

      <FilePanel title={content.schema} path="schema: 'profile'">
        <dl class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm">
          <dt class="text-neutral">name</dt>
          <dd>{profile.name}</dd>
          <dt class="text-neutral">role</dt>
          <dd>{profile.role}</dd>
          <dt class="text-neutral">{content.yearsOfExperience}</dt>
          <dd>{profile.yearsOfExperience}</dd>
        </dl>
      </FilePanel>

      <FilePanel title={content.icu} path="locales/icu-messages/{locale}.json">
        <p class="text-sm">{icuMessages.greeting({ name: 'Ada' })}</p>
        <div class="mt-2 flex items-center gap-3 text-sm">
          <label class="flex items-center gap-2 text-xs text-neutral">
            {content.messages}
            <input
              type="range"
              min={0}
              max={MAX_MESSAGE_COUNT}
              value={messageCount()}
              onInput={(event) =>
                setMessageCount(Number(event.currentTarget.value))
              }
              class="w-20 accent-(--accent)"
            />
          </label>
          {icuMessages.inbox(messageCount())}
        </div>
      </FilePanel>

      <FilePanel title={content.po} path="locale-po/po-messages.{locale}.po">
        <div class="text-sm font-medium">{poMessages.headline}</div>
        <p class="mt-1 text-sm text-neutral">{poMessages.tooling}</p>
      </FilePanel>
    </div>
  );
};
