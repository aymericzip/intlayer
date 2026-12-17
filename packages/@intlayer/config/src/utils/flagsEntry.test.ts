import { describe, expect, it } from 'vitest';
import {
  FLAGS_ENTRY_VALUES_END,
  FLAGS_ENTRY_VALUES_START,
  parseFlagsEntryValues,
} from './flagsEntry';

const createEntry = (valuesLiteral: string) =>
  `${FLAGS_ENTRY_VALUES_START}${valuesLiteral}${FLAGS_ENTRY_VALUES_END}\nexport default flags;\n`;

describe('parseFlagsEntryValues', () => {
  it('reads the values of an entry, line separators and semicolons included', () => {
    const values = { beta: true, layout: 'a;\u2028b' };

    expect(
      parseFlagsEntryValues(createEntry(JSON.stringify(values, null, 2)))
    ).toEqual(values);
  });

  it('returns undefined for anything else', () => {
    expect(parseFlagsEntryValues('export default {};\n')).toBeUndefined();
    expect(
      parseFlagsEntryValues(`${FLAGS_ENTRY_VALUES_START}{ "beta": `)
    ).toBeUndefined();
    expect(parseFlagsEntryValues(createEntry('[true]'))).toBeUndefined();
  });
});
