import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  PLATFORM_ID,
  resource,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import {
  blogPost,
  type DatabaseLocale,
  type Id,
  isDatabaseError,
  type RecordVariantValue,
} from '@intlayer/db';
import {
  IntlayerNodeComponent,
  useIntlayer,
  useLocale,
} from 'angular-intlayer';
import { useDate } from 'angular-intlayer/format';
import { compileMarkdown } from 'angular-intlayer/markdown';
import { injectBrowserValue } from '../../components/ui/browserValue';
import { Notice } from '../../components/ui/notice';
import { Panel } from '../../components/ui/panel';
import { SegmentedControl } from '../../components/ui/segmentedControl';
import { getVisibleLocales } from '../../components/ui/visibleLocales';
import {
  AB_TEST_GROUPS,
  type AbTestGroup,
  getPostDetail,
  getPostTitles,
  listLatestPosts,
} from './reads';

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

const selectAbTestGroup = (nextGroup: AbTestGroup) => {
  localStorage.setItem(AB_TEST_STORAGE_KEY, nextGroup);
  window.dispatchEvent(new Event(AB_TEST_CHANGE_EVENT));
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
@Component({
  selector: 'app-database-error',
  imports: [IntlayerNodeComponent, Notice],
  template: `
    <app-notice tone="error">
      @if (databaseError(); as databaseError) {
        <code dir="ltr" class="font-mono">{{ databaseError.code }}</code>
        {{ databaseError.message }}
      } @else {
        {{ errorText() }}
      }
      @if (!isServerOnly()) {
        <div class="mt-1 text-xs text-neutral">
          <intlayer-node [node]="content().errorHint" />
        </div>
      }
    </app-notice>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DatabaseErrorMessage {
  readonly error = input.required<unknown>();

  protected readonly content = useIntlayer('database-demo');
  protected readonly databaseError = computed(() => {
    const error = this.error();

    return isDatabaseError(error) ? error : undefined;
  });
  protected readonly errorText = computed(() => String(this.error()));
  protected readonly isServerOnly = computed(() =>
    isDatabaseError(this.error(), 'SERVER_ONLY')
  );
}

/** The latest posts of the locale and the A/B test group. */
@Component({
  selector: 'app-latest-posts',
  imports: [DatabaseErrorMessage, IntlayerNodeComponent, Panel],
  template: `
    <app-panel [heading]="content().latestPosts">
      @if (latestPosts.error(); as error) {
        <app-database-error [error]="error" />
      } @else if (latestPosts.hasValue()) {
        @if (latestPosts.value().items.length === 0) {
          <p class="text-sm text-neutral">
            <intlayer-node [node]="content().noPosts" />
          </p>
        } @else {
          <ul class="space-y-1">
            @for (post of latestPosts.value().items; track post._id) {
              <li>
                <button
                  type="button"
                  (click)="selectPost.emit(post._id)"
                  class="w-full cursor-pointer rounded-lg px-3 py-2.5 text-start transition-colors"
                  [class]="
                    post._id === selectedPostId()
                      ? 'bg-card-hover'
                      : 'hover:bg-card-hover/60'
                  "
                >
                  <span class="block text-sm font-medium">{{
                    post.title
                  }}</span>
                  <span class="mt-0.5 block text-xs text-neutral">
                    {{ post.excerpt }}
                  </span>
                  <span
                    class="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-neutral"
                  >
                    @if (post.author) {
                      <intlayer-node
                        [node]="content().byAuthor({ name: post.author.name })"
                      />
                      ·
                    }
                    {{
                      formatDate()(post.publishedAt, {
                        dateStyle: 'medium',
                        timeZone: 'UTC',
                      })
                    }}
                    ·
                    <intlayer-node
                      [node]="content().commentCount(post.comments.count)"
                    />
                    @for (tag of post.tags; track tag._id) {
                      <span
                        class="rounded-md border border-border px-1.5 py-0.5 text-xs text-neutral"
                      >
                        {{ tag.label }}
                      </span>
                    }
                  </span>
                </button>
              </li>
            }
          </ul>
        }
      } @else {
        <p class="text-sm text-neutral">
          <intlayer-node [node]="content().loading" />
        </p>
      }
    </app-panel>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LatestPosts {
  readonly locale = input.required<DatabaseLocale>();
  readonly group = input.required<AbTestGroup>();
  readonly selectedPostId = input<Id<'blogPost'> | null>(null);
  readonly selectPost = output<Id<'blogPost'>>();

  protected readonly content = useIntlayer('database-demo');
  protected readonly formatDate = useDate();
  // The database is read in the browser only (no params on the server), so
  // the pre-rendered HTML and the hydration both show "loading"
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  // A new locale or group reads again
  protected readonly latestPosts = resource({
    params: () =>
      this.isBrowser
        ? { locale: this.locale(), group: this.group() }
        : undefined,
    loader: ({ params: { locale, group } }) => listLatestPosts(locale, group),
  });
}

/** A post: its content, author, comments, translation status and titles. */
@Component({
  selector: 'app-post-detail',
  imports: [DatabaseErrorMessage, IntlayerNodeComponent, Panel],
  template: `
    <app-panel>
      <div
        class="mb-3 flex items-center justify-between gap-2 text-xs font-medium text-neutral"
      >
        <intlayer-node [node]="content().post.title" />
        <button
          type="button"
          (click)="closePost.emit()"
          class="cursor-pointer rounded-lg border border-border px-2 py-0.5 text-xs hover:bg-card-hover"
        >
          <intlayer-node [node]="content().post.close" />
        </button>
      </div>

      @if (postDetail.error(); as error) {
        <app-database-error [error]="error" />
      } @else if (postDetail.hasValue()) {
        @if (postDetail.value(); as post) {
          <article>
            <h3 class="text-lg font-medium">{{ post.title }}</h3>
            <div class="mt-1 text-xs text-neutral">
              <intlayer-node [node]="content().abTest.servedVariant" />:
              <code dir="ltr" class="font-mono">{{ servedVariant() }}</code>
            </div>

            <!-- Read from the database: Angular sanitizes the HTML -->
            <div
              class="prose-content mt-3"
              [innerHTML]="renderedContent()"
            ></div>

            @if (post.author) {
              <p class="mt-3 text-sm text-neutral">
                <strong class="text-foreground">{{ post.author.name }}</strong>
                {{ post.author.bio }}
              </p>
            }

            <div class="mt-4 mb-2 text-xs font-medium text-neutral">
              <intlayer-node [node]="content().post.latestComments" />
            </div>
            <ul class="space-y-1 text-sm">
              @for (comment of post.comments.items; track comment._id) {
                <li>
                  <strong>{{ comment.authorName }}</strong
                  >: {{ comment.body }}
                </li>
              }
            </ul>

            <div class="mt-4 mb-2 text-xs font-medium text-neutral">
              <intlayer-node [node]="content().post.translationStatus" />
            </div>
            <div class="flex flex-wrap gap-1.5">
              @for (status of translationStatuses(); track status.field) {
                <span
                  class="rounded-md border border-border px-1.5 py-0.5 text-xs text-neutral"
                >
                  {{ status.field }}: {{ status.status }}
                </span>
              }
            </div>

            @if (titles().visibleTitles.length > 0) {
              <div class="mt-4 mb-2 text-xs font-medium text-neutral">
                <intlayer-node [node]="content().post.titleInEveryLocale" />
              </div>
              <ul class="space-y-1 text-sm">
                @for (title of titles().visibleTitles; track title.locale) {
                  <li>
                    <code dir="ltr" class="me-2 font-mono text-xs text-neutral">
                      {{ title.locale }}
                    </code>
                    {{ title.text }}
                  </li>
                }
                @if (titles().hiddenCount > 0) {
                  <li class="font-mono text-xs text-neutral">
                    + {{ titles().hiddenCount }}
                  </li>
                }
              </ul>
            }
          </article>
        } @else {
          <p class="text-sm text-neutral">
            <intlayer-node [node]="content().post.notFound" />
          </p>
        }
      } @else {
        <p class="text-sm text-neutral">
          <intlayer-node [node]="content().loading" />
        </p>
      }
    </app-panel>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostDetailView {
  readonly postId = input.required<Id<'blogPost'>>();
  readonly locale = input.required<DatabaseLocale>();
  readonly group = input.required<AbTestGroup>();
  readonly closePost = output();

  protected readonly content = useIntlayer('database-demo');
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  protected readonly postDetail = resource({
    params: () =>
      this.isBrowser
        ? { postId: this.postId(), locale: this.locale(), group: this.group() }
        : undefined,
    loader: ({ params: { postId, locale, group } }) =>
      getPostDetail(postId, locale, group),
  });

  // Every locale of the title, without `locale` in the read
  private readonly postTitles = resource({
    params: () => (this.isBrowser ? { postId: this.postId() } : undefined),
    loader: ({ params: { postId } }) => getPostTitles(postId),
  });

  private readonly post = computed(() =>
    this.postDetail.hasValue() ? this.postDetail.value() : undefined
  );

  protected readonly servedVariant = computed(() =>
    formatVariant(this.post()?._variant, this.content().abTest.baseRecord.value)
  );
  protected readonly renderedContent = computed(() =>
    compileMarkdown(this.post()?.content ?? '')
  );
  protected readonly translationStatuses = computed(() =>
    Object.entries(this.post()?._translation ?? {}).map(([field, status]) => ({
      field,
      status,
    }))
  );

  protected readonly titles = computed(() => {
    const titles =
      this.postTitles.hasValue() && this.postTitles.value()
        ? this.postTitles.value()?.title
        : undefined;

    if (!titles) return { visibleTitles: [], hiddenCount: 0 };

    const { visibleLocales, hiddenCount } = getVisibleLocales(
      Object.keys(titles),
      this.locale()
    );

    return {
      visibleTitles: visibleLocales.map((titleLocale) => ({
        locale: titleLocale,
        text: titles[titleLocale as keyof typeof titles],
      })),
      hiddenCount,
    };
  });
}

/**
 * Intlayer Database from an Angular app: reads of `publicRead` tables in the
 * current locale, `include` of related tables, an A/B test on record
 * variants and translation statuses.
 *
 * Writes and functions run on the server: see `db/seed.ts` and the `*.db.ts`
 * files next to this one.
 */
@Component({
  selector: 'app-database-demo',
  imports: [
    IntlayerNodeComponent,
    LatestPosts,
    Panel,
    PostDetailView,
    SegmentedControl,
  ],
  template: `
    <app-panel [heading]="content().abTest.title">
      <p class="mb-3 text-sm text-neutral">
        <intlayer-node [node]="content().abTest.description" />
      </p>
      <app-segmented-control
        [label]="content().abTest.title.value"
        [value]="group()"
        (valueChange)="selectAbTestGroup($event)"
        [options]="groupOptions()"
      />
    </app-panel>

    <div class="grid gap-4 lg:grid-cols-2">
      <app-latest-posts
        [locale]="locale()"
        [group]="group()"
        [selectedPostId]="selectedPostId()"
        (selectPost)="openPost($event)"
      />
      @if (selectedPostId(); as postId) {
        <app-post-detail
          [postId]="postId"
          [locale]="locale()"
          [group]="group()"
          (closePost)="closePost()"
        />
      } @else {
        <app-panel>
          <p class="text-sm text-neutral">
            <intlayer-node [node]="content().selectPost" />
          </p>
        </app-panel>
      }
    </div>
  `,
  host: { class: 'flex flex-col gap-4' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DatabaseDemo {
  protected readonly content = useIntlayer('database-demo');
  protected readonly locale = useLocale().locale;
  private readonly router = inject(Router);
  private readonly queryParamMap = toSignal(
    inject(ActivatedRoute).queryParamMap
  );

  /**
   * Group of the visitor, kept in `localStorage` so it stays stable. In
   * production, take it from an experiment or a cookie.
   */
  private readonly storedGroup = injectBrowserValue(
    () => localStorage.getItem(AB_TEST_STORAGE_KEY),
    null,
    subscribeToAbTestGroup
  );
  protected readonly group = computed<AbTestGroup>(() => {
    const storedGroup = this.storedGroup();

    return isAbTestGroup(storedGroup) ? storedGroup : 'default';
  });
  protected readonly selectAbTestGroup = selectAbTestGroup;

  // An untrusted URL parameter becomes a typed id, or `null` when malformed
  protected readonly selectedPostId = computed(() =>
    blogPost.normalizeId(this.queryParamMap()?.get('post') ?? null)
  );

  protected readonly groupOptions = computed(() => {
    const { abTest } = this.content();

    return [
      { value: 'default' as const, label: abTest.groupA },
      { value: 'short_title' as const, label: abTest.groupB },
    ];
  });

  protected openPost = (postId: Id<'blogPost'>) =>
    this.router.navigate([], { queryParams: { post: postId } });

  protected closePost = () => this.router.navigate([], { queryParams: {} });
}
