import { afterAll, describe, expect, it } from 'bun:test';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { nextNavigation } from '@intlayer/config/navigationAliases';
import intlayerNavigationLoader from './navigationLoader';

const projectDir = mkdtempSync(join(tmpdir(), 'intlayer-navigation-'));
const outputDir = join(projectDir, '.intlayer', 'navigation');

const runLoader = (resourcePath: string, source: string): string =>
  intlayerNavigationLoader.call(
    {
      resourcePath,
      getOptions: () => ({ aliases: nextNavigation(), outputDir }),
    },
    source
  );

afterAll(() => rmSync(projectDir, { recursive: true, force: true }));

describe('intlayerNavigationLoader', () => {
  it('points the application to the localized modules', () => {
    const code = runLoader(
      join(projectDir, 'src', 'components', 'Header.tsx'),
      [
        "import Link from 'next/link';",
        "import { useRouter } from 'next/navigation';",
        "import Image from 'next/image';",
      ].join('\n')
    );

    expect(code).toBe(
      [
        "import Link from '../../.intlayer/navigation/next-link.mjs';",
        "import { useRouter } from '../../.intlayer/navigation/next-navigation.mjs';",
        "import Image from 'next/image';",
      ].join('\n')
    );
  });

  it('generates the localized modules it points to', () => {
    const link = readFileSync(join(outputDir, 'next-link.mjs'), 'utf8');

    expect(link.startsWith("'use client';")).toBe(true);
    expect(link).toContain(
      'export default /* @__PURE__ */ localizeComponent(nativeDefault);'
    );
  });

  it('leaves dependencies, content and generated modules alone', () => {
    const source = "import Link from 'next/link';";

    expect(
      runLoader(join(projectDir, 'node_modules', 'ui', 'Link.js'), source)
    ).toBe(source);
    expect(runLoader(join(projectDir, 'src', 'nav.content.ts'), source)).toBe(
      source
    );
    expect(runLoader(join(outputDir, 'next-link.mjs'), source)).toBe(source);
  });
});
