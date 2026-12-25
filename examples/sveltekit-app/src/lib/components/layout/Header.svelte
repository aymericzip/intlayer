<script lang="ts">
import ContentNode from '../ui/ContentNode.svelte';
import { getLocalizedUrl } from 'intlayer';
import { useIntlayer } from 'svelte-intlayer';
import { useLocale } from 'svelte-intlayer';
import Icon from '../ui/Icon.svelte';
import LocaleSwitcher from './LocaleSwitcher.svelte';
import ThemeToggle from './ThemeToggle.svelte';

  const dictionary = useIntlayer('showcase');
const { header } = $derived($dictionary);
  const { locale } = useLocale();

  

</script>
<header class="sticky top-0 z-40 border-b border-border bg-background">
      <div class="mx-auto flex h-14 max-w-7xl items-center gap-2 px-4 sm:px-6">
        <a href="#top" class="flex items-center gap-2">
          <Icon name="IntlayerMark" />
          <span class="text-lg font-semibold">Intlayer</span>
        </a>
        <span aria-hidden="true" class="ms-1 text-neutral/50">
          /
        </span>
        <span class="flex items-center gap-1.5 text-sm text-neutral">
          <Icon name="SvelteMark" />
          <span class="sr-only sm:not-sr-only">SvelteKit</span>
        </span>

        <div class="ms-auto flex items-center gap-2">
          <a href={getLocalizedUrl(
              'https://intlayer.org/doc/environment/sveltekit',
              $locale
            )} target="_blank" rel="noopener" class="hidden h-8 items-center gap-1 rounded-full px-3 text-sm text-neutral transition-colors hover:bg-card-hover hover:text-foreground sm:inline-flex">
            <ContentNode node={header.documentation} />
            <Icon name="ArrowUpRightIcon" width={14} height={14} />
          </a>
          <LocaleSwitcher />
          <ThemeToggle />
        </div>
      </div>
    </header>
