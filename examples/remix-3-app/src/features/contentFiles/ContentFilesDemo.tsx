import { useIntlayer } from 'remix-intlayer';
import { type Handle, type RemixNode, unsafeHTML } from 'remix/component';
import { Panel } from '../../components/ui/Panel';
import { RangeControl } from '../../components/ui/public/RangeControl';
import { TabPanel } from '../../components/ui/TabPanel';

const MAX_MESSAGE_COUNT = 3;
const DEFAULT_MESSAGE_COUNT = 1;
const INBOX_PANEL_ID_PREFIX = 'icu-inbox';

const FilePanel =
  (
    handle: Handle<{
      title: string;
      /** Path of the source, relative to the project */
      path: string;
      children?: RemixNode;
    }>
  ) =>
  () => (
    <Panel
      title={
        <span class="flex flex-wrap items-baseline justify-between gap-2">
          {handle.props.title}
          <span dir="ltr" class="font-mono text-xs text-neutral">
            {handle.props.path}
          </span>
        </span>
      }
    >
      {handle.props.children}
    </Panel>
  );

/** The same `useIntlayer` reads content from every kind of file. */
export const ContentFilesDemo = (_handle: Handle) => () => {
  const content = useIntlayer('content-files-card');
  const perLocale = useIntlayer('per-locale-demo');
  const markdownFile = useIntlayer('markdown-file-demo');
  const embeddedFile = useIntlayer('embedded-file-demo');
  const profile = useIntlayer('schema-profile');
  const icuMessages = useIntlayer('icu-messages');
  const poMessages = useIntlayer('po-messages');
  const messageCounts = Array.from(
    { length: MAX_MESSAGE_COUNT + 1 },
    (_value, count) => count
  );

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
          <span>{markdownFile.metadata.title.value}</span>·
          <span>
            {content.readingTime({
              minutes: markdownFile.metadata.readingTime.value,
            })}
          </span>
        </div>
        <div
          class="prose-content"
          innerHTML={unsafeHTML(markdownFile.toHTML())}
        />
      </FilePanel>

      <FilePanel title={content.embeddedFile} path="files/terms.{en,fr,es}.md">
        <div
          class="prose-content"
          innerHTML={unsafeHTML(embeddedFile.terms.toHTML())}
        />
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
          <RangeControl
            label={content.messages}
            min={0}
            max={MAX_MESSAGE_COUNT}
            defaultValue={DEFAULT_MESSAGE_COUNT}
            panelIdPrefix={INBOX_PANEL_ID_PREFIX}
          />
          {/* Every count is rendered: the slider shows one */}
          {messageCounts.map((count) => (
            <TabPanel
              key={count}
              panelIdPrefix={INBOX_PANEL_ID_PREFIX}
              value={String(count)}
              isActive={count === DEFAULT_MESSAGE_COUNT}
            >
              {icuMessages.inbox(count)}
            </TabPanel>
          ))}
        </div>
      </FilePanel>

      <FilePanel title={content.po} path="locale-po/po-messages.{locale}.po">
        <div class="text-sm font-medium">{poMessages.headline}</div>
        <p class="mt-1 text-sm text-neutral">{poMessages.tooling}</p>
      </FilePanel>
    </div>
  );
};
