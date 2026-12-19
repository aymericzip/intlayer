import { describe, expect, it } from 'bun:test';
import intlayerDynamicEntryLoader from './dynamicEntryLoader';

const generatedEntry = `const content = {
  'en': () => import('./json/landing/en.json').then(m => m.default)
};

export default content;
`;

const runLoader = (resourcePath: string, source: string): string =>
  intlayerDynamicEntryLoader.call(
    {
      resourcePath,
      getOptions: () => ({
        runtimePath:
          '/app/node_modules/react-intlayer/dist/esm/client/dynamicEntry.mjs',
      }),
    },
    source
  );

describe('intlayerDynamicEntryLoader', () => {
  it('awaits the runtime, imported relative to the entry point', () => {
    const code = runLoader(
      '/app/.intlayer/dynamic_dictionary/landing.mjs',
      generatedEntry
    );

    expect(code).toContain(
      'from "../../node_modules/react-intlayer/dist/esm/client/dynamicEntry.mjs";'
    );
    expect(code).toContain(
      'await __intlayerAwaitDynamicEntry(content, "landing");'
    );
  });

  it('leaves a file outside the entry layout untouched', () => {
    expect(runLoader('/app/.intlayer/dynamic_dictionary/json', 'x')).toBe('x');
  });

  it('leaves an entry of unexpected shape untouched', () => {
    const source = 'export default {};';

    expect(
      runLoader('/app/.intlayer/dynamic_dictionary/landing.mjs', source)
    ).toBe(source);
  });
});
