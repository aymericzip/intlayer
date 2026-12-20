import { describe, expect, it } from 'bun:test';
import { getDictionary } from 'intlayer';
import translateDashboard from '../../Dashboard/TranslateDashboard/index.content';
import experiments from '../../Experiments/experiments.content';
import importModal from './importRecordsModal.content';

describe('dashboard count labels', () => {
  it('uses the English plural forms for imports and rules', () => {
    const { title } = getDictionary(importModal, 'en');
    const { flagRules } = getDictionary(experiments, 'en');
    expect([0, 1, 2].map((count) => title(count))).toEqual([
      'Import 0 records',
      'Import 1 record',
      'Import 2 records',
    ]);
    expect([1, 2].map((count) => flagRules.ruleCount(count))).toEqual([
      '1 rule',
      '2 rules',
    ]);
  });
  it('counts the modified dictionaries', () => {
    const { modifiedCount } = getDictionary(translateDashboard, 'en');
    expect([1, 2].map((count) => modifiedCount(count))).toEqual([
      '1 dictionary modified',
      '2 dictionaries modified',
    ]);
  });
  it('uses the selected locale for singular and plural labels', () => {
    const { title } = getDictionary(importModal, 'fr');
    const { flagRules } = getDictionary(experiments, 'fr');
    expect(title(1)).toBe('Importer 1 enregistrement');
    expect(title(2)).toBe('Importer 2 enregistrements');
    expect(flagRules.ruleCount(1)).toBe('1 règle');
    expect(flagRules.ruleCount(2)).toBe('2 règles');
  });
});
