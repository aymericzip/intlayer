import {
  blogPost,
  type DatabaseLocale,
  type Id,
  isDatabaseError,
  type RecordVariantValue,
} from '@intlayer/db';
import type { JSX } from '@solidjs/web';
import { useNavigate, useSearch } from '@tanstack/solid-router';
import { useIntlayer, useLocale } from 'solid-intlayer';
import { useDate } from 'solid-intlayer/format';
import { MarkdownRenderer } from 'solid-intlayer/markdown';
import { type Component, Show } from 'solid-js';
import { cn } from '../../components/ui/cn';
import { Notice } from '../../components/ui/Notice';
import { Panel } from '../../components/ui/Panel';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { useBrowserValue } from '../../components/ui/useBrowserValue';
import { getVisibleLocales } from '../../components/ui/visibleLocales';
import {
  AB_TEST_GROUPS,
  type AbTestGroup,
  getPostDetail,
  getPostTitles,
  listLatestPosts,
  type PostSummary,
} from './reads';
import { useDatabaseRead } from './useDatabaseRead';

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

  const selectGroup = (nextGroup: AbTestGroup) => {
    localStorage.setItem(AB_TEST_STORAGE_KEY, nextGroup);
    window.dispatchEvent(new Event(AB_TEST_CHANGE_EVENT));
  };

  const group = (): AbTestGroup => {
    const stored = storedGroup();
    return isAbTestGroup(stored) ? stored : 'default';
  };
  return [group, selectGroup] as const;
};

/** Variant of a record as `_variant` returns it, for display. */
const formatVariant = (
  variant: RecordVariantValue | null | undefined,
  baseRecordLabel: string
): string => {
  if (variant === null || variant === undefined) return baseRecordLabel;

  return typeof variant === 'string' ? variant : JSON.stringify(variant);
};

const Chip: Component<{ children: JSX.Element }> = (props) => (
  <span class="rounded-md border border-border px-1.5 py-0.5 text-xs text-neutral">
    {props.children}
  </span>
);

const SubTitle: Component<{ children: JSX.Element }> = (props) => (
  <div class="mt-4 mb-2 text-xs font-medium text-neutral">{props.children}</div>
);

/** Shows the code of a `DatabaseError`, branching on `code`, never on `message`. */
const DatabaseErrorMessage: Component<{ error: unknown }> = (props) => {
  const content = useIntlayer('database-demo');

  return (
    <Notice tone="error">
      {isDatabaseError(props.error) ? (
        <>
          <code dir="ltr" class="font-mono">
            {props.error.code}
          </code>{' '}
          {props.error.message}
        </>
      ) : (
        String(props.error)
      )}
      {!isDatabaseError(props.error, 'SERVER_ONLY') && (
        <div class="mt-1 text-xs text-neutral">{content.errorHint}</div>
      )}
    </Notice>
  );
};

const PostListItem: Component<{
  post: PostSummary;
  isSelected: boolean;
  onSelect: (postId: Id<'blogPost'>) => void;
}> = (props) => {
  const content = useIntlayer('database-demo');
  const formatDate = useDate();

  return (
    <li>
      <button
        type="button"
        onClick={() => props.onSelect(props.post._id)}
        class={cn(
          'w-full cursor-pointer rounded-lg px-3 py-2.5 text-start transition-colors',
          props.isSelected ? 'bg-card-hover' : 'hover:bg-card-hover/60'
        )}
      >
        <span class="block text-sm font-medium">{props.post.title}</span>
        <span class="mt-0.5 block text-xs text-neutral">
          {props.post.excerpt}
        </span>
        <span class="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-neutral">
          {props.post.author &&
            content.byAuthor({ name: props.post.author.name })}{' '}
          ·{' '}
          {formatDate(props.post.publishedAt, {
            dateStyle: 'medium',
            timeZone: 'UTC',
          })}{' '}
          · {content.commentCount(props.post.comments.count)}
          {props.post.tags.map((tag) => (
            <Chip>{tag.label}</Chip>
          ))}
        </span>
      </button>
    </li>
  );
};

