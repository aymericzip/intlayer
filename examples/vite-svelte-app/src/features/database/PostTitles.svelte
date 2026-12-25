<script lang="ts">
import ContentNode from '../../components/ui/ContentNode.svelte';
import { type Id } from '@intlayer/db';
import { useIntlayer } from 'svelte-intlayer';
import { useLocale } from 'svelte-intlayer';
import { getVisibleLocales } from '../../components/ui/visibleLocales';
import { getPostTitles } from './reads';
import { useDatabaseRead } from './useDatabaseRead.svelte';
import SubTitle from './SubTitle.svelte';
let props: { postId: Id<'blogPost'> } = $props();

  const dictionary = useIntlayer('database-demo');
const { post: postContent } = $derived($dictionary);
  const { locale } = useLocale();
  const readPostTitles = useDatabaseRead(
    () => [props.postId] as const,
    getPostTitles
  );
  const postTitles = $derived(readPostTitles());

const titles=$derived(postTitles.status==='success'?postTitles.data?.title:undefined);
  const {visibleLocales,hiddenCount}=$derived(getVisibleLocales(Object.keys(titles??{}),$locale));
  </script>
{#if titles}
        <SubTitle><ContentNode node={postContent.titleInEveryLocale} /></SubTitle>
        <ul class="space-y-1 text-sm">
          {#each visibleLocales as titleLocale}<li>
              <code dir="ltr" class="me-2 font-mono text-xs text-neutral">
                {titleLocale}
              </code>
              {titles[titleLocale as keyof typeof titles]}
            </li>{/each}
          {#if hiddenCount > 0}<li class="font-mono text-xs text-neutral">+ {hiddenCount}</li>{/if}
        </ul>
      {/if}
