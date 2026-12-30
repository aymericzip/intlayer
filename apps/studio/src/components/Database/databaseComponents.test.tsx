// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { LocaleSwitcherContentProvider } from '@intlayer/design-system/locale-switcher-content-drop-down';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createElement, Fragment, type ReactNode } from 'react';
import { PermissionButton } from './PermissionButton';
import { RecordFormContext } from './RecordForm/RecordFormContext';
import type { RecordFormContextValue } from './RecordForm/RecordFormContext';
import { TranslatableFieldControl } from './RecordForm/TranslatableFieldControl';
import { RecordGrid } from './RecordGrid/RecordGrid';
import { TableList } from './TableList/TableList';
import { blogPostRecord, blogPostTable } from './utils/blogPostTable.fixture';
import { analyzeTable, getTopLevelFields } from './utils/tableFields';

/**
 * Content as `useIntlayer` returns it, for any key: renders as its key path,
 * and `.value` gives the same text as a string.
 */
const createContentProxy = (path: string[] = []): unknown => {
  const text = path.join('.');
  const element = createElement(Fragment, null, text);

  return new Proxy(element, {
    get: (target, key, receiver) => {
      if (key === 'value') return text;
      if (typeof key === 'symbol' || key in target) {
        return Reflect.get(target, key, receiver);
      }

      return createContentProxy([...path, key]);
    },
  });
};

vi.mock('@intlayer/core/localization', () => ({
  getHTMLTextDir: (locale: string) => (locale === 'ar' ? 'rtl' : 'ltr'),
  getLocaleName: (locale: string) => `name:${locale}`,
  // Read by react-intlayer's navigation module at load time
  createLocalize: () => () => undefined,
}));

vi.mock('react-intlayer', () => ({
  useIntlayer: () => createContentProxy(),
  useLocale: () => ({ locale: 'en' }),
}));

const canMock = vi.fn<(permission: string) => boolean>();

const isReviewerMock = vi.fn<() => boolean>(() => false);

vi.mock('./useDatabaseSession', () => ({
  useDatabaseSession: () => ({
    can: canMock,
    getActionLock: (permission: string, isTranslationAction?: boolean) => {
      if (!canMock(permission)) return 'permission';
      return permission === 'databaseRecord:write' &&
        !isTranslationAction &&
        isReviewerMock()
        ? 'reviewer'
        : null;
    },
  }),
}));

// The modal module loads the editor runtime, irrelevant here
vi.mock('@intlayer/design-system/modal', () => ({
  Modal: ({ isOpen, children }: { isOpen: boolean; children: ReactNode }) =>
    isOpen ? <dialog open>{children}</dialog> : null,
  ModalActions: ({ children }: { children: ReactNode }) => children,
}));

// Tag names come from the API: keys are shown as names
vi.mock('@intlayer/design-system/api', () => ({
  useGetTags: () => ({ data: { data: [{ key: 'shop', name: 'Shop' }] } }),
  useTruncateDatabaseTable: () => ({ isPending: false, mutateAsync: vi.fn() }),
  useDeleteDatabaseTable: () => ({ isPending: false, mutateAsync: vi.fn() }),
  useTranslateDatabaseRecords: () => ({
    isPending: false,
    mutateAsync: vi.fn(),
  }),
}));

// Reference pickers query the API: not used by these fields
vi.mock('./ReferencePicker', () => ({ ReferencePicker: () => null }));

// jsdom has no layout observer for the design system tab indicator.
beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = vi.fn();
      disconnect = vi.fn();
    }
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  cleanup();
  canMock.mockReset();
  isReviewerMock.mockReset();
  isReviewerMock.mockReturnValue(false);
});

describe('PermissionButton (UI-81)', () => {
  it('lets a reviewer run translation actions only (UI-82)', () => {
    canMock.mockReturnValue(true);
    isReviewerMock.mockReturnValue(true);
    render(
      <>
        <PermissionButton permission="databaseRecord:write" label="Delete">
          Delete
        </PermissionButton>
        <PermissionButton
          permission="databaseRecord:write"
          label="Save"
          isTranslationAction
        >
          Save
        </PermissionButton>
      </>
    );

    expect(screen.getByRole('button', { name: 'Delete' })).toHaveProperty(
      'disabled',
      true
    );
    expect(screen.getByRole('button', { name: 'Save' })).toHaveProperty(
      'disabled',
      false
    );
  });

  it('keeps an allowed action enabled', () => {
    canMock.mockReturnValue(true);
    render(
      <PermissionButton permission="databaseRecord:write" label="Save">
        Save
      </PermissionButton>
    );

    expect(screen.getByRole('button', { name: 'Save' })).not.toHaveProperty(
      'disabled',
      true
    );
  });

  it('disables the action and names the missing permission', () => {
    canMock.mockReturnValue(false);
    render(
      <PermissionButton permission="databaseSchema:admin" label="Truncate">
        Truncate
      </PermissionButton>
    );

    const button = screen.getByRole('button', { name: 'Truncate' });

    expect(button).toHaveProperty('disabled', true);
    const descriptionId = button.getAttribute('aria-describedby') ?? '';
    expect(document.getElementById(descriptionId)?.textContent).toContain(
      'databaseSchema:admin'
    );
  });
});

