import { readFileSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { getOptions } from '@utils/tsdown-config';
import { defineConfig } from 'tsdown';

const angularBuildDirectory = dirname(
  createRequire(import.meta.url).resolve('@angular/build/package.json')
);

/** Path of the option schema of an Angular builder. */
const getAngularBuilderSchemaPath = (builderName: string): string =>
  join(angularBuildDirectory, 'src', 'builders', builderName, 'schema.json');

/** Directory the schema of an Intlayer builder ships in. */
const getIntlayerBuilderSchemaDirectory = (builderName: string): string =>
  join('dist', 'builders', builderName);

/**
 * Ships Angular's own option schema with an Intlayer builder, so the Angular
 * CLI accepts the same `angular.json` options and command-line flags.
 */
const copyAngularBuilderSchema = (builderName: string) => ({
  from: getAngularBuilderSchemaPath(builderName),
  to: getIntlayerBuilderSchemaDirectory(builderName),
});

/** Schema of the `plugins` option the Intlayer application builder adds. */
const PLUGINS_OPTION_SCHEMA = {
  type: 'array',
  description:
    'esbuild plugins to register next to the Intlayer plugin. Each entry is a file path, relative to the workspace root, or a package specifier. Its default export is a plugin, an array of plugins, or a function returning them, called with the builder options and target. Use an object entry to pass options to that function, as its first argument.',
  items: {
    oneOf: [
      { type: 'string' },
      {
        type: 'object',
        properties: {
          path: { type: 'string' },
          options: { type: 'object' },
        },
        required: ['path'],
        additionalProperties: false,
      },
    ],
  },
};

/** Writes Angular's application schema with the `plugins` option. */
const writeApplicationSchema = async (): Promise<void> => {
  const schema = JSON.parse(
    readFileSync(getAngularBuilderSchemaPath('application'), 'utf-8')
  );
  schema.properties.plugins = PLUGINS_OPTION_SCHEMA;

  const schemaDirectory = getIntlayerBuilderSchemaDirectory('application');
  await mkdir(schemaDirectory, { recursive: true });
  await writeFile(
    join(schemaDirectory, 'schema.json'),
    `${JSON.stringify(schema, null, 2)}\n`
  );
};

export default defineConfig(
  getOptions({
    cjs: {
      copy: [
        copyAngularBuilderSchema('dev-server'),
        copyAngularBuilderSchema('unit-test'),
      ],
      hooks: { 'build:done': writeApplicationSchema },
    },
  })
);
