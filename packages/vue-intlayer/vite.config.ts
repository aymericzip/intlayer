import { extname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import vue from '@vitejs/plugin-vue';
import fg from 'fast-glob';
import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';
import packageJson from './package.json' with { type: 'json' };

const entry: Record<string, string> = Object.fromEntries(
  fg
    .sync('src/**/*.{ts,tsx,js,jsx,mjs,cjs,vue}', {
      ignore: [
        'src/**/*.{stories,test,specs}.{json,ts,tsx,js,jsx,mjs,cjs,vue}',
      ],
    })
    .map((file) => [
      // The name of the entry point
      // lib/nested/foo.ts becomes nested/foo
      relative('src', file.slice(0, file.length - extname(file).length)),
      // The absolute path to the entry file
      // lib/nested/foo.ts becomes /project/lib/nested/foo.ts
      fileURLToPath(new URL(file, import.meta.url)),
    ])
);

const external: string[] = [
  ...Object.keys(packageJson.dependencies),
  ...Object.keys(packageJson.peerDependencies),
  // Optional packages (e.g. `@intlayer/analytics`) must stay external so they
  // are resolved from the consumer's install instead of being inlined.
  ...Object.keys(packageJson.optionalDependencies),
  ...Object.keys(packageJson.devDependencies),
  'vue',
  'vue/runtime-core',
  '@vue/shared',
  '@vue/server-renderer',
];

const globals = {
  vue: 'Vue',
};

export default defineConfig({
  resolve: {
    // **DEDUPE** Vue so that all imports of "vue" in your lib
    // and in the consumer app resolve to the same copy.
    dedupe: ['vue'],
    extensions: [
      '.mjs',
      '.js',
      '.ts',
      '.jsx',
      '.tsx',
      '.json',
      '.vue', // enable resolving imports like './UI/ContentSelector.vue' :contentReference[oaicite:1]{index=1}:contentReference[oaicite:2]{index=2}
    ],
  },

  plugins: [
    vue(),
    dts({
      entryRoot: 'src',
      exclude: ['**/*.stories.*', '**/*.test.*'],
      outDirs: 'dist/types',
      beforeWriteFile: (filePath, content) => ({
        filePath: filePath.replace('/dist/types/src/', '/dist/types/'),
        content,
      }),
    }),
  ],
  build: {
    emptyOutDir: false,
    copyPublicDir: false,
    sourcemap: false,
    manifest: false,
    // Libraries ship readable code; the consuming app's bundler minifies.
    minify: false,
    lib: {
      entry,
      name: 'VueIntlayer',
    },
    rolldownOptions: {
      // external,
      external: (id) => {
        return (
          // Node built-ins (used by `./compiler`) must never be stubbed.
          id.startsWith('node:') ||
          external.some((pkg) => id === pkg || id.startsWith(`${pkg}/`)) ||
          id.startsWith('vue')
        );
      },
      output: [
        {
          format: 'es',
          entryFileNames: ({ name }) => `esm/${name}.mjs`,
          globals,
          exports: 'named',
        },
        {
          format: 'cjs',
          entryFileNames: ({ name }) => `cjs/${name}.cjs`,
          globals,
          exports: 'named',
        },
      ],
    },
  },
});
