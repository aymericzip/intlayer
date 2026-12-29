import { beforeEach, describe, expect, it, vi } from 'bun:test';
import type { Dictionary } from '@intlayer/types/dictionary';
import { fireEvent, render, screen } from '@testing-library/react';
import { ContentGrid } from './ContentGrid';
import { ContentGridProvider } from './ContentGridContext';

const editorState = vi.hoisted(() => ({
  editedContent: {},
  addEditedContent: vi.fn(),
  removeEditedContent: vi.fn(),
}));

vi.mock('@editor/index', () => ({
  useConfiguration: () => ({
    internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
  }),
  useEditedContent: () => editorState,
  useFocusUnmergedDictionary: () => ({
    focusedContent: undefined,
    setFocusedContentKeyPath: vi.fn(),
  }),
}));

vi.mock('@api/index', () => ({
  useTranslateJSONDeclaration: () => ({ mutateAsync: vi.fn() }),
}));

vi.mock('react-intlayer', () => {
  const insertionFields = new Set<string>(['toggleCollapse']);

  /** Renderable content where every field displays its own name. */
  const createContent = (name: string): unknown =>
    new Proxy([name], {
      get: (target, field, receiver) => {
        if (field === 'value') return name;
        if (typeof field === 'symbol' || field in target) {
          return Reflect.get(target, field, receiver);
        }
        return insertionFields.has(field)
          ? () => createContent(field)
          : createContent(field);
      },
    });

  return {
    useIntlayer: () => createContent(''),
    useLocale: () => ({ locale: 'en' }),
  };
});

vi.mock('./GridToolbar', () => ({ GridToolbar: () => null }));
vi.mock('./TypeBadge', () => ({ TypeBadge: () => null }));
vi.mock('../KeyPathBreadcrumb', () => ({ KeyPathBreadcrumb: () => null }));
vi.mock('@components/LocaleSwitcherContentDropDown', () => ({
  useLocaleSwitcherContent: () => ({ selectedLocales: ['en'] }),
  LocaleSwitcherContent: () => null,
}));
vi.mock('./useIsNarrowContainer', () => ({
  useIsNarrowContainer: () => ({
    containerRef: { current: null },
    isNarrow: false,
  }),
}));

const dictionary = {
  key: 'home',
  localId: 'home',
  content: { price: 5, title: 'Hello' },
} as unknown as Dictionary;

const renderGrid = () =>
  render(
    <ContentGridProvider dictionary={dictionary}>
      <ContentGrid dictionary={dictionary} />
    </ContentGridProvider>
  );

describe('ContentGrid', () => {
  beforeEach(() => editorState.addEditedContent.mockReset());

  it('moves the focus entering the grid to its first cell', () => {
    renderGrid();
    fireEvent.focus(screen.getByRole('grid'));

    expect(document.activeElement).toBe(screen.getAllByRole('gridcell')[0]!);
  });

  it('lets Shift+Tab leave the grid from a cell', () => {
    renderGrid();
    const grid = screen.getByRole('grid');
    const [firstCell] = screen.getAllByRole('gridcell');
    firstCell!.focus();
    grid.focus();

    expect(document.activeElement).toBe(grid);
  });

  it('does not replace a cleared number with zero', () => {
    renderGrid();
    const input = screen.getByRole('spinbutton');

    fireEvent.change(input, { target: { value: '' } });
    fireEvent.blur(input);
    expect(editorState.addEditedContent).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: '7' } });
    fireEvent.blur(input);
    expect(editorState.addEditedContent).toHaveBeenCalledWith('home', 7, [
      { type: 'object', key: 'price' },
    ]);
  });

  it('keeps the line breaks of a text', () => {
    render(
      <ContentGridProvider
        dictionary={
          { ...dictionary, content: { title: 'a\n\nb' } } as Dictionary
        }
      >
        <ContentGrid dictionary={dictionary} />
      </ContentGridProvider>
    );

    const cellTexts = screen
      .getAllByRole('gridcell')
      .map((cell) => cell.textContent);
    expect(cellTexts).toContain('a\n\nbstatusDone');
  });

  it('escapes a new field starting with $', () => {
    renderGrid();
    fireEvent.click(screen.getByRole('button', { name: 'addField' }));
    const input = screen.getByRole('textbox', { name: 'fieldKeyPlaceholder' });
    fireEvent.change(input, { target: { value: '$t' } });
    fireEvent.submit(input.closest('form')!);

    expect(editorState.addEditedContent).toHaveBeenCalledWith('home', '', [
      { type: 'object', key: '$$t' },
    ]);
  });

  it('keeps the structure and the shared values of a translator locked', () => {
    render(
      <ContentGridProvider
        dictionary={dictionary}
        areSharedValuesLocked
        isStructureEditable={false}
      >
        <ContentGrid dictionary={dictionary} />
      </ContentGridProvider>
    );

    expect(screen.queryByRole('button', { name: 'addField' })).toBeNull();
    expect((screen.getByRole('spinbutton') as HTMLInputElement).disabled).toBe(
      true
    );
    for (const cell of screen.getAllByRole('gridcell')) {
      expect(cell.getAttribute('aria-readonly')).toBe('true');
    }
  });
});
