import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { detectConfiguredSkills } from './detectConfiguredSkills';

describe('detectConfiguredSkills', () => {
  let projectRoot: string;

  beforeEach(() => {
    projectRoot = mkdtempSync(join(tmpdir(), 'intlayer-configured-skills-'));
  });

  afterEach(() => {
    rmSync(projectRoot, { recursive: true, force: true });
  });

  const writeConfiguration = (fileName: string, content: string): void =>
    writeFileSync(join(projectRoot, fileName), content);

  it('returns nothing without a configuration file', () => {
    expect(detectConfiguredSkills(projectRoot)).toEqual([]);
  });

  it('detects the sections of a TypeScript configuration', () => {
    writeConfiguration(
      'intlayer.config.ts',
      `import type { IntlayerConfig } from 'intlayer';
const config: IntlayerConfig = {
  flags: { checkout: { type: 'boolean' } },
  experiments: {},
  'liveContent': { enabled: true },
};
export default config;`
    );

    expect(detectConfiguredSkills(projectRoot)).toEqual([
      'FeatureFlags',
      'AbTesting',
      'LiveContent',
    ]);
  });

  it('detects a project connected to Studio', () => {
    writeConfiguration(
      'intlayer.config.js',
      'export default { auth: { clientId: process.env.INTLAYER_CLIENT_ID } };'
    );

    expect(detectConfiguredSkills(projectRoot)).toEqual(['RemoteContent']);
  });

  it('ignores the sections every new configuration declares', () => {
    writeConfiguration(
      'intlayer.config.ts',
      readFileSync(join(__dirname, '../initConfig/templates/ts.txt'), 'utf-8')
    );

    expect(detectConfiguredSkills(projectRoot)).toEqual([]);
  });

  it('ignores commented and nested sections', () => {
    writeConfiguration(
      'intlayer.config.mjs',
      `export default {
  // flags: {},
  build: { experiments: {} },
};`
    );

    expect(detectConfiguredSkills(projectRoot)).toEqual([]);
  });

  it('reads a JSON configuration', () => {
    writeConfiguration('intlayer.config.json', '{ "schemas": {} }');

    expect(detectConfiguredSkills(projectRoot)).toEqual(['Database']);
  });

  it('returns nothing when the configuration cannot be parsed', () => {
    writeConfiguration('intlayer.config.ts', 'export default { flags: ');

    expect(detectConfiguredSkills(projectRoot)).toEqual([]);
  });
});
