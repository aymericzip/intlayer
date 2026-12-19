import { describe, expect, it } from 'bun:test';
import { getFallbackFieldPaths } from './projectUsage';

describe('getFallbackFieldPaths', () => {
  it('marks a declared path and its parents', () => {
    expect(
      getFallbackFieldPaths(
        ['actions', 'actions.save', 'actions.delete'],
        new Set(['actions.save'])
      )
    ).toEqual(new Set(['actions', 'actions.save']));
  });

  it('lands on a leaf field holding the rest of the path', () => {
    expect(
      getFallbackFieldPaths(['actions'], new Set(['actions.save']))
    ).toEqual(new Set(['actions']));
  });

  it('ignores a path the declaration does not hold', () => {
    expect(
      getFallbackFieldPaths(
        ['actions', 'actions.delete', 'title'],
        new Set(['actions.save', 'footer'])
      )
    ).toEqual(new Set());
  });

  it('returns nothing without unresolved reads', () => {
    expect(getFallbackFieldPaths(['title'], new Set())).toEqual(new Set());
  });
});