const LatestPosts: Component<{
  locale: DatabaseLocale;
  group: AbTestGroup;
  selectedPostId: Id<'blogPost'> | null;
  onSelect: (postId: Id<'blogPost'>) => void;
}> = (props) => {
  const content = useIntlayer('database-demo');

  const readLatestPosts = useDatabaseRead(
    () => [props.locale, props.group] as const,
    listLatestPosts
  );
  const renderResult = () => {
    const latestPosts = readLatestPosts();

    return (
      <Panel title={content.latestPosts}>
        {latestPosts.status === 'loading' && (
          <p class="text-sm text-neutral">{content.loading}</p>
        )}
        {latestPosts.status === 'offline' && (
          <Notice tone="warning">{content.errorHint}</Notice>
        )}
        {latestPosts.status === 'error' && (
          <DatabaseErrorMessage error={latestPosts.error} />
        )}
        {latestPosts.status === 'success' &&
          (latestPosts.data.items.length === 0 ? (
            <p class="text-sm text-neutral">{content.noPosts}</p>
          ) : (
            <ul class="space-y-1">
              {latestPosts.data.items.map((post) => (
                <PostListItem
                  post={post}
                  isSelected={post._id === props.selectedPostId}
                  onSelect={props.onSelect}
                />
              ))}
            </ul>
          ))}
      </Panel>
    );
  };
  return <>{renderResult()}</>;
};

const PostTitles: Component<{ postId: Id<'blogPost'> }> = (props) => {
  const content = useIntlayer('database-demo');
  const { locale } = useLocale();
  const readPostTitles = useDatabaseRead(
    () => [props.postId] as const,
    getPostTitles
  );
  const renderResult = () => {
    const postTitles = readPostTitles();

    if (postTitles.status !== 'success' || !postTitles.data) return null;

    const titles = postTitles.data.title;
    const { visibleLocales, hiddenCount } = getVisibleLocales(
      Object.keys(titles),
      locale()
    );

    return (
      <>
        <SubTitle>{content.post.titleInEveryLocale}</SubTitle>
        <ul class="space-y-1 text-sm">
          {visibleLocales.map((titleLocale) => (
            <li>
              <code dir="ltr" class="me-2 font-mono text-xs text-neutral">
                {titleLocale}
              </code>
              {titles[titleLocale as keyof typeof titles]}
            </li>
          ))}
          {hiddenCount > 0 && (
            <li class="font-mono text-xs text-neutral">+ {hiddenCount}</li>
          )}
        </ul>
      </>
    );
  };
  return <>{renderResult()}</>;
};

