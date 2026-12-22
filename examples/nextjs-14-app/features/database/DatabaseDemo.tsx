'use client';

import {
  type DatabaseLocale,
  type Id,
  isDatabaseError,
  type RecordVariantValue,
} from '@intlayer/db';
import { getLocalizedUrl } from 'intlayer';
import { useIntlayer, useLocale } from 'next-intlayer';
import { useDate } from 'next-intlayer/format';
import { MarkdownRenderer } from 'next-intlayer/markdown';
import { useRouter } from 'next/navigation';
import type { FC, ReactNode } from 'react';
import { cn } from '../../components/ui/cn';
import { Notice } from '../../components/ui/Notice';
import { Panel } from '../../components/ui/Panel';
import { SearchParamsBoundary } from '../../components/ui/SearchParamsBoundary';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { useBrowserValue } from '../../components/ui/useBrowserValue';
import { getVisibleLocales } from '../../components/ui/visibleLocales';
import { db } from '../../lib/db';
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
const useAbTestGroup = (): [AbTestGroup, (group: AbTestGroup) => void] => {
  const storedGroup = useBrowserValue(
    () => localStorage.getItem(AB_TEST_STORAGE_KEY),
    null,
    subscribeToAbTestGroup
  );

  const selectGroup = (nextGroup: AbTestGroup) => {
    localStorage.setItem(AB_TEST_STORAGE_KEY, nextGroup);
    window.dispatchEvent(new Event(AB_TEST_CHANGE_EVENT));
  };

  return [isAbTestGroup(storedGroup) ? storedGroup : 'default', selectGroup];
};

/** Variant of a record as `_variant` returns it, for display. */
const formatVariant = (
  variant: RecordVariantValue | null | undefined,
  baseRecordLabel: string
): string => {
  if (variant === null || variant === undefined) return baseRecordLabel;

  return typeof variant === 'string' ? variant : JSON.stringify(variant);
};

const Chip: FC<{ children: ReactNode }> = ({ children }) => (
  <span className="rounded-md border border-border px-1.5 py-0.5 text-xs text-neutral">
    {children}
  </span>
);

const SubTitle: FC<{ children: ReactNode }> = ({ children }) => (
  <div className="mt-4 mb-2 text-xs font-medium text-neutral">{children}</div>
);

/** Shows the code of a `DatabaseError`, branching on `code`, never on `message`. */
const DatabaseErrorMessage: FC<{ error: unknown }> = ({ error }) => {
  const content = useIntlayer('database-demo');

  return (
    <Notice tone="error">
      {isDatabaseError(error) ? (
        <>
          <code dir="ltr" className="font-mono">
            {error.code}
          </code>{' '}
          {error.message}
        </>
      ) : (
        String(error)
      )}
      {!isDatabaseError(error, 'SERVER_ONLY') && (
        <div className="mt-1 text-xs text-neutral">{content.errorHint}</div>
      )}
    </Notice>
  );
};

const PostListItem: FC<{
  post: PostSummary;
  isSelected: boolean;
  onSelect: (postId: Id<'blogPost'>) => void;
}> = ({ post, isSelected, onSelect }) => {
  const content = useIntlayer('database-demo');
  const formatDate = useDate();

  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(post._id)}
        className={cn(
          'w-full cursor-pointer rounded-lg px-3 py-2.5 text-start transition-colors',
          isSelected ? 'bg-card-hover' : 'hover:bg-card-hover/60'
        )}
      >
        <span className="block text-sm font-medium">{post.title}</span>
        <span className="mt-0.5 block text-xs text-neutral">
          {post.excerpt}
        </span>
        <span className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-neutral">
          {post.author && content.byAuthor({ name: post.author.name })} ·{' '}
          {formatDate(post.publishedAt, {
            dateStyle: 'medium',
            timeZone: 'UTC',
          })}{' '}
          · {content.commentCount(post.comments.count)}
          {post.tags.map((tag) => (
            <Chip key={tag._id}>{tag.label}</Chip>
          ))}
        </span>
      </button>
    </li>
  );
};

const LatestPosts: FC<{
  locale: DatabaseLocale;
  group: AbTestGroup;
  selectedPostId: Id<'blogPost'> | null;
  onSelect: (postId: Id<'blogPost'>) => void;
}> = ({ locale, group, selectedPostId, onSelect }) => {
  const content = useIntlayer('database-demo');
  // Every input of the read is in its key: a new locale or group reads again
  const latestPosts = useDatabaseRead(`latest-posts:${locale}:${group}`, () =>
    listLatestPosts(locale, group)
  );

  return (
    <Panel title={content.latestPosts}>
      {latestPosts.status === 'loading' && (
        <p className="text-sm text-neutral">{content.loading}</p>
      )}
      {latestPosts.status === 'error' && (
        <DatabaseErrorMessage error={latestPosts.error} />
      )}
      {latestPosts.status === 'success' &&
        (latestPosts.data.items.length === 0 ? (
          <p className="text-sm text-neutral">{content.noPosts}</p>
        ) : (
          <ul className="space-y-1">
            {latestPosts.data.items.map((post) => (
              <PostListItem
                key={post._id}
                post={post}
                isSelected={post._id === selectedPostId}
                onSelect={onSelect}
              />
            ))}
          </ul>
        ))}
    </Panel>
  );
};

