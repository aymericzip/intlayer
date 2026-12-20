import { describe, expect, it } from 'bun:test';
import {
  createInsertionVariableNamer,
  getExpressionVariableName,
} from './insertionVariables';

describe('getExpressionVariableName', () => {
  it.each([
    ['count', 'count'],
    ['user.name', 'name'],
    ['user?.profile!', 'profile'],
    ['items[0]', 'items'],
    ['formatDate(at)', 'formatDate'],
    ['user.getName(a.b, "c")', 'getName'],
    ['count + 1', 'value'],
    ['isOpen ? "Close" : "Open"', 'value'],
    ['42', 'value'],
    ['`text`', 'value'],
  ])('names `%s` %s', (expressionCode, variableName) => {
    expect(getExpressionVariableName(expressionCode)).toBe(variableName);
  });
});

describe('createInsertionVariableNamer', () => {
  it('numbers distinct expressions of the same name', () => {
    const getName = createInsertionVariableNamer();

    expect(['from.name', 'to.name', 'from.name'].map(getName)).toEqual([
      'name',
      'name2',
      'name',
    ]);
  });

  it('never shares the variable of a call', () => {
    const getName = createInsertionVariableNamer();

    expect(['roll()', 'roll()'].map(getName)).toEqual(['roll', 'roll2']);
  });
});
