import { describe, expect, it } from 'bun:test';
import { resolveContentConfig } from '@intlayer/config/node';
import type { ContentRule, IntlayerConfig } from '@intlayer/types';
import type { TextDocument } from 'vscode';
import { isDocumentInCodeDir } from './isDocumentInCodeDir';

const baseDir = '/app';

const createDocument = (fsPath: string): TextDocument =>
  ({ uri: { fsPath } }) as TextDocument;

const createConfiguration = (rules: ContentRule[] = []): IntlayerConfig =>
  ({
    system: { baseDir },
    content: resolveContentConfig(rules, baseDir),
  }) as unknown as IntlayerConfig;

const isInCodeDir = (filePath: string, rules?: ContentRule[]): boolean =>
  isDocumentInCodeDir(createDocument(filePath), createConfiguration(rules));

describe('isDocumentInCodeDir', () => {
  it('accepts a component of the project', () => {
    expect(isInCodeDir('/app/src/components/Hero.tsx')).toBe(true);
  });

  it('rejects a file outside every code directory', () => {
    expect(isInCodeDir('/other/src/Hero.tsx')).toBe(false);
  });

  it('rejects test and spec files by default', () => {
    expect(isInCodeDir('/app/src/components/Hero.test.tsx')).toBe(false);
    expect(isInCodeDir('/app/src/components/Hero.spec.jsx')).toBe(false);
  });

  it('rejects build output', () => {
    expect(isInCodeDir('/app/src/dist/Hero.tsx')).toBe(false);
  });

  it('accepts the code a rule names inside an excluded directory', () => {
    const rules = [{ code: 'node_modules/ds/src/**' }];

    expect(isInCodeDir('/app/node_modules/ds/src/Button.tsx', rules)).toBe(
      true
    );
    expect(isInCodeDir('/app/node_modules/ds/dist/Button.js', rules)).toBe(
      false
    );
  });

  it('accepts the code of a design system outside the project', () => {
    expect(
      isInCodeDir('/packages/ds/src/Button.tsx', [
        { code: '../packages/ds/src/**' },
      ])
    ).toBe(true);
  });

  it('follows the exclude of the most precise rule', () => {
    const rules: ContentRule[] = [
      { exclude: [] },
      { code: 'src/**', exclude: ['**/*.stories.*'] },
    ];

    expect(isInCodeDir('/app/src/Hero.stories.tsx', rules)).toBe(false);
    expect(isInCodeDir('/app/lib/Hero.stories.tsx', rules)).toBe(true);
  });

  it('follows a custom exclude', () => {
    expect(
      isInCodeDir('/app/src/components/Hero.test.tsx', [
        { exclude: ['**/node_modules/**'] },
      ])
    ).toBe(true);
  });
});
