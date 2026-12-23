<script lang="ts">
import { getHTMLContext } from './context';
import type { HTMLComponents } from './types';

type HTMLRendererProps = {
  value: string;
  /** Component overrides, merged over the ones of the nearest provider. */
  components?: HTMLComponents<'permissive', {}>;
};

const { value, components }: HTMLRendererProps = $props();

const context = getHTMLContext();

const htmlContent = $derived(context.renderHTML(value, { components }));
</script>

{@html htmlContent}
