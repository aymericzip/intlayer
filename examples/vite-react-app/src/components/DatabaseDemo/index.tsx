import {
  type DatabaseError,
  type DatabaseLocale,
  type Id,
  isDatabaseError,
  type RecordVariantValue,
} from '@intlayer/db';
import { type CSSProperties, type FC, Suspense, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { useDate } from 'react-intlayer/format';
import { MarkdownRenderer } from 'react-intlayer/markdown';
import { useSearchParams } from 'react-router-dom';
import { db } from '../../db';
import {
  AB_TEST_GROUPS,
  type AbTestGroup,
  getPostDetail,
  getPostTitles,
  listLatestPosts,
  type PostSummary,
} from './reads';
import { useDatabaseRead } from './useDatabaseRead';

/**
 * Intlayer Database from a Vite SPA: reads of `publicRead` tables in the
 * current locale, `include` of related tables, an A/B test on record
 * variants, translation statuses, and writes refused in the browser.
 *
 * Writes and functions run on the server: see `db/seed.ts` and `db/blog/*`.
 */

const card: CSSProperties = {
  padding: '20px',
  border: '2px solid #646cff',
  borderRadius: '12px',
  marginTop: '30px',
  background: 'rgba(100, 108, 255, 0.05)',
  textAlign: 'left',
};

const heading: CSSProperties = { color: '#646cff', marginTop: 0 };

const subHeading: CSSProperties = {
  color: '#888',
  fontSize: '0.78em',
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  margin: '20px 0 6px',
};

const muted: CSSProperties = { color: '#aaa', fontSize: '0.88em' };

const chip: CSSProperties = {
  display: 'inline-block',
  marginInlineEnd: 6,
  padding: '1px 8px',
  borderRadius: 999,
  background: 'rgba(100, 108, 255, 0.15)',
  fontSize: '0.8em',
};

const errorBox: CSSProperties = {
  padding: '10px 14px',
  borderRadius: 8,
  border: '1px solid rgba(255, 99, 99, 0.5)',
  background: 'rgba(255, 99, 99, 0.08)',
  fontSize: '0.88em',
};

const AB_TEST_STORAGE_KEY = 'intlayer-db-demo-ab-group';

const isAbTestGroup = (value: unknown): value is AbTestGroup =>
  AB_TEST_GROUPS.some((group) => group === value);

/**
 * Group of the visitor, kept in `localStorage` so it stays stable. Intlayer
 * neither assigns groups nor measures conversions: in production, take the
 * group from your experimentation tool or a cookie.
 */
const useAbTestGroup = (): [AbTestGroup, (group: AbTestGroup) => void] => {
  const [group, setGroup] = useState<AbTestGroup>(() => {
    const storedGroup = localStorage.getItem(AB_TEST_STORAGE_KEY);

    return isAbTestGroup(storedGroup) ? storedGroup : 'default';
  });

  const selectGroup = (nextGroup: AbTestGroup) => {
    localStorage.setItem(AB_TEST_STORAGE_KEY, nextGroup);
    setGroup(nextGroup);
  };

  return [group, selectGroup];
};

/** Variant of a record as `_variant` returns it, for display. */
const formatVariant = (
  variant: RecordVariantValue | null | undefined,
  baseRecordLabel: string
): string => {
  if (variant === null || variant === undefined) return baseRecordLabel;

  return typeof variant === 'string' ? variant : JSON.stringify(variant);
};

/** Shows the code of a `DatabaseError`, branching on `code`, never on `message`. */
const DatabaseErrorMessage: FC<{ error: unknown }> = ({ error }) => {
  const content = useIntlayer('database-demo');

  return (
    <div style={errorBox}>
      {isDatabaseError(error) ? (
        <>
          <code>{error.code}</code> — {error.message}
        </>
      ) : (
        String(error)
      )}
      {!isDatabaseError(error, 'SERVER_ONLY') && (
        <div style={{ ...muted, marginTop: 6 }}>{content.errorHint}</div>
      )}
    </div>
  );
};

const AbTestSwitch: FC<{
  group: AbTestGroup;
  onGroupChange: (group: AbTestGroup) => void;
}> = ({ group, onGroupChange }) => {
  const { abTest } = useIntlayer('database-demo');
  const groupLabels: Record<AbTestGroup, string> = {
    default: abTest.groupA.value,
    short_title: abTest.groupB.value,
  };

  return (
    <section>
      <div style={subHeading}>{abTest.title}</div>
      <p style={muted}>{abTest.description}</p>
      <div style={{ display: 'flex', gap: 8 }}>
        {AB_TEST_GROUPS.map((abTestGroup) => (
          <button
            key={abTestGroup}
            type="button"
            aria-pressed={abTestGroup === group}
            onClick={() => onGroupChange(abTestGroup)}
            style={{
              borderColor: abTestGroup === group ? '#646cff' : 'transparent',
            }}
          >
            {groupLabels[abTestGroup]}
          </button>
        ))}
      </div>
    </section>
  );
};

const PostCard: FC<{
  post: PostSummary;
  isSelected: boolean;
  onSelect: (postId: Id<'blogPost'>) => void;
}> = ({ post, isSelected, onSelect }) => {
  const content = useIntlayer('database-demo');
  const date = useDate();

  return (
    <li style={{ marginBottom: 14 }}>
      <button
        type="button"
        onClick={() => onSelect(post._id)}
        style={{
          padding: 0,
          background: 'none',
          border: 'none',
          color: isSelected ? '#646cff' : 'inherit',
          fontWeight: 600,
          textAlign: 'start',
        }}
      >
        {post.title}
      </button>
      <div style={muted}>{post.excerpt}</div>
      <div style={{ ...muted, marginTop: 4 }}>
        {post.author && content.byAuthor({ name: post.author.name })} ·{' '}
        {date(post.publishedAt, 'short')} ·{' '}
        {content.commentCount(post.comments.count)}
      </div>
      <div style={{ marginTop: 4 }}>
        {post.tags.map((tag) => (
          <span key={tag._id} style={chip}>
            {tag.label}
          </span>
        ))}
      </div>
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
  // Every input of the read is in its key: a new locale or group reads again.
  const latestPosts = useDatabaseRead(`latest-posts:${locale}:${group}`, () =>
    listLatestPosts(locale, group)
  );

  return (
    <section>
      <div style={subHeading}>{content.latestPosts}</div>
      {latestPosts.status === 'loading' && <p>{content.loading}</p>}
      {latestPosts.status === 'error' && (
        <DatabaseErrorMessage error={latestPosts.error} />
      )}
      {latestPosts.status === 'success' &&
        (latestPosts.data.items.length === 0 ? (
          <p style={muted}>{content.noPosts}</p>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {latestPosts.data.items.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                isSelected={post._id === selectedPostId}
                onSelect={onSelect}
              />
            ))}
          </ul>
        ))}
    </section>
  );
};

