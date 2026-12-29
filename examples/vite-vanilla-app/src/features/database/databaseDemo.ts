import {
  blogPost,
  type DatabaseLocale,
  type Id,
  isDatabaseError,
  type RecordVariantValue,
} from '@intlayer/db';
import { useIntlayer, useLocale } from 'vanilla-intlayer';
import { useDate } from 'vanilla-intlayer/format';
import { compileMarkdown } from 'vanilla-intlayer/markdown';
import { defineAction, defineRegion, isBrowser } from '../../components/ui/dom';
import {
  cn,
  type HtmlValue,
  html,
  type SafeHtml,
  unsafeHtml,
} from '../../components/ui/html';
import { notice } from '../../components/ui/notice';
import { panel } from '../../components/ui/panel';
import {
  defineChoiceAction,
  segmentedControl,
} from '../../components/ui/segmentedControl';
import { getVisibleLocales } from '../../components/ui/visibleLocales';
import { getPageLocation } from '../../router';
import { readDatabase } from './databaseRead';
import {
  AB_TEST_GROUPS,
  type AbTestGroup,
  getPostDetail,
  getPostTitles,
  listLatestPosts,
  type PostSummary,
} from './reads';

const AB_TEST_STORAGE_KEY = 'intlayer-db-demo-ab-group';
/** Query parameter of the open post, so the URL can be shared. */
const POST_QUERY_PARAMETER = 'post';

const isAbTestGroup = (value: unknown): value is AbTestGroup =>
  AB_TEST_GROUPS.some((group) => group === value);

/**
 * Group of the visitor, kept in `localStorage` so it stays stable. In
 * production, take it from an experiment or a cookie.
 */
const getAbTestGroup = (): AbTestGroup => {
  const storedGroup = isBrowser
    ? localStorage.getItem(AB_TEST_STORAGE_KEY)
    : null;

  return isAbTestGroup(storedGroup) ? storedGroup : 'default';
};

/** The open post: an untrusted URL parameter becomes a typed id, or `null`. */
const getSelectedPostId = (): Id<'blogPost'> | null =>
  blogPost.normalizeId(
    new URLSearchParams(getPageLocation().search).get(POST_QUERY_PARAMETER)
  );

/** Locale of the reads: the current locale of the page. */
const getDatabaseLocale = (): DatabaseLocale => useLocale().locale;

/** Variant of a record as `_variant` returns it, for display. */
const formatVariant = (
  variant: RecordVariantValue | null | undefined,
  baseRecordLabel: string
): string => {
  if (variant === null || variant === undefined) return baseRecordLabel;

  return typeof variant === 'string' ? variant : JSON.stringify(variant);
};

const chip = (content: HtmlValue): SafeHtml =>
  html`<span
    class="rounded-md border border-border px-1.5 py-0.5 text-xs text-neutral"
    >${content}</span
  >`;

const subTitle = (content: HtmlValue): SafeHtml =>
  html`<div class="mt-4 mb-2 text-xs font-medium text-neutral">
    ${content}
  </div>`;

/** Shows the code of a `DatabaseError`, branching on `code`, never on `message`. */
const databaseErrorMessage = (error: unknown): SafeHtml => {
  const content = useIntlayer('database-demo');

  return notice(
    html`${
      isDatabaseError(error)
        ? html`<code dir="ltr" class="font-mono">${error.code}</code>
            ${error.message}`
        : String(error)
    }
    ${isDatabaseError(error, 'SERVER_ONLY') ? '' : html`<div class="mt-1 text-xs text-neutral">${content.errorHint}</div>`}`,
    'error'
  );
};

/** Opens a post: its id goes to the URL, so the page can be shared. */
const SELECT_POST_ACTION = defineAction('database:select', (button) => {
  const url = new URL(window.location.href);

  url.searchParams.set(POST_QUERY_PARAMETER, button.dataset.postId ?? '');
  window.history.pushState(null, '', url);
  renderReads();
});

const CLOSE_POST_ACTION = defineAction('database:close', () => {
  const url = new URL(window.location.href);

  url.searchParams.delete(POST_QUERY_PARAMETER);
  window.history.pushState(null, '', url);
  renderReads();
});

