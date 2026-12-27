import { useTableAnimation } from '@intlayer/design-system/hooks';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  PenLine as PencilLine,
} from '@intlayer/design-system/icons';
import { ChoiceTabs } from '@intlayer/design-system/tab-selector';
import { cn } from '@intlayer/design-system/utils';
import { type FC, type ReactNode, useEffect } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useReducedMotion } from '~/motion';
import {
  type BlogPost,
  getPostValue,
  isEditableField,
  isTranslatableField,
  type PostEdit,
  type PostField,
  SAMPLE_LOCALES,
  type SampleLocale,
} from './blogPosts';
import { CellEditor } from './CellEditor';
import type { PostSort } from './postQuery';

type GridColumn = {
  field: PostField;
  type: string;
  widthClassName: string;
};

const COLUMNS: readonly GridColumn[] = [
  { field: 'slug', type: 'string', widthClassName: 'w-[17%]' },
  { field: 'title', type: 'translatable', widthClassName: 'w-[27%]' },
  { field: 'content', type: 'markdown', widthClassName: 'w-[23%]' },
  { field: 'authorId', type: "id('author')", widthClassName: 'w-[18%]' },
  { field: 'publishedAt', type: 'date', widthClassName: 'w-[15%]' },
];

const LOCALE_CHOICES = SAMPLE_LOCALES.map((locale) => ({
  value: locale,
  label: <span className="font-mono text-sm">{locale}</span>,
}));

/** Delay between two rows of a column being drawn, in milliseconds. */
const ROW_DELAY = 50;

type ColumnCellProps = {
  isDrawn: boolean;
  isFirst: boolean;
  rowIndex: number;
  children: ReactNode;
};

/** Content of a cell and the line on its side, drawn from top to bottom. */
const ColumnCell: FC<ColumnCellProps> = ({
  isDrawn,
  isFirst,
  rowIndex,
  children,
}) => {
  const style = { transitionDelay: `${isDrawn ? rowIndex * ROW_DELAY : 0}ms` };

  return (
    <>
      {!isFirst && (
        <span
          aria-hidden
          style={style}
          className={cn(
            'absolute inset-y-0 start-0 w-px origin-top bg-text/15 transition-transform duration-150 ease-linear motion-reduce:transition-none',
            !isDrawn && 'scale-y-0'
          )}
        />
      )}
      <span
        style={style}
        className={cn(
          'block transition-opacity duration-300 motion-reduce:transition-none',
          !isDrawn && 'opacity-0'
        )}
      >
        {children}
      </span>
    </>
  );
};

type RecordGridProps = {
  posts: readonly BlogPost[];
  locale: SampleLocale;
  onLocaleChange: (locale: SampleLocale) => void;
  /** Called with the field of a clicked column header. */
  onSelectField: (field: PostField) => void;
  /** Makes the cells editable. */
  onEdit?: (edit: PostEdit) => void;
  /** Shows the order of the records in the headers. */
  sort?: PostSort;
  /** Column set apart from the others. */
  activeField?: PostField;
  /** Number of columns already drawn, all of them by default. */
  drawnCount?: number;
  className?: string;
};

