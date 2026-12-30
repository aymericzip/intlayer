import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import type { Dictionary } from '@intlayer/types/dictionary';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { DictionaryDetailsForm } from './DictionaryDetailsForm';

const setEditedDictionary = vi.hoisted(() => vi.fn());

const backendState = vi.hoisted(() => ({
  projects: [] as { id: string; name: string }[],
  tags: [] as { key: string }[],
}));

vi.mock('@api/index', () => ({
  useAuditContentDeclarationMetadata: () => ({ mutate: vi.fn() }),
  useGetDictionaries: () => ({ data: { data: [] } }),
  useGetProjects: () => ({ data: { data: backendState.projects } }),
  useGetTags: () => ({ data: { data: backendState.tags } }),
}));

vi.mock('@api/useAuth', () => ({ useSession: () => ({ session: null }) }));

vi.mock('@editor/index', () => ({
  useDictionariesRecord: () => ({ localeDictionaries: {} }),
  useEditedContent: () => ({ setEditedDictionary }),
}));

vi.mock('react-intlayer', () => {
  /** Content node displaying its own path, e.g. `keyInput.label`. */
  const createContentNode = (path: string): unknown =>
    new Proxy([path], {
      get: (target, property, receiver) => {
        if (property === 'value') return path;
        if (typeof property === 'symbol' || property in target) {
          return Reflect.get(target, property, receiver);
        }
        return createContentNode(path ? `${path}.${property}` : property);
      },
    });

  return { useIntlayer: () => createContentNode('') };
});

const createDictionary = (fields: Partial<Dictionary> = {}): Dictionary => ({
  key: 'home-page',
  content: {},
  ...fields,
});

const renderForm = (dictionary: Dictionary) =>
  render(
    <DictionaryDetailsForm
      dictionary={dictionary}
      mode={['remote']}
      siblings={[]}
    />
  );

const getAdvancedButton = (): HTMLElement =>
  screen.getByRole('button', { name: 'advancedOptions' });

/** Opens the options of a select field, named by its label and value. */
const openOptions = (label: string) =>
  fireEvent.click(
    screen.getByRole('combobox', { name: (name) => name.startsWith(label) })
  );

afterEach(cleanup);

describe('DictionaryDetailsForm', () => {
  beforeEach(() => {
    backendState.projects = [{ id: 'project-1', name: 'Website' }];
    backendState.tags = [];
  });

  it('keeps the advanced fields folded until asked', () => {
    renderForm(createDictionary());

    expect(screen.queryByText('importModeSelect.label')).toBeNull();
    expect(screen.queryByText('siblingDictionaries.title')).toBeNull();

    fireEvent.click(getAdvancedButton());

    expect(
      screen.queryAllByText('importModeSelect.label').length
    ).toBeGreaterThan(0);
    expect(screen.queryAllByText('typeSwitch.standard').length).toBeGreaterThan(
      0
    );
  });

  it('shows the type of a variant out of the advanced fields', () => {
    renderForm(createDictionary({ variant: 'black-friday' }));

    expect(getAdvancedButton().getAttribute('aria-expanded')).toBe('false');
    expect(screen.getByText('typeSwitch.label')).toBeTruthy();
    expect(screen.getByDisplayValue('black-friday')).toBeTruthy();

    fireEvent.click(getAdvancedButton());
    expect(screen.getAllByText('typeSwitch.label')).toHaveLength(1);
  });

  it('shows the projects only when there are several', () => {
    const { unmount } = renderForm(createDictionary());
    fireEvent.click(getAdvancedButton());
    expect(screen.queryByText('projectInput.label')).toBeNull();
    unmount();

    backendState.projects.push({ id: 'project-2', name: 'Shop' });
    renderForm(createDictionary());
    fireEvent.click(getAdvancedButton());
    expect(screen.queryByText('projectInput.label')).toBeTruthy();
  });

  it('shows the tags only when some exist', () => {
    const { unmount } = renderForm(createDictionary());
    expect(screen.queryByText('tagsSelect.label')).toBeNull();
    unmount();

    backendState.tags = [{ key: 'marketing' }];
    renderForm(createDictionary());
    expect(screen.queryByText('tagsSelect.label')).toBeTruthy();
  });

  it('edits the metadata next to the other details', () => {
    renderForm(createDictionary({ metadata: { slug: 'home' } }));

    fireEvent.change(screen.getByDisplayValue('home'), {
      target: { value: 'welcome' },
    });

    expect(setEditedDictionary).toHaveBeenLastCalledWith(
      expect.objectContaining({ metadata: { slug: 'welcome' } })
    );
  });

  it('changes the import mode from its select field', async () => {
    renderForm(createDictionary());
    fireEvent.click(getAdvancedButton());

    expect(screen.getByText('typeSwitch.standard')).toBeTruthy();
    expect(screen.getByText('importModeSelect.definedByProject')).toBeTruthy();

    openOptions('importModeSelect.label');
    fireEvent.click(
      screen.getByRole('option', { name: 'importModeSelect.dynamic' })
    );

    expect(setEditedDictionary).toHaveBeenLastCalledWith(
      expect.objectContaining({ importMode: 'dynamic' })
    );

    // Lets the pending updates settle
    await act(async () => {});
  });

  it('never makes a dictionary of the CMS local only', () => {
    renderForm(createDictionary({ id: 'remote-id', location: 'hybrid' }));
    fireEvent.click(getAdvancedButton());
    openOptions('locationSelect.label');

    const isDisabled = (name: string) =>
      screen.getByRole('option', { name }).getAttribute('aria-disabled');

    expect(isDisabled('locationSelect.local')).toBe('true');
    expect(isDisabled('locationSelect.remote')).toBeNull();
  });
});