describe('TranslatableFieldControl (UI-32, UI-33, UI-37)', () => {
  const field = {
    name: 'title',
    path: 'title',
    required: true,
    nullable: false,
    translatable: { translatable: true as const },
    control: { control: 'input' as const },
    schema: { type: 'string' as const },
  };

  const renderField = (
    context: Partial<RecordFormContextValue>,
    onChange = vi.fn(),
    expanded = false,
    selectedLocales: string[] = ['en', 'fr', 'es']
  ) =>
    render(
      <LocaleSwitcherContentProvider
        availableLocales={['en', 'fr', 'es']}
        selectedLocales={selectedLocales}
      >
        <RecordFormContext.Provider
          value={{
            table: 'blogPost',
            issues: {},
            locales: ['en', 'fr', 'es'],
            sourceLocale: 'en',
            displayLocale: 'en',
            translations: {
              title: {
                en: { status: 'source', updatedAt: '2026-12-14' },
                fr: { status: 'auto', updatedAt: '2026-12-14' },
              },
            },
            previews: {},
            getLockReason: () => null,
            isReadOnly: false,
            ...context,
          }}
        >
          <TranslatableFieldControl
            expanded={expanded}
            field={field}
            path="title"
            value={{ en: 'Hello', fr: 'Bonjour' }}
            onChange={onChange}
          />
        </RecordFormContext.Provider>
      </LocaleSwitcherContentProvider>
    );

  it('shows one editor per selected locale, the source marked, with its status', () => {
    const { container } = renderField({});

    expect(screen.getAllByRole('textbox')).toHaveLength(3);
    expect(container.textContent).toContain('translatableField.source');
    expect(container.textContent).toContain('translationStatuses.source.label');
    expect(container.textContent).toContain('translationStatuses.auto.label');
    expect(container.textContent).toContain(
      'translationStatuses.missing.label'
    );
    expect(container.querySelector('svg[role="img"]')).toBeNull();
  });

  it('shows only the locales picked in the locale switcher', () => {
    renderField({}, vi.fn(), false, ['fr']);

    expect(screen.getAllByRole('textbox')).toHaveLength(1);
    expect(screen.getByRole('textbox')).toHaveProperty('value', 'Bonjour');
  });

  it('orders the editors like the locale switcher', () => {
    renderField({}, vi.fn(), false, ['fr', 'en']);

    expect(
      screen
        .getAllByRole('textbox')
        .map((input) => (input as HTMLInputElement).value)
    ).toEqual(['Bonjour', 'Hello']);
  });

  it('compares translations with per-locale locks and keeps other values', () => {
    const onChange = vi.fn();
    renderField(
      { getLockReason: ({ locale }) => (locale === 'en' ? 'locale' : null) },
      onChange,
      true
    );
    expect(screen.getAllByRole('textbox')).toHaveLength(3);
    expect(screen.getByLabelText('title (en)')).toHaveProperty(
      'disabled',
      true
    );
    fireEvent.change(screen.getByLabelText('title (es)'), {
      target: { value: 'Hola' },
    });
    expect(onChange).toHaveBeenCalledWith({
      en: 'Hello',
      fr: 'Bonjour',
      es: 'Hola',
    });
  });

  it('edits the value of the selected locale', () => {
    const onChange = vi.fn();

    renderField({}, onChange, false, ['fr']);
    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'Salut' },
    });

    expect(onChange).toHaveBeenCalledWith({ en: 'Hello', fr: 'Salut' });
  });

  it('shows the status after the save as soon as a locale is edited', () => {
    const { container } = renderField({
      previews: {
        title: {
          statuses: { en: 'source', fr: 'manual' },
          changedLocales: ['fr'],
          invalidatedCount: 0,
        },
      },
    });

    expect(container.textContent).toContain('translationStatuses.manual.label');
  });

  it('locks a locale the member may not edit, with the reason', () => {
    renderField(
      { getLockReason: ({ locale }) => (locale === 'en' ? 'locale' : null) },
      vi.fn(),
      false,
      ['en']
    );

    expect(screen.getByRole('textbox')).toHaveProperty('disabled', true);
    expect(
      screen.getByRole('button', { name: 'lockReasons.locale' })
    ).toBeTruthy();
  });
});

