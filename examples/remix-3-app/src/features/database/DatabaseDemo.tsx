import {
  blogPost,
  type DatabaseLocale,
  type Id,
  isDatabaseError,
  type RecordVariantValue,
} from '@intlayer/db';
import { getLocalizedUrl } from 'intlayer';
import { useIntlayer, useLocale } from 'remix-intlayer';
import { useDate } from 'remix-intlayer/format';
import { compileMarkdown } from 'remix-intlayer/markdown';
import {
  Frame,
  type Handle,
  type RemixNode,
  unsafeHTML,
} from 'remix/component';
import { Notice } from '../../components/ui/Notice';
import { Panel } from '../../components/ui/Panel';
import { cn } from '../../components/ui/public/cn';
import { getVisibleLocales } from '../../components/ui/visibleLocales';
import { routes } from '../../routes';
import { getDemoFrameUrl } from '../../utils/demoFrameUrl';
import {
  AB_TEST_GROUPS,
  type AbTestGroup,
  getPostDetail,
  getPostTitles,
  listLatestPosts,
  type PostDetail,
  type PostSummary,
} from './reads';

/** Name of the frame: the links of the demo navigate it, not the page. */
const FRAME_NAME = 'database';

/** A read that either returned its data or threw. */
type ReadResult<Data> =
  | { status: 'success'; data: Data }
  | { status: 'error'; error: unknown };

const read = async <Data,>(
  load: () => Promise<Data>
): Promise<ReadResult<Data>> => {
  try {
    return { status: 'success', data: await load() };
  } catch (error) {
    return { status: 'error', error };
  }
};

type PostTitles = Awaited<ReturnType<typeof getPostTitles>>;

/** Everything the frame shows, read on the server before it renders. */
export type DatabaseReads = {
  group: AbTestGroup;
  selectedPostId: Id<'blogPost'> | null;
  latestPosts: ReadResult<{ items: PostSummary[] }>;
  postDetail?: ReadResult<PostDetail | null>;
  postTitles?: ReadResult<PostTitles | null>;
};

const isAbTestGroup = (value: unknown): value is AbTestGroup =>
  AB_TEST_GROUPS.some((group) => group === value);

/**
 * Runs the reads of the frame: the group and the post come from the URL of
 * the frame, the locale from the request.
 */
export const readDatabase = async (
  searchParams: URLSearchParams,
  locale: DatabaseLocale
): Promise<DatabaseReads> => {
  const groupParameter = searchParams.get('group');
  const group = isAbTestGroup(groupParameter) ? groupParameter : 'default';
  // An untrusted URL parameter becomes a typed id, or `null` when malformed
  const selectedPostId = blogPost.normalizeId(searchParams.get('post'));
  const [latestPosts, postDetail, postTitles] = await Promise.all([
    read(() => listLatestPosts(locale, group)),
    selectedPostId
      ? read(() => getPostDetail(selectedPostId, locale, group))
      : undefined,
    selectedPostId ? read(() => getPostTitles(selectedPostId)) : undefined,
  ]);

  return { group, selectedPostId, latestPosts, postDetail, postTitles };
};

/** URL of the frame for a group and a post. */
const useFrameUrl = (
  group: AbTestGroup,
  postId?: Id<'blogPost'> | null
): string => {
  const searchParams = new URLSearchParams({ group });

  if (postId) searchParams.set('post', postId);

  return `${getLocalizedUrl(routes.demos.database.href(), useLocale().locale)}?${searchParams}`;
};

/** Variant of a record as `_variant` returns it, for display. */
const formatVariant = (
  variant: RecordVariantValue | null | undefined,
  baseRecordLabel: string
): string => {
  if (variant === null || variant === undefined) return baseRecordLabel;

  return typeof variant === 'string' ? variant : JSON.stringify(variant);
};

const Chip = (handle: Handle<{ children?: RemixNode }>) => () => (
  <span class="rounded-md border border-border px-1.5 py-0.5 text-xs text-neutral">
    {handle.props.children}
  </span>
);

const SubTitle = (handle: Handle<{ children?: RemixNode }>) => () => (
  <div class="mt-4 mb-2 text-xs font-medium text-neutral">
    {handle.props.children}
  </div>
);

/** Shows the code of a `DatabaseError`, branching on `code`, never on `message`. */
const DatabaseErrorMessage = (handle: Handle<{ error: unknown }>) => () => {
  const content = useIntlayer('database-demo');
  const { error } = handle.props;

  return (
    <Notice tone="error">
      {isDatabaseError(error) ? (
        <>
          <code dir="ltr" class="font-mono">
            {error.code}
          </code>{' '}
          {error.message}
        </>
      ) : (
        String(error)
      )}
      {!isDatabaseError(error, 'SERVER_ONLY') && (
        <div class="mt-1 text-xs text-neutral">{content.errorHint}</div>
      )}
    </Notice>
  );
};

/** A link that loads another URL into the frame of the demo. */
const FrameLink =
  (handle: Handle<{ href: string; class?: string; children?: RemixNode }>) =>
  () => (
    <a
      href={handle.props.href}
      data-rmx-target={FRAME_NAME}
      class={handle.props.class}
    >
      {handle.props.children}
    </a>
  );

