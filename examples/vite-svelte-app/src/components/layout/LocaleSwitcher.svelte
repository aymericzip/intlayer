<script lang="ts">
import { getLocaleName } from 'intlayer';
import { localeMap } from 'intlayer';
import { useIntlayer } from 'svelte-intlayer';
import { cn } from '../ui/cn';
import Icon from '../ui/Icon.svelte';
import { useLocaleSwitch } from './useLocaleSwitch';

  const dictionary = useIntlayer('showcase');
const { header } = $derived($dictionary);
  let isOpen = $state(false);
  let container = $state<HTMLDivElement>();

  const { locale: currentLocale, setLocale } = useLocaleSwitch();

  $effect(() => {
    if (!isOpen) return;

    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!container?.contains(event.target as Node)) {
        (isOpen = false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') (isOpen = false);
    };

    document.addEventListener('mousedown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);

    return () => {
      document.removeEventListener('mousedown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  });

  

</script>
<div bind:this={container} class="relative">
      <button type="button" aria-expanded={isOpen ? 'true' : 'false'} aria-label={header.localeSwitcherLabel.value} onclick={() => (isOpen = !isOpen)} class="inline-flex h-8 cursor-pointer items-center gap-2 rounded-full border border-border px-3 text-sm transition-colors hover:bg-card-hover">
        <Icon name="GlobeIcon" class="text-neutral" />
        {getLocaleName($currentLocale)}
        <Icon name="ChevronDownIcon" class={cn(
            'text-neutral transition-transform duration-150 ease-out',
            isOpen && 'rotate-180'
          )} />
      </button>

      {#if isOpen}<ul class="absolute inset-e-0 z-50 mt-2 max-h-[calc(100dvh-5rem)] w-56 overflow-y-auto overscroll-contain rounded-xl border border-border bg-background p-1 shadow-[0_8px_24px_rgb(0_0_0/0.08)]">
          {#each localeMap(({locale})=>locale) as locale}
            <li>
              <button
                type="button"
                lang={locale}
                aria-current={locale === $currentLocale ? 'true' : undefined}
                aria-label={`${header.localeSwitcherLabel.value} ${locale}`}
                onclick={() => {
                  setLocale(locale);
                  (isOpen = false);
                }}
                class="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-start transition-colors hover:bg-card-hover"
              >
                <span class="flex-1">
                  <span class="block text-sm">{getLocaleName(locale)}</span>
                  <span class="block text-xs text-neutral">
                    {getLocaleName(locale, $currentLocale)}
                  </span>
                </span>
                <span class="font-mono text-xs text-neutral">{locale}</span>
                {#if locale === $currentLocale}
                  <Icon name="CheckIcon" class="text-accent" />{/if}
              </button>
            </li>
          {/each}
        </ul>{/if}
    </div>
