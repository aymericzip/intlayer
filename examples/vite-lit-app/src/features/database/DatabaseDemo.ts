import {
  blogPost,
  type DatabaseLocale,
  type Id,
  isDatabaseError,
  type RecordVariantValue,
} from '@intlayer/db';
import { html, nothing, type TemplateResult } from 'lit';
import { useIntlayer, useLocale } from 'lit-intlayer';
import { useDate } from 'lit-intlayer/format';
import { useMarkdownRenderer } from 'lit-intlayer/markdown';
import { customElement, state } from 'lit/decorators.js';
import { repeat } from 'lit/directives/repeat.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { cn } from '../../components/ui/cn';
import { notice } from '../../components/ui/Notice';
import { panel } from '../../components/ui/Panel';
import { segmentedControl } from '../../components/ui/SegmentedControl';
import { ShowcaseElement } from '../../components/ui/ShowcaseElement';
import { getVisibleLocales } from '../../components/ui/visibleLocales';
import { LocationController, navigate } from '../../routing';
import { DatabaseReadController } from './DatabaseReadController';
import {
  AB_TEST_GROUPS,
  type AbTestGroup,
  getPostDetail,
  getPostTitles,
  listLatestPosts,
  type PostSummary,
} from './reads';

const AB_TEST_STORAGE_KEY = 'intlayer-db-demo-ab-group';

const isAbTestGroup = (value: unknown): value is AbTestGroup =>
  AB_TEST_GROUPS.some((group) => group === value);

/** Variant of a record as `_variant` returns it, for display. */
const formatVariant = (
  variant: RecordVariantValue | null | undefined,
  baseRecordLabel: string
): string => {
  if (variant === null || variant === undefined) return baseRecordLabel;

  return typeof variant === 'string' ? variant : JSON.stringify(variant);
};

const chip = (content: unknown): TemplateResult =>
  html`<span
    class="rounded-md border border-border px-1.5 py-0.5 text-xs text-neutral"
    >${content}</span
  >`;

const subTitle = (content: unknown): TemplateResult =>
  html`<div class="mt-4 mb-2 text-xs font-medium text-neutral">
    ${content}
  </div>`;

/**
 * Intlayer Database from a Vite SPA: reads of `publicRead` tables in the
 * current locale, `include` of related tables, an A/B test on record
 * variants and translation statuses.
 *
 * Writes and functions run on the server: see `db/seed.ts` and the `*.db.ts`
 * files next to this one.
 */
@customElement('database-demo')
export class DatabaseDemo extends ShowcaseElement {
  private readonly content = useIntlayer('database-demo').observe(this);

  private readonly locale = useLocale(this);

  private readonly formatDate = useDate(this);

  private readonly location = new LocationController(this);

  private readonly latestPosts = new DatabaseReadController<
    Awaited<ReturnType<typeof listLatestPosts>>
  >(this);

  private readonly postDetail = new DatabaseReadController<
    Awaited<ReturnType<typeof getPostDetail>>
  >(this);

  private readonly postTitles = new DatabaseReadController<
    Awaited<ReturnType<typeof getPostTitles>>
  >(this);

