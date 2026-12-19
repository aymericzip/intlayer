import { describe, expect, it, vi } from 'bun:test';
import { fileURLToPath } from 'node:url';
import { normalizePath } from '@intlayer/config/utils';
import type { Plugin } from 'vite';
import {
  type LinkedModule,
  linkPartialDeclarationsPlugin,
  type PartialDeclarationLinker,
} from './linkPartialDeclarations';

type TransformHandler = (
  code: string,
  id: string
) => Promise<LinkedModule | null>;

const PACKAGE_DIRECTORY = normalizePath(
  fileURLToPath(new URL('../../', import.meta.url))
);
const PACKAGE_MODULE = `${PACKAGE_DIRECTORY}dist/esm/translatePipe.mjs`;
const DECLARING_CODE =
  'static ɵpipe = i0.ɵɵngDeclarePipe({ ngImport: i0, name: "translate" });';
const LINKED_MODULE: LinkedModule = {
  code: 'static ɵpipe = i0.ɵɵdefinePipe({ name: "translate" });',
};

/** Builds the plugin around a fake linker, with the given Vite root. */
const setUpPlugin = (projectRoot = '/app') => {
  const link = vi.fn<PartialDeclarationLinker>(async () => LINKED_MODULE);
  const loadLinker = vi.fn(async () => link);
  const plugin: Plugin = linkPartialDeclarationsPlugin(loadLinker);

  (plugin.configResolved as (config: { root: string }) => void)({
    root: projectRoot,
  });

  const transform = (plugin.transform as { handler: TransformHandler }).handler;

  return { link, loadLinker, transform };
};

describe('linkPartialDeclarationsPlugin', () => {
  it('links the partial declarations of the package modules', async () => {
    const { link, transform } = setUpPlugin();

    await expect(transform(DECLARING_CODE, PACKAGE_MODULE)).resolves.toBe(
      LINKED_MODULE
    );
    expect(link).toHaveBeenCalledWith(DECLARING_CODE, PACKAGE_MODULE);
  });

  it('drops the query of the module id', async () => {
    const { link, transform } = setUpPlugin();

    await transform(DECLARING_CODE, `${PACKAGE_MODULE}?v=1a2b3c`);

    expect(link).toHaveBeenCalledWith(DECLARING_CODE, PACKAGE_MODULE);
  });

  it('leaves the modules of other packages to their own tooling', async () => {
    const { loadLinker, transform } = setUpPlugin();

    await expect(
      transform(DECLARING_CODE, '/app/node_modules/@angular/core/core.mjs')
    ).resolves.toBeNull();
    expect(loadLinker).not.toHaveBeenCalled();
  });

  it('skips package modules without partial declarations', async () => {
    const { loadLinker, transform } = setUpPlugin();

    await expect(
      transform('export const equals = () => true;', PACKAGE_MODULE)
    ).resolves.toBeNull();
    expect(loadLinker).not.toHaveBeenCalled();
  });

  it('loads the linker once, from the Vite root', async () => {
    const { loadLinker, transform } = setUpPlugin('/workspace/app');

    await transform(DECLARING_CODE, PACKAGE_MODULE);
    await transform(DECLARING_CODE, PACKAGE_MODULE);

    expect(loadLinker).toHaveBeenCalledTimes(1);
    expect(loadLinker).toHaveBeenCalledWith('/workspace/app');
  });
});
