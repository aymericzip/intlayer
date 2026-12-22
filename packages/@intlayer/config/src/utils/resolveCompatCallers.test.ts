import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  type CallerDescriptor,
  I18NEXT_CALLERS,
  LINGUI_CALLERS,
  NGX_TRANSLATE_BUILD_CALLERS,
  REACT_I18NEXT_CALLERS,
} from '../callers';
import { resolveCompatCallers } from './resolveCompatCallers';

describe('resolveCompatCallers', () => {
  let projectDir: string;

  const installPackage = (packageName: string) => {
    const packageDir = join(projectDir, 'node_modules', packageName);
    mkdirSync(packageDir, { recursive: true });
    writeFileSync(
      join(packageDir, 'package.json'),
      JSON.stringify({ name: packageName, version: '0.0.0' })
    );
  };

  beforeEach(() => {
    projectDir = mkdtempSync(join(tmpdir(), 'intlayer-compat-callers-'));
    writeFileSync(join(projectDir, 'package.json'), '{}');
  });

  afterEach(() => {
    rmSync(projectDir, { recursive: true, force: true });
  });

  it('returns no caller without a compat adapter', () => {
    expect(resolveCompatCallers(undefined, projectDir)).toEqual([]);
  });

  it('returns the callers of the installed adapters', () => {
    installPackage('@intlayer/lingui');

    expect(resolveCompatCallers(undefined, projectDir)).toEqual(LINGUI_CALLERS);
  });

  it('includes the callers of the adapters an adapter is built on', () => {
    installPackage('@intlayer/react-i18next');

    expect(resolveCompatCallers(undefined, projectDir)).toEqual([
      ...REACT_I18NEXT_CALLERS,
      ...I18NEXT_CALLERS,
    ]);
  });

  it('keeps whole the dictionaries ngx-translate templates may read', () => {
    installPackage('@intlayer/ngx-translate');

    expect(resolveCompatCallers(undefined, projectDir)).toEqual(
      NGX_TRANSLATE_BUILD_CALLERS
    );
  });

  it('keeps a caller once when several adapters bring it', () => {
    installPackage('@intlayer/i18next');
    installPackage('@intlayer/react-i18next');
    installPackage('@intlayer/next-i18next');

    const callers = resolveCompatCallers(I18NEXT_CALLERS, projectDir);
    const callerIds = callers.map(
      ({ library, callerName }) => `${library}:${callerName}`
    );

    expect(new Set(callerIds).size).toBe(callerIds.length);
  });

  it('prefers the explicit descriptor of a caller', () => {
    installPackage('@intlayer/lingui');

    const [firstCaller] = LINGUI_CALLERS;
    const customCaller = {
      ...firstCaller,
      translationFunction: 'all',
    } as CallerDescriptor;

    const callers = resolveCompatCallers([customCaller], projectDir);

    expect(callers).toHaveLength(LINGUI_CALLERS.length);
    expect(callers[0]).toBe(customCaller);
  });
});
