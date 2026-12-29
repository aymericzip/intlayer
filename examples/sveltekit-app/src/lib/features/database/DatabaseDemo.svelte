<script lang="ts">
import { blogPost } from '@intlayer/db';
import ContentNode from '../../components/ui/ContentNode.svelte';
import { goto } from '$app/navigation';
import { useIntlayer } from 'svelte-intlayer';
import { useLocale } from 'svelte-intlayer';
import Panel from '../../components/ui/Panel.svelte';
import SegmentedControl from '../../components/ui/SegmentedControl.svelte';
import { useBrowserValue } from '../../components/ui/useBrowserValue';
import { AB_TEST_GROUPS } from './reads';
import { type AbTestGroup } from './reads';
import LatestPosts from './LatestPosts.svelte';
import PostDetailView from './PostDetailView.svelte';
const AB_TEST_STORAGE_KEY = 'intlayer-db-demo-ab-group';
const AB_TEST_CHANGE_EVENT = 'intlayer-db-demo-ab-group-change';
const subscribeToAbTestGroup = (onChange: () => void) => {
  window.addEventListener('storage', onChange);
  window.addEventListener(AB_TEST_CHANGE_EVENT, onChange);

  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(AB_TEST_CHANGE_EVENT, onChange);
  };
};
const isAbTestGroup = (value: unknown): value is AbTestGroup =>
  AB_TEST_GROUPS.some((group) => group === value);

  const storedGroup = useBrowserValue(
    () => localStorage.getItem(AB_TEST_STORAGE_KEY),
    null,
    subscribeToAbTestGroup
  );

  const selectGroup = (nextGroup: AbTestGroup) => {
    localStorage.setItem(AB_TEST_STORAGE_KEY, nextGroup);
    window.dispatchEvent(new Event(AB_TEST_CHANGE_EVENT));
  };

  const group = (): AbTestGroup => {
    const stored = $storedGroup;
    return isAbTestGroup(stored) ? stored : 'default';
  };


  const dictionary = useIntlayer('database-demo');
const { abTest, selectPost } = $derived($dictionary);
  const { locale } = useLocale();
  const post = useBrowserValue(()=>new URLSearchParams(location.search).get('post'),null,(update)=>{
    window.addEventListener('popstate',update);
    return ()=>window.removeEventListener('popstate',update);
  });
  const selectedPostId=$derived(blogPost.normalizeId($post ?? undefined));
  const selectPostId=(id:string|null)=>{
    const url=new URL(location.href);
    if(id) url.searchParams.set('post',id);
    else url.searchParams.delete('post');
    // Shallow routing: the URL changes, no load function runs again
    void goto(url,{shallow:true});
    post.set(id);
  };
  const groupLabels: Record<AbTestGroup, unknown> = $derived({
    default: abTest.groupA,
    short_title: abTest.groupB,
  });

  

</script>
<div class="flex flex-col gap-4">
      <Panel title={abTest.title}>
        <p class="mb-3 text-sm text-neutral"><ContentNode node={abTest.description} /></p>
        <SegmentedControl label={abTest.title.value} value={group()} onChange={selectGroup} options={AB_TEST_GROUPS.map((abTestGroup) => ({
            value: abTestGroup,
            label: groupLabels[abTestGroup],
          }))} />
      </Panel>

      <div class="grid gap-4 lg:grid-cols-2">
        <LatestPosts locale={$locale} group={group()} selectedPostId={selectedPostId} onSelect={selectPostId} />
        {#if selectedPostId}<PostDetailView postId={selectedPostId} locale={$locale} group={group()} onClose={() => selectPostId(null)} />{:else}<Panel>
              <p class="text-sm text-neutral"><ContentNode node={selectPost} /></p>
            </Panel>{/if}
      </div>
    </div>
