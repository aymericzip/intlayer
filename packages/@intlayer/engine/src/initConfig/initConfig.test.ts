import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { listV9ConfigurationKeys } from '@intlayer/config/node';

/** Evaluates a template of configuration file, without its imports. */
const evaluateTemplate = (extension: string): unknown => {
  const code = readFileSync(
    join(import.meta.dirname, `templates/${extension}.txt`),
    'utf8'
  )
    .replace(/^(import|const \{ Locales \}) .*$/gm, '')
    .replace(': IntlayerConfig', '')
    .replace(/^(export default|module\.exports =) config;/m, 'return config;');

  return new Function('Locales', code)({ ENGLISH: 'en' });
};

describe('configuration templates', () => {
  it.each(['ts', 'mjs', 'cjs'])(
    'has no v9 option, which the next command would refuse (%s)',
    (extension) => {
      const configuration = evaluateTemplate(extension);

      expect(configuration).toHaveProperty('compiler.enabled', false);
      expect(listV9ConfigurationKeys(configuration)).toEqual([]);
    }
  );

  it('has no v9 option (json)', () => {
    const template = readFileSync(
      join(import.meta.dirname, 'templates/json.txt'),
      'utf8'
    );
    const configuration = new Function(`return ${template}`)();

    expect(listV9ConfigurationKeys(configuration)).toEqual([]);
  });
});
