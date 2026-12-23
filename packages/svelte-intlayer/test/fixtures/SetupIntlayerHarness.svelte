<script lang="ts">
import type { Dictionary } from '@intlayer/types/dictionary';
import type { ProviderVariant } from '@intlayer/types/module_augmentation';
import { setupIntlayer } from '../../src/client/setupIntlayer.svelte';
import SetupIntlayerContent from './SetupIntlayerContent.svelte';

const { dictionary }: { dictionary: Dictionary } = $props();
const intlayer = setupIntlayer('en');

/** Changes the ambient variant of the context. */
export const setVariant = (variant: ProviderVariant): void => {
  intlayer.setVariant(variant);
};
</script>

<SetupIntlayerContent {dictionary} />
