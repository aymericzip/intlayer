<script setup lang="ts">
/**
 * Intlayer Database from a Vite SPA: reads of `publicRead` tables in the
 * current locale, `include` of related tables, an A/B test on record
 * variants and translation statuses.
 *
 * Writes and functions run on the server: see `db/seed.ts` and the `*.db.ts`
 * files next to this one.
 */
import { blogPost, type Id } from '@intlayer/db';
import { computed, onMounted, ref } from 'vue';
import { useIntlayer, useLocale } from 'vue-intlayer';
import { useRoute, useRouter } from 'vue-router';
import Panel from '../../components/ui/Panel.vue';
import SegmentedControl from '../../components/ui/SegmentedControl.vue';
import { useBrowserValue } from '../../components/ui/useBrowserValue';
import LatestPosts from './LatestPosts.vue';
import PostDetailView from './PostDetailView.vue';
import { AB_TEST_GROUPS, type AbTestGroup } from './reads';

const AB_TEST_STORAGE_KEY = 'intlayer-db-demo-ab-group';
/** Fired when this tab changes the group: `storage` only fires in other tabs. */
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

/**
 * Group of the visitor, kept in `localStorage` so it stays stable. In
 * production, take it from an experiment or a cookie.
 */
const useAbTestGroup = () => {
  const storedGroup = useBrowserValue(
    () => localStorage.getItem(AB_TEST_STORAGE_KEY),
    null,
    subscribeToAbTestGroup
  );

  return computed<AbTestGroup>({
    get: () =>
      isAbTestGroup(storedGroup.value) ? storedGroup.value : 'default',
    set: (nextGroup) => {
      localStorage.setItem(AB_TEST_STORAGE_KEY, nextGroup);
      window.dispatchEvent(new Event(AB_TEST_CHANGE_EVENT));
    },
  });
};

const content = useIntlayer('database-demo');
const { locale } = useLocale();
const group = useAbTestGroup();
const route = useRoute();
const router = useRouter();
/** The URL is read once mounted: the pre-rendered HTML has no post selected. */
const isMounted = ref(false);

onMounted(() => {
  isMounted.value = true;
});

/** Post shown in the detail panel, kept in the `post` URL parameter. */
const selectedPostId = computed(() => {
  const postParameter = isMounted.value ? route.query.post : undefined;

  // An untrusted URL parameter becomes a typed id, or `null` when malformed
  return blogPost.normalizeId(
    typeof postParameter === 'string' ? postParameter : null
  );
});

/** Selects a post, or closes the detail with `null`, keeping the other parameters. */
const selectPost = (postId: Id<'blogPost'> | null) =>
  router.replace({
    query: { ...route.query, post: postId ?? undefined },
    hash: route.hash,
  });

// Rebuilt on a locale switch: the labels are the nodes of the new locale
const groupOptions = computed(() =>
  AB_TEST_GROUPS.map((abTestGroup) => ({
    value: abTestGroup,
    label:
      abTestGroup === 'default' ? content.abTest.groupA : content.abTest.groupB,
  }))
);
</script>

<template>
  <div class="flex flex-col gap-4">
    <Panel :title="content.abTest.title">
      <p class="mb-3 text-sm text-neutral">
        <content.abTest.description />
      </p>
      <SegmentedControl
        v-model="group"
        :label="content.abTest.title.value"
        :options="groupOptions"
      />
    </Panel>

    <div class="grid gap-4 lg:grid-cols-2">
      <LatestPosts
        :locale="locale"
        :group="group"
        :selected-post-id="selectedPostId"
        @select="selectPost"
      />
      <PostDetailView
        v-if="selectedPostId"
        :post-id="selectedPostId"
        :locale="locale"
        :group="group"
        @close="selectPost(null)"
      />
      <Panel v-else class="min-w-0">
        <p class="text-sm text-neutral"><content.selectPost /></p>
      </Panel>
    </div>
  </div>
</template>