const postListItem = (post: PostSummary, isSelected: boolean): SafeHtml => {
  const content = useIntlayer('database-demo');
  const formatDate = useDate();

  return html`<li>
    <button
      type="button"
      data-click="${SELECT_POST_ACTION}"
      data-post-id="${post._id}"
      aria-pressed="${isSelected}"
      class="${cn(
        'w-full cursor-pointer rounded-lg px-3 py-2.5 text-start transition-colors',
        isSelected ? 'bg-card-hover' : 'hover:bg-card-hover/60'
      )}"
    >
      <span class="block text-sm font-medium">${post.title}</span>
      <span class="mt-0.5 block text-xs text-neutral">${post.excerpt}</span>
      <span
        class="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-neutral"
      >
        ${post.author ? content.byAuthor({ name: post.author.name }) : ''} ·
        ${formatDate(post.publishedAt, { dateStyle: 'medium', timeZone: 'UTC' })}
        · ${content.commentCount(post.comments.count)}
        ${post.tags.map((tag) => chip(tag.label))}
      </span>
    </button>
  </li>`;
};

/** Latest posts in the locale and group of the visitor. */
const latestPostsRegion = defineRegion('database-latest-posts', () => {
  const content = useIntlayer('database-demo');
  const locale = getDatabaseLocale();
  const group = getAbTestGroup();
  const selectedPostId = getSelectedPostId();
  // Every input of the read is in its key: a new locale or group reads again
  const latestPosts = readDatabase(
    `latest-posts:${locale}:${group}`,
    () => listLatestPosts(locale, group),
    () => latestPostsRegion.refresh()
  );

  return panel({
    title: content.latestPosts,
    content: (() => {
      switch (latestPosts.status) {
        case 'loading':
          return html`<p class="text-sm text-neutral">${content.loading}</p>`;
        case 'error':
          return databaseErrorMessage(latestPosts.error);
        case 'success':
          return latestPosts.data.items.length === 0
            ? html`<p class="text-sm text-neutral">${content.noPosts}</p>`
            : html`<ul class="space-y-1">
                ${latestPosts.data.items.map((post) =>
                  postListItem(post, post._id === selectedPostId)
                )}
              </ul>`;
      }
    })(),
  });
});

/** Title of a post in every locale: a value per locale without `locale`. */
const postTitles = (postId: Id<'blogPost'>): HtmlValue => {
  const { post: postContent } = useIntlayer('database-demo');
  const { locale } = useLocale();
  const titlesRead = readDatabase(
    `post-titles:${postId}`,
    () => getPostTitles(postId),
    () => postDetailRegion.refresh()
  );

  if (titlesRead.status !== 'success' || !titlesRead.data) return '';

  const titles = titlesRead.data.title;
  const { visibleLocales, hiddenCount } = getVisibleLocales(
    Object.keys(titles),
    locale
  );

  return html`${subTitle(postContent.titleInEveryLocale)}
    <ul class="space-y-1 text-sm">
      ${visibleLocales.map(
        (titleLocale) =>
          html`<li>
            <code dir="ltr" class="me-2 font-mono text-xs text-neutral"
              >${titleLocale}</code
            >${titles[titleLocale as keyof typeof titles]}
          </li>`
      )}
      ${hiddenCount > 0 ? html`<li class="font-mono text-xs text-neutral">+ ${hiddenCount}</li>` : ''}
    </ul>`;
};

