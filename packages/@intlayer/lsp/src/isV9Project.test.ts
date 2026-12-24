import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { getConfiguration } from '@intlayer/config/node';
import { isV9Project } from './isV9Project';

describe('isV9Project', () => {
  let baseDir = '';

  /** Writes a project, and tells whether it is a v9 one. */
  const isV9 = (
    configuration: Record<string, unknown>,
    version?: string
  ): boolean => {
    writeFileSync(
      join(baseDir, 'intlayer.config.json'),
      JSON.stringify(configuration)
    );

    if (version) {
      const packageDir = join(baseDir, 'node_modules/intlayer');

      mkdirSync(packageDir, { recursive: true });
      writeFileSync(
        join(packageDir, 'package.json'),
        JSON.stringify({ name: 'intlayer', version })
      );
    }

    return isV9Project(getConfiguration({ baseDir }));
  };

  beforeEach(() => {
    baseDir = mkdtempSync(join(tmpdir(), 'intlayer-lsp-v9-project-'));
    writeFileSync(join(baseDir, 'package.json'), '{}');
  });

  afterEach(() => rmSync(baseDir, { recursive: true, force: true }));

  it('detects packages older than v10', () => {
    expect(isV9({}, '9.9.3')).toBe(true);
  });

  it('detects a v9 configuration with v10 packages', () => {
    expect(isV9({ content: { contentDir: ['src'] } }, '10.0.0')).toBe(true);
  });

  it('takes v10 packages and configuration as current', () => {
    expect(isV9({}, '10.0.0-canary.1')).toBe(false);
  });

  it('takes a project without packages as current', () => {
    expect(isV9({})).toBe(false);
  });
});
