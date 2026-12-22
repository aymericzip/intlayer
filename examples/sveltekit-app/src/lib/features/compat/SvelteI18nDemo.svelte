<script lang="ts">
import { _, locale } from '@intlayer/svelte-i18n';
import { useIntlayer } from 'svelte-intlayer';
import DemoRow from '../../components/ui/DemoRow.svelte';
import './i18n';

/**
 * svelte-i18n code, unchanged: the `$_` store (alias `$t`, `$format`) and
 * `$locale`. The first segment of the id is the key of the dictionary.
 */
let { count }: { count: number } = $props();

const content = useIntlayer('compat-card');
const { rows } = $derived($content);

/** Tag function of the rich message: its chunks, in bold. */
const bold = (chunks: unknown[]): string =>
  `<strong class="font-semibold">${chunks.join('')}</strong>`;
</script>

<div>
  <DemoRow
    api={rows.interpolation}
    call={"$_('compat-demo.greeting', { values: { name: 'Ada' } })"}
  >
    {$_('compat-demo.greeting', { values: { name: 'Ada' } })}
  </DemoRow>
  <DemoRow
    api={rows.plural}
    call={"$_('compat-demo.clicks', { values: { count } })"}
  >
    {$_('compat-demo.clicks', { values: { count } })}
  </DemoRow>
  <DemoRow
    api={rows.richText}
    call={"{@html $_('compat-demo.rich', { values: { bold } })}"}
  >
    <!-- The message comes from a dictionary; `values` holds no user input -->
    {@html $_('compat-demo.rich', { values: { bold } })}
  </DemoRow>
  <DemoRow api={rows.locale} call="$locale">
    <code dir="ltr" class="font-mono text-xs">{$locale}</code>
  </DemoRow>
</div>