  /**
   * Group of the visitor, kept in `localStorage` so it stays stable. In
   * production, take it from an experiment or a cookie.
   */
  @state() private group: AbTestGroup = 'default';

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasAttribute('defer-hydration')) return;

    this.readStoredGroup();
    // Another tab changed the group
    window.addEventListener('storage', this.readStoredGroup);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener('storage', this.readStoredGroup);
  }

  private readonly readStoredGroup = (): void => {
    const storedGroup = localStorage.getItem(AB_TEST_STORAGE_KEY);

    this.group = isAbTestGroup(storedGroup) ? storedGroup : 'default';
  };

  private readonly selectGroup = (group: AbTestGroup): void => {
    localStorage.setItem(AB_TEST_STORAGE_KEY, group);
    this.group = group;
  };

  /** An untrusted URL parameter becomes a typed id, or `null` when malformed. */
  private getSelectedPostId(): Id<'blogPost'> | null {
    const searchParams = new URLSearchParams(this.location.location.search);

    return blogPost.normalizeId(searchParams.get('post'));
  }

  /** Moves to the URL of the post, or of the list with `null`. */
  private selectPost(postId: Id<'blogPost'> | null): void {
    const { pathname, search, hash } = this.location.location;
    const searchParams = new URLSearchParams(search);

    if (postId) searchParams.set('post', postId);
    else searchParams.delete('post');

    const query = searchParams.toString();

    navigate(`${pathname}${query ? `?${query}` : ''}${hash}`);
  }

  protected override willUpdate(): void {
    const locale = this.locale.locale as DatabaseLocale;
    const { group } = this;
    const selectedPostId = this.getSelectedPostId();

    // Every input of a read is in its key: a new locale or group reads again
    this.latestPosts.run(`latest-posts:${locale}:${group}`, () =>
      listLatestPosts(locale, group)
    );

    if (!selectedPostId) return;

    this.postDetail.run(`post:${selectedPostId}:${locale}:${group}`, () =>
      getPostDetail(selectedPostId, locale, group)
    );
    this.postTitles.run(`post-titles:${selectedPostId}`, () =>
      getPostTitles(selectedPostId)
    );
  }

  /** Shows the code of a `DatabaseError`, branching on `code`, never on `message`. */
  private renderError(error: unknown): TemplateResult {
    return notice(
      'error',
      html`${
        isDatabaseError(error)
          ? html`<code dir="ltr" class="font-mono">${error.code}</code>
              ${error.message}`
          : String(error)
      }
      ${
        isDatabaseError(error, 'SERVER_ONLY')
          ? nothing
          : html`<div class="mt-1 text-xs text-neutral">
              ${this.content.errorHint}
            </div>`
      }`
    );
  }

  private renderPostListItem(
    post: PostSummary,
    isSelected: boolean
  ): TemplateResult {
    const { content } = this;

    return html`<li>
      <button
        type="button"
        @click=${() => this.selectPost(post._id)}
        class=${cn(
          'w-full cursor-pointer rounded-lg px-3 py-2.5 text-start transition-colors',
          isSelected ? 'bg-card-hover' : 'hover:bg-card-hover/60'
        )}
      >
        <span class="block text-sm font-medium">${post.title}</span>
        <span class="mt-0.5 block text-xs text-neutral">${post.excerpt}</span>
        <span
          class="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-neutral"
        >
          ${post.author ? content.byAuthor({ name: post.author.name }) : nothing}
          ·
          ${this.formatDate.value(post.publishedAt, {
            dateStyle: 'medium',
            timeZone: 'UTC',
          })}
          · ${content.commentCount(post.comments.count)}
          ${repeat(
            post.tags,
            (tag) => tag._id,
            (tag) => chip(tag.label)
          )}
        </span>
      </button>
    </li>`;
  }

  private renderLatestPosts(selectedPostId: Id<'blogPost'> | null) {
    const { content } = this;
    const latestPosts = this.latestPosts.state;

    return panel(
      { title: content.latestPosts },
      html`${
        latestPosts.status === 'loading'
          ? html`<p class="text-sm text-neutral">${content.loading}</p>`
          : nothing
      }
      ${
        latestPosts.status === 'error'
          ? this.renderError(latestPosts.error)
          : nothing
      }
      ${
        latestPosts.status === 'success'
          ? latestPosts.data.items.length === 0
            ? html`<p class="text-sm text-neutral">${content.noPosts}</p>`
            : html`<ul class="space-y-1">
                ${repeat(
                  latestPosts.data.items,
                  (post) => post._id,
                  (post) =>
                    this.renderPostListItem(post, post._id === selectedPostId)
                )}
              </ul>`
          : nothing
      }`
    );
  }

  private renderPostTitles(): TemplateResult | typeof nothing {
    const postTitles = this.postTitles.state;

    if (postTitles.status !== 'success' || !postTitles.data) return nothing;

    const titles = postTitles.data.title;
    const { visibleLocales, hiddenCount } = getVisibleLocales(
      Object.keys(titles),
      this.locale.locale as string
    );

    return html`${subTitle(this.content.post.titleInEveryLocale)}
      <ul class="space-y-1 text-sm">
        ${visibleLocales.map(
          (titleLocale) =>
            html`<li>
              <code dir="ltr" class="me-2 font-mono text-xs text-neutral"
                >${titleLocale}</code
              >${titles[titleLocale as keyof typeof titles]}
            </li>`
        )}
        ${
          hiddenCount > 0
            ? html`<li class="font-mono text-xs text-neutral">
                + ${hiddenCount}
              </li>`
            : nothing
        }
      </ul>`;
  }

  private renderPostDetail(): TemplateResult {
    const { abTest, post: postContent, loading } = this.content;
    const postDetail = this.postDetail.state;

    return panel(
      {
        title: html`<span class="flex items-center justify-between gap-2">
          ${postContent.title}
          <button
            type="button"
            @click=${() => this.selectPost(null)}
            class="cursor-pointer rounded-lg border border-border px-2 py-0.5 text-xs hover:bg-card-hover"
          >
            ${postContent.close}
          </button>
        </span>`,
      },
      html`${
        postDetail.status === 'loading'
          ? html`<p class="text-sm text-neutral">${loading}</p>`
          : nothing
      }
      ${
        postDetail.status === 'error'
          ? this.renderError(postDetail.error)
          : nothing
      }
      ${
        postDetail.status === 'success' && !postDetail.data
          ? html`<p class="text-sm text-neutral">${postContent.notFound}</p>`
          : nothing
      }
      ${
        postDetail.status === 'success' && postDetail.data
          ? html`<article>
              <h3 class="text-lg font-medium">${postDetail.data.title}</h3>
              <div class="mt-1 text-xs text-neutral">
                ${abTest.servedVariant}:
                <code dir="ltr" class="font-mono"
                  >${formatVariant(
                    postDetail.data._variant,
                    abTest.baseRecord.value
                  )}</code
                >
              </div>

              <div class="prose-content mt-3">
                ${unsafeHTML(useMarkdownRenderer()(postDetail.data.content))}
              </div>

              ${
                postDetail.data.author
                  ? html`<p class="mt-3 text-sm text-neutral">
                      <strong class="text-foreground"
                        >${postDetail.data.author.name}</strong
                      >
                      ${postDetail.data.author.bio}
                    </p>`
                  : nothing
              }
              ${subTitle(postContent.latestComments)}
              <ul class="space-y-1 text-sm">
                ${repeat(
                  postDetail.data.comments.items,
                  (comment) => comment._id,
                  (comment) =>
                    html`<li>
                      <strong>${comment.authorName}</strong>: ${comment.body}
                    </li>`
                )}
              </ul>

              ${subTitle(postContent.translationStatus)}
              <div class="flex flex-wrap gap-1.5">
                ${Object.entries(postDetail.data._translation).map(
                  ([field, status]) =>
                    chip(html`<span dir="ltr">${field}: ${status}</span>`)
                )}
              </div>

              ${this.renderPostTitles()}
            </article>`
          : nothing
      }`
    );
  }

  protected override render(): TemplateResult {
    const { abTest, selectPost } = this.content;
    const selectedPostId = this.getSelectedPostId();
    const groupLabels: Record<AbTestGroup, unknown> = {
      default: abTest.groupA,
      short_title: abTest.groupB,
    };

    return html`<div class="flex flex-col gap-4">
      ${panel(
        { title: abTest.title },
        html`<p class="mb-3 text-sm text-neutral">${abTest.description}</p>
          ${segmentedControl<AbTestGroup>({
            label: abTest.title.value,
            value: this.group,
            onChange: this.selectGroup,
            options: AB_TEST_GROUPS.map((abTestGroup) => ({
              value: abTestGroup,
              label: groupLabels[abTestGroup],
            })),
          })}`
      )}

      <div class="grid gap-4 lg:grid-cols-2">
        ${this.renderLatestPosts(selectedPostId)}
        ${
          selectedPostId
            ? this.renderPostDetail()
            : panel({}, html`<p class="text-sm text-neutral">${selectPost}</p>`)
        }
      </div>
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'database-demo': DatabaseDemo;
  }
}