const PostListItem =
  (
    handle: Handle<{
      post: PostSummary;
      group: AbTestGroup;
      isSelected: boolean;
    }>
  ) =>
  () => {
    const content = useIntlayer('database-demo');
    const formatDate = useDate();
    const { post, group, isSelected } = handle.props;

    return (
      <li>
        <FrameLink
          href={useFrameUrl(group, post._id)}
          class={cn(
            'block w-full rounded-lg px-3 py-2.5 text-start transition-colors',
            isSelected ? 'bg-card-hover' : 'hover:bg-card-hover/60'
          )}
        >
          <span class="block text-sm font-medium">{post.title}</span>
          <span class="mt-0.5 block text-xs text-neutral">{post.excerpt}</span>
          <span class="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-neutral">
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
        </FrameLink>
      </li>
    );
  };

const PostTitlesList =
  (handle: Handle<{ titles: PostTitles | null }>) => () => {
    const { post: postContent } = useIntlayer('database-demo');
    const { locale } = useLocale();

    if (!handle.props.titles) return null;

    const titles = handle.props.titles.title;
    const { visibleLocales, hiddenCount } = getVisibleLocales(
      Object.keys(titles),
      locale
    );

    return (
      <>
        <SubTitle>{postContent.titleInEveryLocale}</SubTitle>
        <ul class="space-y-1 text-sm">
          {visibleLocales.map((titleLocale) => (
            <li key={titleLocale}>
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

const PostDetailView =
  (
    handle: Handle<{
      group: AbTestGroup;
      postDetail: ReadResult<PostDetail | null>;
      postTitles?: ReadResult<PostTitles | null>;
    }>
  ) =>
  () => {
    const { abTest, post: postContent } = useIntlayer('database-demo');
    const { group, postDetail, postTitles } = handle.props;

    return (
      <Panel
        title={
          <span class="flex items-center justify-between gap-2">
            {postContent.title}
            <FrameLink
              href={useFrameUrl(group)}
              class="rounded-lg border border-border px-2 py-0.5 text-xs hover:bg-card-hover"
            >
              {postContent.close}
            </FrameLink>
          </span>
        }
      >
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
                {formatVariant(postDetail.data._variant, abTest.baseRecord)}
              </code>
            </div>

            <div
              class="prose-content mt-3"
              innerHTML={unsafeHTML(compileMarkdown(postDetail.data.content))}
            />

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
                <li key={comment._id}>
                  <strong>{comment.authorName}</strong>: {comment.body}
                </li>
              ))}
            </ul>

            <SubTitle>{postContent.translationStatus}</SubTitle>
            <div class="flex flex-wrap gap-1.5">
              {Object.entries(postDetail.data._translation).map(
                ([field, status]) => (
                  <Chip key={field}>
                    {field}: {status}
                  </Chip>
                )
              )}
            </div>

            {postTitles?.status === 'success' && (
              <PostTitlesList titles={postTitles.data} />
            )}
          </article>
        )}
      </Panel>
    );
  };

/**
 * Output of the `/demos/database` route: the A/B group, the latest posts and
 * the selected post. Its links target the frame, so a click reads again on
 * the server and only the frame changes.
 */
export const DatabaseResults =
  (handle: Handle<{ reads: DatabaseReads }>) => () => {
    const content = useIntlayer('database-demo');
    const { abTest } = content;
    const { group, selectedPostId, latestPosts, postDetail, postTitles } =
      handle.props.reads;
    const groupLabels: Record<AbTestGroup, string> = {
      default: abTest.groupA,
      short_title: abTest.groupB,
    };

    return (
      <div class="flex flex-col gap-4">
        <Panel title={abTest.title}>
          <p class="mb-3 text-sm text-neutral">{abTest.description}</p>
          <nav
            aria-label={abTest.title}
            class="inline-flex flex-wrap gap-1 rounded-lg border border-border bg-background p-1"
          >
            {AB_TEST_GROUPS.map((abTestGroup) => (
              <FrameLink
                key={abTestGroup}
                href={useFrameUrl(abTestGroup, selectedPostId)}
                class={cn(
                  'flex h-7 items-center rounded-md px-3 text-xs font-medium transition-colors',
                  abTestGroup === group
                    ? 'bg-foreground/10 text-foreground'
                    : 'text-neutral hover:text-foreground'
                )}
              >
                {groupLabels[abTestGroup]}
              </FrameLink>
            ))}
          </nav>
        </Panel>

        <div class="grid gap-4 lg:grid-cols-2">
          <Panel title={content.latestPosts}>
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
                      key={post._id}
                      post={post}
                      group={group}
                      isSelected={post._id === selectedPostId}
                    />
                  ))}
                </ul>
              ))}
          </Panel>
          {postDetail ? (
            <PostDetailView
              group={group}
              postDetail={postDetail}
              postTitles={postTitles}
            />
          ) : (
            <Panel>
              <p class="text-sm text-neutral">{content.selectPost}</p>
            </Panel>
          )}
        </div>
      </div>
    );
  };

/**
 * Intlayer Database from Remix: every read runs on the server, in the locale
 * of the request, inside the route of a `<Frame>`. Writes and functions run
 * on the server too: see `db/seed.ts` and the `*.db.ts` files next to this one.
 */
export const DatabaseDemo = (_handle: Handle) => () => {
  const { loading } = useIntlayer('database-demo');

  return (
    <Frame
      name={FRAME_NAME}
      src={getDemoFrameUrl(routes.demos.database.href())}
      fallback={<p class="text-sm text-neutral">{loading}</p>}
    />
  );
};
