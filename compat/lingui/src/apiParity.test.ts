import { describe, expect, it, vi } from 'bun:test';
import { createRequire } from 'node:module';
import { resolve, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
// @vitest-environment node
import * as upstreamCore from '@lingui/core';
import * as upstreamCoreMacro from '@lingui/core/macro';
import * as upstreamRuntime from '@lingui/core/runtime-macro';
import * as upstreamReact from '@lingui/react';
import * as upstreamReactMacro from '@lingui/react/macro';
import * as upstreamServer from '@lingui/react/server';
import {
  getExportDifferences,
  getMemberDifferences,
} from '@utils/compat-api-parity';
import * as compatCoreMacro from './core-macro';
import * as compat from './index';
import * as compatRsc from './index-rsc';
import * as compatReactMacro from './react-macro';
import * as compatRuntime from './runtime-macro';
import * as compatServer from './server';

vi.mock('@intlayer/dictionaries-entry', () => ({
  getDictionaries: () => ({}),
}));

const reactDirectory = dirname(
  createRequire(import.meta.url).resolve('@lingui/react/package.json')
);
const upstreamRsc = await import(
  pathToFileURL(resolve(reactDirectory, 'dist/index-rsc.mjs')).href
);
const ENTRY_POINTS = [
  ['@lingui/core', upstreamCore, compat],
  ['@lingui/core/macro', upstreamCoreMacro, compatCoreMacro],
  ['@lingui/core/runtime-macro', upstreamRuntime, compatRuntime],
  ['@lingui/react', upstreamReact, compat],
  ['@lingui/react (react-server)', upstreamRsc, compatRsc],
  ['@lingui/react/server', upstreamServer, compatServer],
  ['@lingui/react/macro', upstreamReactMacro, compatReactMacro],
] as const;

describe('@intlayer/lingui API parity', () => {
  it.each(ENTRY_POINTS)(
    'matches %s',
    (_subpath, upstreamModule, compatModule) => {
      expect(getExportDifferences(upstreamModule, compatModule)).toEqual([]);
    }
  );

  it.each([
    [upstreamCoreMacro, compatCoreMacro],
    [upstreamReactMacro, compatReactMacro],
  ])('preserves the Babel macro default', (upstreamModule, compatModule) => {
    expect(typeof compatModule.default).toBe('function');
    expect(compatModule.default).toBe(Reflect.get(upstreamModule, 'default'));
  });

  it.each(['core', 'react'] as const)(
    'matches %s macro diagnostics in Node and the browser',
    async (kind) => {
      const upstreamCall =
        kind === 'core' ? upstreamCoreMacro.msg : upstreamReactMacro.Trans;
      const compatCall =
        kind === 'core' ? compatCoreMacro.msg : compatReactMacro.Trans;
      const message = (call: () => unknown) => {
        try {
          call();
        } catch (error) {
          return (error as Error).message;
        }
        throw new Error('Expected uncompiled macro to throw');
      };
      const expected = message(() =>
        Reflect.apply(upstreamCall, undefined, [])
      );
      expect(message(() => Reflect.apply(compatCall, undefined, []))).toBe(
        expected
      );
      const browserEntry =
        kind === 'core'
          ? () => import('./core-macro/browser')
          : () => import('./react-macro/browser');
      await expect(browserEntry()).rejects.toThrow(expected);
    }
  );

  it('gives setupI18n() instances every upstream I18n member', () => {
    expect(
      getMemberDifferences(
        upstreamCore.setupI18n({ locale: 'en' }),
        compat.setupI18n({ locale: 'en' })
      )
    ).toEqual([]);
  });

  it('gives the i18n singleton every upstream I18n member', () => {
    expect(getMemberDifferences(upstreamCore.i18n, compat.i18n)).toEqual([]);
  });
});