/** Table of posts: one column per field of the schema. */
export const RecordGrid: FC<RecordGridProps> = ({
  posts,
  locale,
  onLocaleChange,
  onSelectField,
  onEdit,
  sort,
  activeField,
  drawnCount = COLUMNS.length,
  className,
}) => {
  const { grid } = useIntlayer('database-page');
  const scrollerRef = useTableAnimation<HTMLElement>();
  const isMotionReduced = useReducedMotion();

  // Small screens: brings the active column into the scrolled area
  useEffect(() => {
    const scroller = scrollerRef.current;
    const header = scroller?.querySelector(`[data-field="${activeField}"]`);
    if (!scroller || !header) return;
    if (scroller.scrollWidth <= scroller.clientWidth) return;

    const scrollerBox = scroller.getBoundingClientRect();
    const headerBox = header.getBoundingClientRect();

    scroller.scrollBy({
      left:
        headerBox.left +
        headerBox.width / 2 -
        (scrollerBox.left + scrollerBox.width / 2),
      behavior: isMotionReduced ? 'instant' : 'smooth',
    });
  }, [activeField, isMotionReduced]);

  return (
    <div className={cn('flex min-w-0 flex-col bg-background', className)}>
      <div className="flex h-12 shrink-0 items-center justify-between gap-4 border-b border-text/15 px-4">
        <span className="flex min-w-0 gap-3 font-mono text-xs whitespace-nowrap text-foreground">
          blogPost
          <span
            className={cn(
              'truncate text-muted-foreground',
              onEdit && 'max-md:hidden'
            )}
          >
            {posts.length} {grid.records}
          </span>
          {onEdit && (
            <span className="flex min-w-0 items-center gap-1.5 font-sans text-muted-foreground">
              <PencilLine aria-hidden className="size-3 shrink-0" />
              <span className="truncate">{grid.editHint}</span>
            </span>
          )}
        </span>
        <ChoiceTabs
          label={grid.language.value}
          choices={LOCALE_CHOICES}
          selected={locale}
          onSelect={onLocaleChange}
          className="shrink-0"
        />
      </div>

      <section
        ref={scrollerRef}
        aria-label={grid.label.value}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Scrolled with the keyboard on small screens
        tabIndex={0}
        className="relative min-w-0 overflow-x-auto overflow-y-hidden outline-none focus-visible:ring-2 focus-visible:ring-text/40 focus-visible:ring-inset"
      >
        <table className="w-full min-w-3xl table-fixed border-collapse text-start text-sm lg:min-w-0">
          <thead>
            <tr>
              {COLUMNS.map(({ field, type, widthClassName }, columnIndex) => {
                const isDrawn = columnIndex < drawnCount;
                const isSorted = sort?.field === field;
                const SortIcon =
                  sort?.direction === 'asc' ? ArrowUp : ArrowDown;

                return (
                  <th
                    key={field}
                    scope="col"
                    data-field={field}
                    aria-sort={
                      isSorted
                        ? sort.direction === 'asc'
                          ? 'ascending'
                          : 'descending'
                        : undefined
                    }
                    className={cn(
                      'relative p-0 text-start font-normal transition-colors duration-300',
                      widthClassName,
                      field === activeField && 'bg-text/5'
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectField(field)}
                      className="flex h-14 w-full cursor-pointer flex-col justify-center gap-0.5 px-3 text-start font-mono text-xs transition-colors outline-none hover:bg-text/5 focus-visible:ring-2 focus-visible:ring-text/60 focus-visible:ring-inset md:px-4"
                    >
                      <span
                        className={cn(
                          'flex items-center gap-1.5 transition-colors duration-300',
                          isDrawn ? 'text-foreground' : 'text-muted-foreground'
                        )}
                      >
                        {field}
                        {isSorted && <SortIcon className="size-3" />}
                      </span>
                      <span
                        className={cn(
                          'max-w-full truncate text-muted-foreground transition-opacity duration-300',
                          !isDrawn && 'opacity-0'
                        )}
                      >
                        {type}
                      </span>
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {posts.map((post, postIndex) => (
              <tr
                key={post.slug}
                className="border-t border-text/15 transition-colors hover:bg-text/3"
              >
                {COLUMNS.map(({ field }, columnIndex) => {
                  const isTranslated = isTranslatableField(field);
                  const value = getPostValue(post, field, locale);

                  return (
                    <td
                      key={field}
                      className={cn(
                        'relative h-10 px-3 transition-colors duration-300 md:px-4 lg:h-14',
                        field === activeField && 'bg-text/5'
                      )}
                    >
                      <ColumnCell
                        isDrawn={columnIndex < drawnCount}
                        isFirst={columnIndex === 0}
                        rowIndex={postIndex + 1}
                      >
                        {onEdit && isEditableField(field) ? (
                          <CellEditor
                            post={post}
                            field={field}
                            locale={locale}
                            onChange={(newValue) =>
                              onEdit({
                                slug: post.slug,
                                field,
                                value: newValue,
                              })
                            }
                          />
                        ) : (
                          <span
                            key={value}
                            lang={isTranslated ? locale : undefined}
                            dir="auto"
                            title={value}
                            className={cn(
                              'block truncate rtl:text-right',
                              isTranslated &&
                                'animate-in fade-in duration-500 motion-reduce:animate-none',
                              field === 'title' &&
                                'font-medium text-foreground',
                              field === 'authorId' && 'text-foreground',
                              field !== 'title' &&
                                field !== 'authorId' &&
                                'font-mono text-xs text-muted-foreground tabular-nums'
                            )}
                          >
                            {value}
                            {field === 'authorId' && (
                              <ArrowUpRight
                                aria-hidden
                                className="ms-1 inline size-3 text-muted-foreground rtl:-scale-x-100"
                              />
                            )}
                          </span>
                        )}
                      </ColumnCell>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
};