const PostTitles: FC<{ postId: Id<'blogPost'> }> = ({ postId }) => {
  const { post: postContent } = useIntlayer('database-demo');
  const postTitles = useDatabaseRead(`post-titles:${postId}`, () =>
    getPostTitles(postId)
  );

  if (postTitles.status !== 'success' || !postTitles.data) return null;

  return (
    <>
      <div style={subHeading}>{postContent.titleInEveryLocale}</div>
      <ul style={muted}>
        {Object.entries(postTitles.data.title).map(([titleLocale, title]) => (
          <li key={titleLocale}>
            <code>{titleLocale}</code> {title}
          </li>
        ))}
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
    <section>
      <div style={subHeading}>
        {postContent.title}{' '}
        <button
          type="button"
          onClick={onClose}
          style={{ marginInlineStart: 8 }}
        >
          {postContent.close}
        </button>
      </div>
      {postDetail.status === 'loading' && <p>{loading}</p>}
      {postDetail.status === 'error' && (
        <DatabaseErrorMessage error={postDetail.error} />
      )}
      {postDetail.status === 'success' && !postDetail.data && (
        <p style={muted}>{postContent.notFound}</p>
      )}
      {postDetail.status === 'success' && postDetail.data && (
        <article>
          <h3 style={{ marginBottom: 4 }}>{postDetail.data.title}</h3>
          <div style={muted}>
            {abTest.servedVariant}:{' '}
            <code>
              {formatVariant(postDetail.data._variant, abTest.baseRecord.value)}
            </code>
          </div>

          <MarkdownRenderer>{postDetail.data.content}</MarkdownRenderer>

          {postDetail.data.author && (
            <p style={muted}>
              <strong>{postDetail.data.author.name}</strong> —{' '}
              {postDetail.data.author.bio}
            </p>
          )}

          <div style={subHeading}>{postContent.latestComments}</div>
          <ul>
            {postDetail.data.comments.items.map((comment) => (
              <li key={comment._id}>
                <strong>{comment.authorName}</strong>: {comment.body}
              </li>
            ))}
          </ul>

          <div style={subHeading}>{postContent.translationStatus}</div>
          <div>
            {Object.entries(postDetail.data._translation).map(
              ([field, status]) => (
                <span key={field} style={chip}>
                  {field}: {status}
                </span>
              )
            )}
          </div>

          <PostTitles postId={postId} />
        </article>
      )}
    </section>
  );
};

const ServerOnlyWrite: FC<{ locale: DatabaseLocale }> = ({ locale }) => {
  const { serverOnly } = useIntlayer('database-demo');
  const [writeError, setWriteError] = useState<DatabaseError | null>(null);

  const tryInsertFromBrowser = async () => {
    try {
      await db.tag.insert({ label: 'From the browser' }, { locale });
    } catch (error) {
      if (isDatabaseError(error)) setWriteError(error);
    }
  };

  return (
    <section>
      <div style={subHeading}>{serverOnly.title}</div>
      <p style={muted}>{serverOnly.description}</p>
      <button type="button" onClick={tryInsertFromBrowser}>
        {serverOnly.tryInsert}
      </button>
      {writeError && (
        <div style={{ marginTop: 10 }}>
          <DatabaseErrorMessage error={writeError} />
        </div>
      )}
    </section>
  );
};

const DatabaseDemoContent: FC = () => {
  const content = useIntlayer('database-demo');
  const { locale } = useLocale();
  const [group, setGroup] = useAbTestGroup();
  const [searchParams, setSearchParams] = useSearchParams();
  // An untrusted URL parameter becomes a typed id, or `null` when malformed.
  const selectedPostId = db.blogPost.normalizeId(searchParams.get('post'));

  return (
    <>
      <h2 style={heading}>{content.title}</h2>
      <p style={muted}>{content.description}</p>

      <AbTestSwitch group={group} onGroupChange={setGroup} />

      <LatestPosts
        locale={locale}
        group={group}
        selectedPostId={selectedPostId}
        onSelect={(postId) => setSearchParams({ post: postId })}
      />

      {selectedPostId && (
        <PostDetailView
          postId={selectedPostId}
          locale={locale}
          group={group}
          onClose={() => setSearchParams({})}
        />
      )}

      <ServerOnlyWrite locale={locale} />
    </>
  );
};

export const DatabaseDemo: FC = () => (
  <div style={card}>
    <Suspense fallback={<p>Loading database demo…</p>}>
      <DatabaseDemoContent />
    </Suspense>
  </div>
);
