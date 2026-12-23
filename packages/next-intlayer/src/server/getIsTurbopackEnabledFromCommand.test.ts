// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { getIsTurbopackEnabledFromCommand } from './withIntlayer';

describe('getIsTurbopackEnabledFromCommand', () => {
  const originalArgv = process.argv;

  /** A command run without the CLI flags and outside an npm script. */
  beforeEach(() => {
    process.argv = ['node', 'next.config.ts'];
    vi.stubEnv('TURBOPACK', '');
    vi.stubEnv('npm_lifecycle_script', '');
  });

  afterEach(() => {
    process.argv = originalArgv;
    vi.unstubAllEnvs();
  });

  it('follows the TURBOPACK variable set by the Next.js CLI', () => {
    vi.stubEnv('TURBOPACK', '1');

    expect(getIsTurbopackEnabledFromCommand(false)).toBe(true);
  });

  it('reads the default Turbopack of Next.js 16 from TURBOPACK=auto', () => {
    vi.stubEnv('TURBOPACK', 'auto');

    expect(getIsTurbopackEnabledFromCommand(true)).toBe(true);
  });

  it('detects `next build --turbopack` run outside an npm script', () => {
    process.argv = ['node', 'next', 'build', '--turbopack'];

    expect(getIsTurbopackEnabledFromCommand(false)).toBe(true);
  });

  it('detects `next build --webpack` run outside an npm script', () => {
    process.argv = ['node', 'next', 'build', '--webpack'];

    expect(getIsTurbopackEnabledFromCommand(true)).toBe(false);
  });

  it('keeps webpack by default before Next.js 16', () => {
    vi.stubEnv('npm_lifecycle_script', 'next build');

    expect(getIsTurbopackEnabledFromCommand(false)).toBe(false);
  });

  it('keeps Turbopack by default on Next.js 16', () => {
    vi.stubEnv('npm_lifecycle_script', 'next build');

    expect(getIsTurbopackEnabledFromCommand(true)).toBe(true);
  });

  it('reads the flags of the npm script', () => {
    vi.stubEnv('npm_lifecycle_script', 'next dev --turbopack');

    expect(getIsTurbopackEnabledFromCommand(false)).toBe(true);

    vi.stubEnv('npm_lifecycle_script', 'next build --webpack');

    expect(getIsTurbopackEnabledFromCommand(true)).toBe(false);
  });
});
