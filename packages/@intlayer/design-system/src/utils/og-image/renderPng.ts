import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { initWasm, Resvg } from '@resvg/resvg-wasm';

type RenderedImage = ReturnType<InstanceType<typeof Resvg>['render']>;

let resvgReady: Promise<void> | null = null;

/**
 * Loads the resvg WebAssembly binary once. The package ships it as a plain
 * file, so it is read from wherever the package resolves to at runtime — the
 * local `node_modules` in dev, the traced copy under `.output/server` in prod.
 */
const ensureResvg = (): Promise<void> => {
  if (!resvgReady) {
    resvgReady = (async () => {
      const require = createRequire(import.meta.url);
      const wasmPath = require.resolve('@resvg/resvg-wasm/index_bg.wasm');
      await initWasm(readFile(wasmPath));
    })().catch((error: unknown) => {
      // A failed load must not be memoised, or every render fails forever.
      resvgReady = null;
      throw error;
    });
  }
  return resvgReady;
};

/** Renders `svg` at `width` and hands the image to `read`, then frees it. */
export const withRenderedSvg = async <Result>(
  svg: string,
  width: number,
  read: (image: RenderedImage) => Result
): Promise<Result> => {
  await ensureResvg();
  const renderer = new Resvg(svg, { fitTo: { mode: 'width', value: width } });
  try {
    const image = renderer.render();
    try {
      return read(image);
    } finally {
      image.free();
    }
  } finally {
    renderer.free();
  }
};

/** Renders `svg` to a PNG buffer of the given width. */
export const renderPng = (svg: string, width: number): Promise<ArrayBuffer> =>
  withRenderedSvg(svg, width, (image) => {
    const bytes = image.asPng();
    return bytes.buffer.slice(
      bytes.byteOffset,
      bytes.byteOffset + bytes.byteLength
    ) as ArrayBuffer;
  });
