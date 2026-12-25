<script lang="ts">
import ContentNode from '../../components/ui/ContentNode.svelte';
import { useIntlayer } from 'svelte-intlayer';
import {compileMarkdown} from 'svelte-intlayer/markdown';
import FilePanel from './FilePanel.svelte';
const MAX_MESSAGE_COUNT = 3;

  const content = useIntlayer('content-files-card');
  const perLocale = useIntlayer('per-locale-demo');
  const markdownFile = useIntlayer('markdown-file-demo');
  const embeddedFile = useIntlayer('embedded-file-demo');
  const profile = useIntlayer('schema-profile');
  const icuMessages = useIntlayer('icu-messages');
  const poMessages = useIntlayer('po-messages');
  let messageCount = $state(1);

  

</script>
<div class="grid gap-4 md:grid-cols-2">
      <FilePanel title={$content.perLocale} path={"$perLocale.{en,fr,es}.content.ts"}>
        <div class="text-sm font-medium"><ContentNode node={$perLocale.title} /></div>
        <p class="mt-1 text-sm text-neutral"><ContentNode node={$perLocale.description} /></p>
      </FilePanel>

      <FilePanel title={$content.markdownFile} path={"guide.{en,fr,es}.content.md"}>
        <div class="mb-1 flex gap-2 text-xs text-neutral">
          <span><ContentNode node={$markdownFile.metadata.title} /></span>·
          <span>
            <ContentNode node={$content.readingTime({
              minutes: $markdownFile.metadata.readingTime.value,
            })} />
          </span>
        </div>
        <div class="prose-content">{@html compileMarkdown($markdownFile.value)}</div>
      </FilePanel>

      <FilePanel title={$content.embeddedFile} path={"files/terms.{en,fr,es}.md"}>
        <div class="prose-content">{@html compileMarkdown($embeddedFile.terms.value)}</div>
      </FilePanel>

      <FilePanel title={$content.schema} path="schema: 'profile'">
        <dl class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm">
          <dt class="text-neutral">name</dt>
          <dd><ContentNode node={$profile.name} /></dd>
          <dt class="text-neutral">role</dt>
          <dd><ContentNode node={$profile.role} /></dd>
          <dt class="text-neutral"><ContentNode node={$content.yearsOfExperience} /></dt>
          <dd><ContentNode node={$profile.yearsOfExperience} /></dd>
        </dl>
      </FilePanel>

      <FilePanel title={$content.icu} path={"locales/icu-messages/{locale}.json"}>
        <p class="text-sm"><ContentNode node={$icuMessages.greeting({ name: 'Ada' })} /></p>
        <div class="mt-2 flex items-center gap-3 text-sm">
          <label class="flex items-center gap-2 text-xs text-neutral">
            <ContentNode node={$content.messages} />
            <input type="range" min={0} max={MAX_MESSAGE_COUNT} value={messageCount} oninput={(event) =>
                (messageCount = Number(event.currentTarget.value))
              } class="w-20 accent-(--accent)" />
          </label>
          <ContentNode node={$icuMessages.inbox(messageCount)} />
        </div>
      </FilePanel>

      <FilePanel title={$content.po} path={"locale-po/po-messages.{locale}.po"}>
        <div class="text-sm font-medium"><ContentNode node={$poMessages.headline} /></div>
        <p class="mt-1 text-sm text-neutral"><ContentNode node={$poMessages.tooling} /></p>
      </FilePanel>
    </div>
