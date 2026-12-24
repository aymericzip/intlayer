import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import type { Dictionary } from '@intlayer/types/dictionary';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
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

  it('opens the advanced fields of a variant', () => {
    renderForm(createDictionary({ variant: 'black-friday' }));

    expect(getAdvancedButton().getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByDisplayValue('black-friday')).toBeTruthy();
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

  it('shows the type and import mode as text until edited', () => {
    renderForm(createDictionary());
    fireEvent.click(getAdvancedButton());

    expect(screen.getByText('typeSwitch.standard')).toBeTruthy();
    expect(screen.getByText('importModeSelect.definedByProject')).toBeTruthy();
    expect(screen.queryByRole('combobox')).toBeNull();

    fireEvent.click(
      screen.getByRole('button', { name: 'editOption - typeSwitch.label' })
    );
    expect(
      screen.getByRole('combobox', { name: 'typeSwitch.label' })
    ).toBeTruthy();
  });

  it('never unchecks the remote location of a CMS dictionary', () => {
    renderForm(createDictionary({ id: 'remote-id', location: 'hybrid' }));
    fireEvent.click(getAdvancedButton());

    const getCheckbox = (name: string) =>
      screen.getByRole<HTMLInputElement>('checkbox', { name });

    expect(getCheckbox('locationSelect.remote').disabled).toBe(true);
    expect(getCheckbox('locationSelect.local').disabled).toBe(false);
  });
});
