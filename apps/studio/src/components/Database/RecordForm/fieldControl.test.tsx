// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'bun:test';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { FormControl } from '../utils/formFields';
import { ValueControl } from './FieldControl';
import {
  RecordFormContext,
  type RecordFormContextValue,
} from './RecordFormContext';

vi.mock('react-intlayer', () => ({
  useIntlayer: () => ({ fieldControl: { invalidJson: 'Invalid JSON' } }),
  useLocale: () => ({ locale: 'en' }),
}));
vi.mock('../ReferencePicker', () => ({ ReferencePicker: () => null }));
vi.mock('./TranslatableFieldControl', () => ({
  TranslatableFieldControl: () => null,
}));
vi.mock('./FieldRow', () => ({ FieldRow: () => null }));

const context = { issues: {} } as unknown as RecordFormContextValue;

const createJsonControl = (
  value: unknown,
  onChange: (value: unknown) => void
) => (
  <RecordFormContext.Provider value={context}>
    <ValueControl
      control={{ control: 'json' } as FormControl}
      value={value}
      onChange={onChange}
      path="settings"
      label="settings"
      isLocked={false}
      required={false}
    />
  </RecordFormContext.Provider>
);

const getEditor = () => screen.getByRole('textbox') as HTMLTextAreaElement;

afterEach(cleanup);

describe('JSON control', () => {
  it('writes the parsed text on blur, and keeps an invalid one', () => {
    const onChange = vi.fn();
    render(createJsonControl({ a: 1 }, onChange));

    fireEvent.change(getEditor(), { target: { value: '{"a":' } });
    fireEvent.blur(getEditor());
    expect(onChange).not.toHaveBeenCalled();
    expect(getEditor().value).toBe('{"a":');

    fireEvent.change(getEditor(), { target: { value: '{"a":2}' } });
    fireEvent.blur(getEditor());
    expect(onChange).toHaveBeenCalledWith({ a: 2 });
  });

  it('follows a value changed from outside the input', () => {
    const onChange = vi.fn();
    const { rerender } = render(createJsonControl({ a: 2 }, onChange));

    rerender(createJsonControl({ a: 1 }, onChange));
    fireEvent.blur(getEditor());

    expect(onChange).toHaveBeenCalledWith({ a: 1 });
  });
});
