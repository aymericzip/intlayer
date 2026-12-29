import { describe, expect, test, vi } from 'bun:test';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { Select } from './Select';

type HarnessProps = {
  defaultValue?: string;
  onValueChange?: (value: string) => void;
};

const Harness = ({ defaultValue, onValueChange }: HarnessProps) => (
  <Select
    name="fruit"
    defaultValue={defaultValue}
    onValueChange={onValueChange}
  >
    <Select.Trigger aria-label="Fruit">
      <Select.Value placeholder="Pick a fruit" />
    </Select.Trigger>
    <Select.Content>
      <Select.Item value="apple">Apple</Select.Item>
      <Select.Item value="banana" disabled>
        Banana
      </Select.Item>
      <Select.Item value="cherry">Cherry</Select.Item>
    </Select.Content>
  </Select>
);

const getTrigger = () => screen.getByRole('combobox', { name: 'Fruit' });

describe('Select', () => {
  test('shows the placeholder without a value', () => {
    render(<Harness />);

    expect(getTrigger().textContent).toContain('Pick a fruit');
    expect(getTrigger().hasAttribute('data-placeholder')).toBe(true);
  });

  test('shows the selected label while closed', async () => {
    render(<Harness defaultValue="cherry" />);

    await waitFor(() => expect(getTrigger().textContent).toContain('Cherry'));
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  test('opens on click and selects an option', async () => {
    const onValueChange = vi.fn();
    const { container } = render(<Harness onValueChange={onValueChange} />);

    fireEvent.click(getTrigger());
    const option = await screen.findByRole('option', { name: 'Cherry' });

    expect(getTrigger().getAttribute('aria-expanded')).toBe('true');

    fireEvent.click(option);

    expect(onValueChange).toHaveBeenCalledWith('cherry');
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
    expect(getTrigger().textContent).toContain('Cherry');
    expect(
      container.querySelector<HTMLInputElement>('input[name="fruit"]')?.value
    ).toBe('cherry');
  });

  test('opens within the popover around it', async () => {
    const { container } = render(
      <div popover="manual">
        <Harness />
      </div>
    );

    // jsdom holds a popover for closed, thus hidden
    fireEvent.click(screen.getByRole('combobox', { hidden: true }));
    const listbox = await screen.findByRole('listbox', { hidden: true });

    expect(container.querySelector('[popover]')?.contains(listbox)).toBe(true);
  });

  test('navigates with the keyboard, skipping disabled options', async () => {
    const onValueChange = vi.fn();
    render(<Harness defaultValue="apple" onValueChange={onValueChange} />);

    fireEvent.keyDown(getTrigger(), { key: 'ArrowDown' });
    const listbox = await screen.findByRole('listbox');

    await waitFor(() =>
      expect(document.activeElement?.textContent).toBe('Apple')
    );

    fireEvent.keyDown(listbox, { key: 'ArrowDown' });
    expect(document.activeElement?.textContent).toBe('Cherry');

    fireEvent.keyDown(listbox, { key: 'Enter' });
    expect(onValueChange).toHaveBeenCalledWith('cherry');

    // Lets the pending updates settle
    await act(async () => {});
  });

  test('closes on Escape and returns focus to the trigger', async () => {
    render(<Harness />);

    fireEvent.click(getTrigger());
    const listbox = await screen.findByRole('listbox');

    fireEvent.keyDown(listbox, { key: 'Escape' });

    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
    expect(document.activeElement).toBe(getTrigger());
  });

  test('typeahead on the closed trigger selects the matching option', async () => {
    const onValueChange = vi.fn();
    render(<Harness onValueChange={onValueChange} />);

    await waitFor(() => {
      fireEvent.keyDown(getTrigger(), { key: 'c' });
      expect(onValueChange).toHaveBeenCalledWith('cherry');
    });
  });
});

describe('Select with a search field', () => {
  const openSearchableSelect = async (
    onValueChange?: (value: string) => void
  ) => {
    render(
      <Select defaultValue="cherry" onValueChange={onValueChange}>
        <Select.Trigger aria-label="Fruit">
          <Select.Value />
        </Select.Trigger>
        <Select.Content searchPlaceholder="Search" searchEmptyLabel="No fruit">
          <Select.Item value="apple" keywords={['pomme']}>
            Apple
          </Select.Item>
          <Select.Item value="cherry">Cherry</Select.Item>
        </Select.Content>
      </Select>
    );
    fireEvent.click(getTrigger());

    return screen.findByPlaceholderText('Search');
  };

  const search = (input: HTMLElement, value: string) =>
    fireEvent.change(input, { target: { value } });

  const getMatchingOptions = () =>
    screen
      .queryAllByRole('option')
      .filter((option) => !option.hasAttribute('data-filtered'))
      .map((option) => option.textContent);

  test('focuses the search field and filters by label or keyword', async () => {
    const input = await openSearchableSelect();
    await waitFor(() => expect(document.activeElement).toBe(input));

    search(input, 'CHE');
    expect(getMatchingOptions()).toEqual(['Cherry']);

    search(input, 'pomme');
    expect(getMatchingOptions()).toEqual(['Apple']);
    expect(getTrigger().textContent).toContain('Cherry');
  });

  test('selects the first match on Enter', async () => {
    const onValueChange = vi.fn();
    const input = await openSearchableSelect(onValueChange);

    search(input, 'app');
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(onValueChange).toHaveBeenCalledWith('apple');

    // Lets the pending updates settle
    await act(async () => {});
  });

  test('moves between the search field and the options', async () => {
    const input = await openSearchableSelect();

    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(document.activeElement?.textContent).toBe('Apple');

    fireEvent.keyDown(document.activeElement!, { key: 'ArrowUp' });
    expect(document.activeElement).toBe(input);

    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(document.activeElement!, { key: 'a' });
    expect(document.activeElement).toBe(input);
  });

  test('tells when nothing matches', async () => {
    const input = await openSearchableSelect();
    expect(screen.queryByText('No fruit')).toBeNull();

    search(input, 'zzz');
    expect(getMatchingOptions()).toEqual([]);
    expect(screen.queryByText('No fruit')).not.toBeNull();
  });
});
