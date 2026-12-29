import { describe, expect, it } from 'bun:test';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { type OutputChunk, rolldown } from 'rolldown';

/** Budget of the browser entry (spec §9.5). */
const BROWSER_BUDGET_BYTES = 3 * 1024;
/** Budget once Live Content is on: reads also go through `intlayer live`. */
const LIVE_BROWSER_BUDGET_BYTES = 3.25 * 1024;
/** Code of `db.batch()` in the adapter: the write path. */
const BATCH_ROUTE_MARKER = 'routesPrefix}/batch';
/** Strings that must never reach the browser (spec §13). */
const FORBIDDEN_STRINGS = ['zod', 'clientSecret', 'getConfiguration'];

const browserEntry = fileURLToPath(
  new URL('./index.browser.ts', import.meta.url)
);

const tableEntry = fileURLToPath(
  new URL('./table/index.browser.ts', import.meta.url)
);

/** Chunks of an application importing `@intlayer/db` in the browser. */
const bundleBrowserApplication = async (
  applicationCode: string,
  {
    hasFlagContent = false,
    hasLiveContent = false,
  }: { hasFlagContent?: boolean; hasLiveContent?: boolean } = {}
): Promise<{ eager: OutputChunk[]; lazy: OutputChunk[] }> => {
  const bundle = await rolldown({
    input: 'virtual:application',
    // What `intlayer build` defines for a project without content experiments
    transform: {
      define: {
        ...(!hasFlagContent && {
          'process.env.INTLAYER_FLAG_CONTENT': '"false"',
        }),
        ...(!hasLiveContent && {
          'process.env.INTLAYER_LIVE_SYNC': '"false"',
        }),
      },
    },
    // Generated config and the token client of `@intlayer/api` are counted
    // with the application, as in the spec
    external: ['@intlayer/config/built', '@intlayer/api/public'],
    resolve: { conditionNames: ['browser', 'import'] },
    logLevel: 'silent',
    plugins: [
      {
        name: 'virtual-application',
        resolveId: (id) => (id === 'virtual:application' ? id : null),
        load: (id) =>
          id === 'virtual:application'
            ? applicationCode
                .replace("'@intlayer/db/table'", JSON.stringify(tableEntry))
                .replace("'@intlayer/db'", JSON.stringify(browserEntry))
            : null,
      },
    ],
  });
  const { output } = await bundle.generate({ format: 'esm', minify: true });
  await bundle.close();

  const chunks = output.filter(
    (file): file is OutputChunk => file.type === 'chunk'
  );
  const entryChunk = chunks.find((chunk) => chunk.isEntry)!;
  const eagerFileNames = new Set([entryChunk.fileName, ...entryChunk.imports]);

  return {
    eager: chunks.filter((chunk) => eagerFileNames.has(chunk.fileName)),
    lazy: chunks.filter((chunk) => !eagerFileNames.has(chunk.fileName)),
  };
};

const gzipSize = (chunks: OutputChunk[]): number =>
  chunks.reduce(
    (total, chunk) => total + gzipSync(chunk.code, { level: 9 }).length,
    0
  );

describe('browser bundle', () => {
  it('fits the budget with reads only, without write code or secrets', async () => {
    const { eager, lazy } = await bundleBrowserApplication(
      `import { createDB } from '@intlayer/db';
export const db = createDB();`
    );
    const code = eager.map((chunk) => chunk.code).join('\n');

    expect(lazy).toEqual([]);
    expect(gzipSize(eager)).toBeLessThanOrEqual(BROWSER_BUDGET_BYTES);
    expect(code).not.toContain(BATCH_ROUTE_MARKER);
    for (const forbidden of FORBIDDEN_STRINGS) {
      expect(code).not.toContain(forbidden);
    }
  }, 30_000);

  it('adds the reads of intlayer live only with Live Content', async () => {
    const applicationCode = `import { createDB } from '@intlayer/db';
export const db = createDB();`;
    const [withoutLive, withLive] = await Promise.all([
      bundleBrowserApplication(applicationCode),
      bundleBrowserApplication(applicationCode, { hasLiveContent: true }),
    ]);

    expect(withoutLive.eager[0]?.code).not.toContain('X-Intlayer-Database');
    expect(withLive.eager[0]?.code).toContain('X-Intlayer-Database');
    expect(gzipSize(withLive.eager)).toBeLessThanOrEqual(
      LIVE_BROWSER_BUDGET_BYTES
    );
  }, 30_000);

  it('loads the flags lazily when an experiment drives a table', async () => {
    const { eager, lazy } = await bundleBrowserApplication(
      `import { createDB } from '@intlayer/db';
export const db = createDB();`,
      { hasFlagContent: true }
    );

    expect(gzipSize(eager)).toBeLessThanOrEqual(BROWSER_BUDGET_BYTES);
    expect(lazy.map((chunk) => chunk.code).join('\n')).toContain(
      'getVisitorTableFlagVariant'
    );
  }, 30_000);

  it('drops an unused query or mutation with its handler', async () => {
    const handlerMarker = 'handler-of-an-unused-mutation';
    const { eager } = await bundleBrowserApplication(
      `import { mutation, query } from '@intlayer/db';
const unusedMutation = mutation({
  key: 'cartLine',
  validation: {},
  handler: async () => '${handlerMarker}',
});
const unusedQuery = query({
  key: 'cartLine',
  validation: {},
  handler: async () => '${handlerMarker}',
});
export const usedValue = 1;`
    );
    const code = eager.map((chunk) => chunk.code).join('\n');

    expect(code).not.toContain(handlerMarker);
    expect(code).not.toContain('SERVER_ONLY');
  }, 30_000);

  it('stays the same size whatever the number of tables and functions', async () => {
    const getApplicationCode = (tableNames: string[]) =>
      `import { createDatabaseExport } from '@intlayer/db/table';
${tableNames.map((name) => `const ${name} = /* @__PURE__ */ createDatabaseExport('${name}', true);`).join('\n')}
export const addToCart = () => table0.addToCart({});`;
    const tableNames = Array.from(
      { length: 50 },
      (_, index) => `table${index}`
    );
    const [one, fifty] = await Promise.all([
      bundleBrowserApplication(getApplicationCode(['table0']), {
        hasLiveContent: true,
      }),
      bundleBrowserApplication(getApplicationCode(tableNames), {
        hasLiveContent: true,
      }),
    ]);
    const code = [...fifty.eager, ...fifty.lazy]
      .map((chunk) => chunk.code)
      .join('\n');

    expect(gzipSize(fifty.eager)).toBe(gzipSize(one.eager));
    // The browser build never imports the functions
    expect(code).not.toContain('@intlayer/entry/db-functions');
    expect(code).toContain('/_intlayer');
  }, 30_000);

  it('loads the write path of an end user lazily', async () => {
    const { eager, lazy } = await bundleBrowserApplication(
      `import { createDB, createEndUserAuth } from '@intlayer/db';
export const db = createDB({
  auth: createEndUserAuth({ getToken: () => null }),
});`
    );

    expect(eager.map((chunk) => chunk.code).join('\n')).not.toContain(
      BATCH_ROUTE_MARKER
    );
    expect(lazy.map((chunk) => chunk.code).join('\n')).toContain(
      BATCH_ROUTE_MARKER
    );
  }, 30_000);
});