const PostTitles: FC<{ postId: Id<'blogPost'> }> = ({ postId }) => {
  const { post: postContent } = useIntlayer('database-demo');
  const { locale } = useLocale();
  const postTitles = useDatabaseRead(`post-titles:${postId}`, () =>
    getPostTitles(postId)
  );

  if (postTitles.status !== 'success' || !postTitles.data) return null;

  const titles = postTitles.data.title;
  const { visibleLocales, hiddenCount } = getVisibleLocales(
    Object.keys(titles),
    locale
  );

  return (
    <>
      <SubTitle>{postContent.titleInEveryLocale}</SubTitle>
      <ul className="space-y-1 text-sm">
        {visibleLocales.map((titleLocale) => (
          <li key={titleLocale}>
            <code dir="ltr" className="me-2 font-mono text-xs text-neutral">
              {titleLocale}
            </code>
            {titles[titleLocale as keyof typeof titles]}
          </li>
        ))}
        {hiddenCount > 0 && (
          <li className="font-mono text-xs text-neutral">+ {hiddenCount}</li>
        )}
      </ul>
    </>
  );
};

const PostDetailView: FC<{
  postId: Id<'blogPost'>;
  locale: DatabaseLocale;
  group: AbTestGroup;
  onClose: () => void;
}> = ({ postId, locale, group, onClose }) => {
  const { abTest, post: postContent, loading } = useIntlayer('database-demo');
  const postDetail = useDatabaseRead(`post:${postId}:${locale}:${group}`, () =>
    getPostDetail(postId, locale, group)
  );

  return (
    <Panel
      title={
        <span className="flex items-center justify-between gap-2">
          {postContent.title}
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-border px-2 py-0.5 text-xs hover:bg-card-hover"
          >
            {postContent.close}
          </button>
        </span>
      }
    >
      {postDetail.status === 'loading' && (
        <p className="text-sm text-neutral">{loading}</p>
      )}
      {postDetail.status === 'error' && (
        <DatabaseErrorMessage error={postDetail.error} />
      )}
      {postDetail.status === 'success' && !postDetail.data && (
        <p className="text-sm text-neutral">{postContent.notFound}</p>
      )}
      {postDetail.status === 'success' && postDetail.data && (
        <article>
          <h3 className="text-lg font-medium">{postDetail.data.title}</h3>
          <div className="mt-1 text-xs text-neutral">
            {abTest.servedVariant}:{' '}
            <code dir="ltr" className="font-mono">
              {formatVariant(postDetail.data._variant, abTest.baseRecord.value)}
            </code>
          </div>

          <div className="prose-content mt-3">
            <MarkdownRenderer>{postDetail.data.content}</MarkdownRenderer>
          </div>

          {postDetail.data.author && (
            <p className="mt-3 text-sm text-neutral">
              <strong className="text-foreground">
                {postDetail.data.author.name}
              </strong>{' '}
              {postDetail.data.author.bio}
            </p>
          )}

          <SubTitle>{postContent.latestComments}</SubTitle>
          <ul className="space-y-1 text-sm">
            {postDetail.data.comments.items.map((comment) => (
              <li key={comment._id}>
                <strong>{comment.authorName}</strong>: {comment.body}
              </li>
            ))}
          </ul>

          <SubTitle>{postContent.translationStatus}</SubTitle>
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(postDetail.data._translation).map(
              ([field, status]) => (
                <Chip key={field}>
                  {field}: {status}
                </Chip>
              )
            )}
          </div>

          <PostTitles postId={postId} />
        </article>
      )}
    </Panel>
  );
};

/**
 * Intlayer Database from Client Components: reads of `publicRead` tables in the
 * current locale, `include` of related tables, an A/B test on record
 * variants and translation statuses.
 *
 * Writes and functions run on the server: see `db/seed.ts` and `db/blog/*`.
 */
export const DatabaseDemo: FC = () => {
  const { abTest, selectPost } = useIntlayer('database-demo');
  const { locale } = useLocale();
  const pathname = getLocalizedUrl('/', locale);
  const [group, setGroup] = useAbTestGroup();
  const router = useRouter();
  const groupLabels: Record<AbTestGroup, ReactNode> = {
    default: abTest.groupA,
    short_title: abTest.groupB,
  };

  return (
    <div className="flex flex-col gap-4">
      <Panel title={abTest.title}>
        <p className="mb-3 text-sm text-neutral">{abTest.description}</p>
        <SegmentedControl
          label={abTest.title.value}
          value={group}
          onChange={setGroup}
          options={AB_TEST_GROUPS.map((abTestGroup) => ({
            value: abTestGroup,
            label: groupLabels[abTestGroup],
          }))}
        />
      </Panel>

      <SearchParamsBoundary>
        {(searchParams) => {
          // An untrusted URL parameter becomes a typed id, or `null`
          const selectedPostId = db.blogPost.normalizeId(
            searchParams.get('post')
          );

          return (
            <div className="grid gap-4 lg:grid-cols-2">
              <LatestPosts
                locale={locale}
                group={group}
                selectedPostId={selectedPostId}
                onSelect={(postId) =>
                  router.push(`${pathname}?post=${postId}`, { scroll: false })
                }
              />
              {selectedPostId ? (
                <PostDetailView
                  postId={selectedPostId}
                  locale={locale}
                  group={group}
                  onClose={() => router.push(pathname, { scroll: false })}
                />
              ) : (
                <Panel>
                  <p className="text-sm text-neutral">{selectPost}</p>
                </Panel>
              )}
            </div>
          );
        }}
      </SearchParamsBoundary>
    </div>
  );
};
