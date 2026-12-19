import { describe, expect, it, vi } from 'bun:test';
import { matchesGlob, relative } from 'node:path';
import { EXCLUDED_PATHS } from '@intlayer/config/defaultValues';
import type { IntlayerConfig } from '@intlayer/types';
import type { TextDocument } from 'vscode';
import { isDocumentInCodeDir } from './isDocumentInCodeDir';

/** Minimal stand-in for the VS Code relative glob matching. */
vi.mock('vscode', () => ({
  Uri: { file: (fsPath: string) => ({ fsPath }) },
  RelativePattern: class {
    constructor(
      public readonly baseUri: { fsPath: string },
      public readonly pattern: string
    ) {}
  },
  languages: {
    match: (
      selector: { pattern: { baseUri: { fsPath: string }; pattern: string } },
      document: TextDocument
    ): number => {
      const relativePath = relative(
        selector.pattern.baseUri.fsPath,
        document.uri.fsPath
      );
      const isInside = relativePath !== '' && !relativePath.startsWith('..');

      return isInside && matchesGlob(relativePath, selector.pattern.pattern)
        ? 10
        : 0;
    },
  },
}));

const createDocument = (fsPath: string): TextDocument =>
  ({ uri: { fsPath } }) as TextDocument;

const createConfiguration = (
  codeDir: string[],
  excludedPath: string[] = EXCLUDED_PATHS
): IntlayerConfig =>
  ({ content: { codeDir, excludedPath } }) as unknown as IntlayerConfig;

describe('isDocumentInCodeDir', () => {
  const configuration = createConfiguration(['/app/src']);

  it('accepts a component inside a code directory', () => {
    expect(
      isDocumentInCodeDir(
        createDocument('/app/src/components/Hero.tsx'),
        configuration
      )
    ).toBe(true);
  });

  it('rejects a file outside every code directory', () => {
    expect(
      isDocumentInCodeDir(
        createDocument('/app/scripts/seed.tsx'),
        configuration
      )
    ).toBe(false);
  });

  it('rejects test and spec files by default', () => {
    expect(
      isDocumentInCodeDir(
        createDocument('/app/src/components/Hero.test.tsx'),
        configuration
      )
    ).toBe(false);
    expect(
      isDocumentInCodeDir(
        createDocument('/app/src/components/Hero.spec.jsx'),
        configuration
      )
    ).toBe(false);
  });

  it('rejects build output inside a code directory', () => {
    expect(
      isDocumentInCodeDir(
        createDocument('/app/src/dist/Hero.tsx'),
        configuration
      )
    ).toBe(false);
  });

  it('applies exclusions below the code directory only', () => {
    expect(
      isDocumentInCodeDir(
        createDocument('/app/node_modules/ds/src/Button.tsx'),
        createConfiguration(['/app/src', '/app/node_modules/ds/src'])
      )
    ).toBe(true);
  });

  it('follows a custom excludedPath', () => {
    expect(
      isDocumentInCodeDir(
        createDocument('/app/src/components/Hero.test.tsx'),
        createConfiguration(['/app/src'], ['**/node_modules/**'])
      )
    ).toBe(true);
  });
});
