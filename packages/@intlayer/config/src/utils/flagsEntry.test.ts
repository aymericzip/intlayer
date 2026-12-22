import { describe, expect, it } from 'bun:test';
import {
  FLAGS_ENTRY_DEFINITIONS_START,
  FLAGS_ENTRY_VALUES_END,
  FLAGS_ENTRY_VALUES_START,
  parseFlagsEntryDefinitions,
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

describe('parseFlagsEntryDefinitions', () => {
  it('reads the definitions written after the values', () => {
    const definitions = {
      beta: { rules: [{ kind: 'rollout', percentage: 10, value: true }] },
    } as const;

    expect(
      parseFlagsEntryDefinitions(
        `${createEntry('{ "beta": false }')}\n${FLAGS_ENTRY_DEFINITIONS_START}${JSON.stringify(definitions)}${FLAGS_ENTRY_VALUES_END}`
      )
    ).toEqual(definitions);
  });

  it('returns {} for an entry without definitions, undefined for anything else', () => {
    expect(parseFlagsEntryDefinitions(createEntry('{}'))).toEqual({});
    expect(parseFlagsEntryDefinitions('export default {};\n')).toBeUndefined();
  });
});