/** The open post, or a hint to open one. */
const postDetailRegion = defineRegion('database-post-detail', () => {
  const {
    abTest,
    post: postContent,
    loading,
    selectPost,
  } = useIntlayer('database-demo');
  const postId = getSelectedPostId();

  if (!postId) {
    return panel({
      content: html`<p class="text-sm text-neutral">${selectPost}</p>`,
    });
  }

  const locale = getDatabaseLocale();
  const group = getAbTestGroup();
  const postDetail = readDatabase(
    `post:${postId}:${locale}:${group}`,
    () => getPostDetail(postId, locale, group),
    () => postDetailRegion.refresh()
  );

  const renderPost = (): HtmlValue => {
    switch (postDetail.status) {
      case 'loading':
        return html`<p class="text-sm text-neutral">${loading}</p>`;
      case 'error':
        return databaseErrorMessage(postDetail.error);
      case 'success': {
        const post = postDetail.data;

        if (!post) {
          return html`<p class="text-sm text-neutral">
            ${postContent.notFound}
          </p>`;
        }

        return html`<article>
          <h3 class="text-lg font-medium">${post.title}</h3>
          <div class="mt-1 text-xs text-neutral">
            ${abTest.servedVariant}:
            <code dir="ltr" class="font-mono"
              >${formatVariant(post._variant, abTest.baseRecord.value)}</code
            >
          </div>
          <div class="prose-content mt-3">
            ${unsafeHtml(compileMarkdown(post.content))}
          </div>
          ${post.author ? html`<p class="mt-3 text-sm text-neutral"><strong class="text-foreground">${post.author.name}</strong> ${post.author.bio}</p>` : ''}
          ${subTitle(postContent.latestComments)}
          <ul class="space-y-1 text-sm">
            ${post.comments.items.map(
              (comment) =>
                html`<li>
                  <strong>${comment.authorName}</strong>: ${comment.body}
                </li>`
            )}
          </ul>
          ${subTitle(postContent.translationStatus)}
          <div class="flex flex-wrap gap-1.5">
            ${Object.entries(post._translation).map(([field, status]) =>
              chip(`${field}: ${status}`)
            )}
          </div>
          ${postTitles(postId)}
        </article>`;
      }
    }
  };

  return panel({
    title: html`<span class="flex items-center justify-between gap-2">
      ${postContent.title}
      <button
        type="button"
        data-click="${CLOSE_POST_ACTION}"
        class="cursor-pointer rounded-lg border border-border px-2 py-0.5 text-xs hover:bg-card-hover"
      >
        ${postContent.close}
      </button>
    </span>`,
    content: renderPost(),
  });
});

/** Renders the reads again from the URL and the group of the visitor. */
const renderReads = (): void => {
  latestPostsRegion.refresh();
  postDetailRegion.refresh();
};

const abTestRegion = defineRegion('database-ab-test', () => {
  const { abTest } = useIntlayer('database-demo');
  const groupLabels: Record<AbTestGroup, HtmlValue> = {
    default: abTest.groupA,
    short_title: abTest.groupB,
  };

  return segmentedControl({
    label: abTest.title.value,
    value: getAbTestGroup(),
    action: GROUP_ACTION,
    options: AB_TEST_GROUPS.map((abTestGroup) => ({
      value: abTestGroup,
      label: groupLabels[abTestGroup],
    })),
  });
});

const GROUP_ACTION = defineChoiceAction(
  'database:group',
  AB_TEST_GROUPS,
  (group) => {
    localStorage.setItem(AB_TEST_STORAGE_KEY, group);
    renderReads();
  }
);

/**
 * Intlayer Database from a Vite SPA: reads of `publicRead` tables in the
 * current locale, `include` of related tables, an A/B test on record
 * variants and translation statuses. The reads run in the browser.
 *
 * Writes and functions run on the server: see `db/seed.ts` and the `*.db.ts`
 * files next to this one.
 */
export const renderDatabaseDemo = (): SafeHtml => {
  const { abTest } = useIntlayer('database-demo');

  return html`<div class="flex flex-col gap-4">
    ${panel({
      title: abTest.title,
      content: html`<p class="mb-3 text-sm text-neutral">
          ${abTest.description}
        </p>
        ${abTestRegion.render()}`,
    })}
    <div class="grid gap-4 lg:grid-cols-2">
      ${latestPostsRegion.render()} ${postDetailRegion.render()}
    </div>
  </div>`;
};

let isMounted = false;

/** Starts the reads, and follows the group (other tabs) and the URL. */
export const mountDatabaseDemo = (): void => {
  abTestRegion.refresh();
  renderReads();

  if (isMounted) return;
  isMounted = true;

  window.addEventListener('storage', (event) => {
    if (event.key !== AB_TEST_STORAGE_KEY) return;

    abTestRegion.refresh();
    renderReads();
  });
  window.addEventListener('popstate', renderReads);
};