const followLink = vi.fn();
const navigateMock = vi.fn();
vi.mock('#hooks/useLocalizedNavigate', () => ({
  useLocalizedNavigate: () => navigateMock,
}));
vi.mock('#components/Link/Link', () => ({
  Link: ({
    to,
    children,
    label,
    'data-row-link': rowLink,
  }: {
    to: string;
    children: ReactNode;
    label: string;
    'data-row-link'?: boolean;
  }) => (
    <a
      href={to}
      data-row-link={rowLink}
      aria-label={label}
      onClick={(event) => {
        event.preventDefault();
        followLink(to);
      }}
    >
      {children}
    </a>
  ),
}));

describe('Database navigation and multilingual columns', () => {
  beforeEach(() => {
    followLink.mockClear();
    navigateMock.mockClear();
  });

  it('searches by the displayed name and opens the table from another cell', () => {
    render(<TableList tables={[blogPostTable]} />);
    fireEvent.change(screen.getByPlaceholderText('navigation.searchTables'), {
      target: { value: 'Blog Post' },
    });
    expect(screen.getByText('blogPost')).toBeDefined();
    fireEvent.click(screen.getByText('v3'));
    expect(navigateMock).toHaveBeenCalledExactlyOnceWith({
      to: '/database/$table',
      params: { table: 'blogPost' },
    });
  });

  it('checks tables without opening them and offers bulk actions', () => {
    canMock.mockReturnValue(true);
    render(<TableList tables={[blogPostTable]} />);
    expect(
      screen.queryByRole('button', { name: 'tableList.bulk.truncate' })
    ).toBeNull();
    fireEvent.click(screen.getByLabelText('selectRow'));
    expect(navigateMock).not.toHaveBeenCalled();
    expect(
      screen.getByRole('button', { name: 'tableList.bulk.truncate' })
    ).toBeDefined();
    // An active table cannot be deleted
    expect(
      screen.getByRole('button', { name: 'tableList.bulk.delete' })
    ).toHaveProperty('disabled', true);
  });

  it('shows the tags of a table and filters the list by tag', () => {
    const productTable = {
      ...blogPostTable,
      name: 'product',
      options: { ...blogPostTable.options, tags: ['shop'] },
    };
    render(<TableList tables={[blogPostTable, productTable]} />);
    expect(screen.getAllByText('Shop').length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', { name: 'title' }));
    fireEvent.click(screen.getByLabelText('Shop'));
    expect(screen.queryByText('blogPost')).toBeNull();
    expect(screen.getByText('product')).toBeDefined();
  });

  it('shows the variant column only when asked, with counts on records that have variants', () => {
    const analysis = analyzeTable(blogPostTable);
    const gridProps = {
      definition: {
        table: blogPostTable,
        analysis,
        fields: getTopLevelFields(analysis),
      },
      records: [{ ...blogPostRecord, variantCount: 2 }],
      columns: ['slug'],
      onColumnsReorder: vi.fn(),
      locales: ['en' as const],
      defaultLocale: 'en' as const,
      sort: null,
      onSortChange: vi.fn(),
      selectedIds: [],
      onSelectionChange: vi.fn(),
    };
    const { unmount } = render(<RecordGrid {...gridProps} />);
    expect(screen.queryByText('grid.variantCount')).toBeNull();
    unmount();

    render(<RecordGrid {...gridProps} showVariantCount />);
    expect(screen.getByText('grid.variantCount')).toBeDefined();
    expect(screen.getByText('2')).toBeDefined();
  });

  it('duplicates only translated fields and keeps sorting and checkboxes independent from navigation', () => {
    const onSortChange = vi.fn();
    const onSelectionChange = vi.fn();
    const analysis = analyzeTable(blogPostTable);
    render(
      <RecordGrid
        definition={{
          table: blogPostTable,
          analysis,
          fields: getTopLevelFields(analysis),
        }}
        records={[blogPostRecord]}
        columns={['title', 'slug', 'publishedAt']}
        onColumnsReorder={vi.fn()}
        locales={['fr', 'en']}
        defaultLocale="en"
        sort={{ field: 'title', locale: 'fr', direction: 'asc' }}
        onSortChange={onSortChange}
        selectedIds={[]}
        onSelectionChange={onSelectionChange}
      />
    );
    expect(screen.getByText('Bonjour')).toBeDefined();
    expect(screen.getByText('Hello')).toBeDefined();
    expect(screen.getAllByText('hello')).toHaveLength(1);
    expect(screen.getByText('Published At')).toBeDefined();
    fireEvent.click(screen.getByText('en'));
    expect(onSortChange).toHaveBeenCalledWith({
      field: 'title',
      locale: 'en',
      direction: 'asc',
    });
    fireEvent.click(screen.getByLabelText('grid.selectRecord'));
    expect(onSelectionChange).toHaveBeenCalledWith(['post-1']);
    expect(followLink).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText('Bonjour'));
    expect(followLink).toHaveBeenCalledExactlyOnceWith(
      '/database/blogPost/post-1'
    );
  });
});