const PostDetailView: Component<{
  postId: Id<'blogPost'>;
  locale: DatabaseLocale;
  group: AbTestGroup;
  onClose: () => void;
}> = (props) => {
  const {
    abTest,
    post: postContent,
    loading,
    errorHint,
  } = useIntlayer('database-demo');
  const readPostDetail = useDatabaseRead(
    () => [props.postId, props.locale, props.group] as const,
    getPostDetail
  );
  const renderResult = () => {
    const postDetail = readPostDetail();

    return (
      <Panel
        title={
          <span class="flex items-center justify-between gap-2">
            {postContent.title}
            <button
              type="button"
              onClick={props.onClose}
              class="cursor-pointer rounded-lg border border-border px-2 py-0.5 text-xs hover:bg-card-hover"
            >
              {postContent.close}
            </button>
          </span>
        }
      >
        {postDetail.status === 'loading' && (
          <p class="text-sm text-neutral">{loading}</p>
        )}
        {postDetail.status === 'offline' && (
          <Notice tone="warning">{errorHint}</Notice>
        )}
        {postDetail.status === 'error' && (
          <DatabaseErrorMessage error={postDetail.error} />
        )}
        {postDetail.status === 'success' && !postDetail.data && (
          <p class="text-sm text-neutral">{postContent.notFound}</p>
        )}
        {postDetail.status === 'success' && postDetail.data && (
          <article>
            <h3 class="text-lg font-medium">{postDetail.data.title}</h3>
            <div class="mt-1 text-xs text-neutral">
              {abTest.servedVariant}:{' '}
              <code dir="ltr" class="font-mono">
                {formatVariant(
                  postDetail.data._variant,
                  abTest.baseRecord.value
                )}
              </code>
            </div>

            <div class="prose-content mt-3">
              <MarkdownRenderer dictionaryKey="database-demo" keyPath={[]}>
                {postDetail.data.content}
              </MarkdownRenderer>
            </div>

            {postDetail.data.author && (
              <p class="mt-3 text-sm text-neutral">
                <strong class="text-foreground">
                  {postDetail.data.author.name}
                </strong>{' '}
                {postDetail.data.author.bio}
              </p>
            )}

            <SubTitle>{postContent.latestComments}</SubTitle>
            <ul class="space-y-1 text-sm">
              {postDetail.data.comments.items.map((comment) => (
                <li>
                  <strong>{comment.authorName}</strong>: {comment.body}
                </li>
              ))}
            </ul>

            <SubTitle>{postContent.translationStatus}</SubTitle>
            <div class="flex flex-wrap gap-1.5">
              {Object.entries(postDetail.data._translation).map(
                ([field, status]) => (
                  <Chip>
                    {field}: {status}
                  </Chip>
                )
              )}
            </div>

            <PostTitles postId={props.postId} />
          </article>
        )}
      </Panel>
    );
  };
  return <>{renderResult()}</>;
};

/**
 * Intlayer Database from the browser: reads of `publicRead` tables in the
 * current locale, `include` of related tables, an A/B test on record
 * variants and translation statuses.
 *
 * Writes and functions run on the server: see `db/seed.ts` and the `*.db.ts`
 * files next to this one.
 */
export const DatabaseDemo: Component = () => {
  const content = useIntlayer('database-demo');
  const { locale } = useLocale();
  const [group, setGroup] = useAbTestGroup();
  const search = useSearch({ from: '/{-$locale}/' });
  const navigate = useNavigate({ from: '/{-$locale}/' });
  // An untrusted URL parameter becomes a typed id, or `null` when malformed
  const selectedPostId = () => blogPost.normalizeId(search().post);

  /** Keeps the selected post in the URL, without scrolling to the top. */
  const selectPostInUrl = (postId: Id<'blogPost'> | undefined) =>
    navigate({
      to: '.',
      search: (previousSearch) => ({ ...previousSearch, post: postId }),
      hash: true,
      resetScroll: false,
      hashScrollIntoView: false,
    });
  const groupLabels: Record<AbTestGroup, () => JSX.Element> = {
    default: () => content.abTest.groupA,
    short_title: () => content.abTest.groupB,
  };

  return (
    <div class="flex flex-col gap-4">
      <Panel title={content.abTest.title}>
        <p class="mb-3 text-sm text-neutral">{content.abTest.description}</p>
        <SegmentedControl
          label={content.abTest.title.value}
          value={group()}
          onChange={setGroup}
          options={AB_TEST_GROUPS.map((abTestGroup) => ({
            value: abTestGroup,
            label: groupLabels[abTestGroup](),
          }))}
        />
      </Panel>

      <div class="grid gap-4 lg:grid-cols-2">
        <LatestPosts
          locale={locale()}
          group={group()}
          selectedPostId={selectedPostId()}
          onSelect={selectPostInUrl}
        />
        <Show
          when={selectedPostId()}
          keyed
          fallback={
            <Panel>
              <p class="text-sm text-neutral">{content.selectPost}</p>
            </Panel>
          }
        >
          {(postId) => (
            <PostDetailView
              postId={postId}
              locale={locale()}
              group={group()}
              onClose={() => selectPostInUrl(undefined)}
            />
          )}
        </Show>
      </div>
    </div>
  );
};
