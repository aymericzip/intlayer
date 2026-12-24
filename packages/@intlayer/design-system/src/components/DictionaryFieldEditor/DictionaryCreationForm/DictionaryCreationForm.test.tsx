import { afterEach, describe, expect, it, vi } from 'bun:test';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { DictionaryCreationForm } from './DictionaryCreationForm';

const addDictionary = vi.fn();

vi.mock('@api/index', () => ({
  useAddDictionary: () => ({ mutate: addDictionary, isPending: false }),
}));

vi.mock('@api/useAuth', () => ({
  useSession: () => ({ session: { project: { id: 'project-1' } } }),
}));

vi.mock('intlayer', () => ({
  defaultLocale: 'en',
  locales: ['en'],
  getLocaleName: (locale: string) => locale,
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

const fill = (placeholder: string, value: string) =>
  fireEvent.change(screen.getByPlaceholderText(placeholder), {
    target: { value },
  });

const submit = () =>
  fireEvent.click(
    screen.getByRole('button', { name: 'createDictionaryButton.ariaLabel' })
  );

const getCreatedDictionary = () => addDictionary.mock.calls[0]?.[0].dictionary;

afterEach(() => {
  cleanup();
  addDictionary.mockClear();
});

describe('DictionaryCreationForm', () => {
  it('creates a plain dictionary in the current project', async () => {
    render(<DictionaryCreationForm qualifierType="none" />);

    expect(screen.queryByText('qualifierTypeSelect.label')).toBeNull();
    fill('keyInput.placeholder', 'home-page');
    submit();

    await waitFor(() => expect(addDictionary).toHaveBeenCalledTimes(1));
    expect(getCreatedDictionary()).toEqual({
      key: 'home-page',
      projectIds: ['project-1'],
    });
  });

  it('focuses the key and turns its spaces into dashes', async () => {
    render(<DictionaryCreationForm qualifierType="none" />);

    const keyInput = screen.getByPlaceholderText<HTMLInputElement>(
      'keyInput.placeholder'
    );

    expect(document.activeElement).toBe(keyInput);
    fireEvent.input(keyInput, { target: { value: 'my home page' } });
    expect(keyInput.value).toBe('my-home-page');
    submit();

    await waitFor(() => expect(addDictionary).toHaveBeenCalledTimes(1));
    expect(getCreatedDictionary()).toMatchObject({ key: 'my-home-page' });
  });

  it('requires the item of a collection', async () => {
    render(<DictionaryCreationForm qualifierType="item" />);

    fill('keyInput.placeholder', 'article');
    submit();

    expect(await screen.findByText('requiredErrorItem')).not.toBeNull();
    expect(addDictionary).not.toHaveBeenCalled();

    fill('itemInput.placeholder', '2');
    submit();

    await waitFor(() => expect(addDictionary).toHaveBeenCalledTimes(1));
    expect(getCreatedDictionary()).toMatchObject({ key: 'article', item: 2 });
  });

  it('requires the name of a variant', async () => {
    render(<DictionaryCreationForm qualifierType="variant" />);

    fill('keyInput.placeholder', 'banner');
    submit();

    expect(await screen.findByText('requiredErrorVariant')).not.toBeNull();
    expect(addDictionary).not.toHaveBeenCalled();

    fill('variantInput.placeholder', 'black-friday');
    submit();

    await waitFor(() => expect(addDictionary).toHaveBeenCalledTimes(1));
    expect(getCreatedDictionary()).toMatchObject({
      key: 'banner',
      variant: 'black-friday',
    });
  });

  it('lets the user pick the type when none is given', () => {
    render(<DictionaryCreationForm />);

    expect(screen.queryByText('qualifierTypeSelect.label')).not.toBeNull();
  });
});
