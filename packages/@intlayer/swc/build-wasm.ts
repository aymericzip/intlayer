#!/usr/bin/env bun

/**
 * Compiles every Wasm build of the plugin into `wasm/<name>.wasm`.
 *
 * One build per `swc_core` schema, each named after the oldest Next.js release
 * it serves. The crate at the package root is always the newest; older ones
 * live in `builds/<name>/`. Keep this table, the `exports` of `package.json`
 * and `SWC_PLUGIN_BUILDS` in `next-intlayer` in sync.
 *
 * Usage: bun build-wasm.ts
 */

import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

type WasmBuild = {
  /** Output file name, without extension. */
  name: string;
  /** Crate directory, relative to this package. */
  crateDirectory: string;
};

const WASM_BUILDS: readonly WasmBuild[] = [
  { name: 'next-16.4', crateDirectory: '.' },
  { name: 'next-16.1', crateDirectory: 'builds/next-16.1' },
  { name: 'next-15.2', crateDirectory: 'builds/next-15.2' },
  { name: 'next-14.2', crateDirectory: 'builds/next-14.2' },
];

const packageDirectory = dirname(fileURLToPath(import.meta.url));
const outputDirectory = join(packageDirectory, 'wasm');
mkdirSync(outputDirectory, { recursive: true });

for (const { name, crateDirectory } of WASM_BUILDS) {
  const workingDirectory = join(packageDirectory, crateDirectory);
  const { status } = spawnSync('cargo', ['build-wasip1', '--release'], {
    cwd: workingDirectory,
    stdio: 'inherit',
  });

  if (status !== 0) {
    process.exit(status ?? 1);
  }

  copyFileSync(
    join(
      workingDirectory,
      'target/wasm32-wasip1/release/intlayer_swc_plugin.wasm'
    ),
    join(outputDirectory, `${name}.wasm`)
  );
  console.log(`🦀 wasm/${name}.wasm`);
}
