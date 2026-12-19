import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@intlayer/config/node', async () => {
  const actual = await vi.importActual<any>('@intlayer/config/node');
  return {
    ...actual,
    getConfiguration: vi.fn(),
  };
});

vi.mock('@intlayer/config/logger', async () => {
  const actual = await vi.importActual('@intlayer/config/logger');
  return {
    ...actual,
    getAppLogger: () => vi.fn(),
  };
});

vi.mock('@intlayer/entry/unmerged', () => ({
  getUnmergedDictionaries: vi.fn().mockReturnValue({}),
}));

vi.mock('@intlayer/engine/build', () => ({
  writeContentDeclaration: vi
    .fn()
    .mockResolvedValue({ status: 'created', path: '/temp/path.json' }),
  buildDictionary: vi.fn().mockResolvedValue({}),
  ensureIntlayerBundle: vi.fn().mockResolvedValue('/temp/path.cjs'),
  formatLocalDictionaries: (dictionariesRecord: Record<string, object>) =>
    Object.entries(dictionariesRecord).map(([relativePath, dictionary]) => ({
      ...dictionary,
      filePath: relativePath,
    })),
  loadContentDeclaration: vi.fn().mockResolvedValue(null),
}));

vi.mock('@intlayer/engine/utils', async () => {
  const actual = await vi.importActual<any>('@intlayer/engine/utils');
  return {
    ...actual,
    getFormatFromExtension: vi.fn().mockReturnValue('json'),
    getContentExtension: vi.fn().mockReturnValue('.content.json'),
  };
});

import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { getConfiguration } from '@intlayer/config/node';
import { detectComponentContent } from './detectComponentContent';
import type { ExtractableContent } from './detectExtractableContent';
import { extractContent } from './extractContent';
import type { PackageName } from './utils';

const tmpDir = join(process.cwd(), 'tmp_test_detect_component');

/** Comment each style writes, as the VS Code extension inserts it. */
const COMMENTS: Record<ExtractableContent['ignoreCommentStyle'], string> = {
  jsx: '{/* intlayer-ignore-next-line */}',
  js: '// intlayer-ignore-next-line',
  html: '<!-- intlayer-ignore-next-line -->',
  block: '/* intlayer-ignore-next-line */',
  pug: '//- intlayer-ignore-next-line',
};

/** Inserts the ignore comment of a detected text above its line. */
const ignore = (code: string, content: ExtractableContent): string => {
  const lineStart = code.lastIndexOf('\n', content.ignoreOffset - 1) + 1;
  const indentation = /^[ \t]*/.exec(code.slice(lineStart))?.[0] ?? '';

  return `${code.slice(0, lineStart)}${indentation}${COMMENTS[content.ignoreCommentStyle]}\n${code.slice(lineStart)}`;
};

const detect = (
  fileName: string,
  code: string,
  packageName: PackageName = 'vue-intlayer'
) =>
  detectComponentContent(
    code,
    join(tmpDir, fileName),
    packageName,
    getConfiguration()
  );

/** Each text is skipped by its ignore comment, which keeps the file valid. */
const expectEachIgnorable = async (
  fileName: string,
  code: string,
  packageName?: PackageName
): Promise<void> => {
  const detected = await detect(fileName, code, packageName);

  for (const content of detected) {
    const ignoredCode = ignore(code, content);
    const remaining = await detect(fileName, ignoredCode, packageName);

    expect(remaining.map(({ text }) => text)).not.toContain(content.text);
    // The others are still found: the file still parses
    expect(remaining.length).toBeGreaterThan(0);
  }
};

describe('detectComponentContent', () => {
  beforeEach(() => {
    if (!existsSync(tmpDir)) mkdirSync(tmpDir, { recursive: true });

    vi.mocked(getConfiguration).mockReturnValue({
      internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
      content: { baseDir: tmpDir, fileExtensions: ['.content.ts'] },
      compiler: {
        dictionaryKeyPrefix: '',
        output: ({ key }: { key: string }) => join(tmpDir, `${key}.content.ts`),
      },
      build: { importMode: 'esm' },
      system: {
        baseDir: tmpDir,
        unmergedDictionariesDir: join(tmpDir, '.intlayer/unmerged'),
      },
      editor: { enabled: false },
    } as never);
  });

  afterEach(() => {
    rmSync(tmpDir, { recursive: true, force: true });
    vi.clearAllMocks();
  });

  const vueComponent = `<script setup lang="ts">
const label = 'Save your changes';
</script>

<template>
  <section>
    <h1>Welcome to the card</h1>
    <img
      src="/photo.png"
      alt="Photo of the team"
    />
    <p>{{ isOpen
      ? 'The card is open'
      : 'The card is closed' }}</p>
  </section>
</template>
`;

  it('finds the texts of a Vue component and where each is ignored', async () => {
    const detected = await detect('Card.vue', vueComponent);
    const byText = Object.fromEntries(
      detected.map((content) => [content.text, content])
    );

    expect(Object.keys(byText).sort()).toEqual([
      'Photo of the team',
      'Save your changes',
      'The card is closed',
      'The card is open',
      'Welcome to the card',
    ]);
    expect(byText['Save your changes']?.ignoreCommentStyle).toBe('js');
    expect(byText['Welcome to the card']?.ignoreCommentStyle).toBe('html');
    // Inside a tag: the comment goes above the element
    expect(byText['Photo of the team']?.ignoreOffset).toBe(
      vueComponent.indexOf('<img')
    );
    // Inside a multi-line expression: a block comment
    expect(byText['The card is open']?.ignoreCommentStyle).toBe('block');
    expect(
      vueComponent.slice(
        byText['Welcome to the card']?.start,
        byText['Welcome to the card']?.end
      )
    ).toBe('Welcome to the card');
  });

  it('skips each Vue text with the comment it offers', async () => {
    await expectEachIgnorable('Card.vue', vueComponent);
  });

  it('skips each Svelte text with the comment it offers', async () => {
    const code = `<script lang="ts">
  let isOpen = $state(false);
  const label = 'Save your changes';
</script>

<h1 title="Card title here">Welcome to the card</h1>
<p>
  {isOpen
    ? 'The card is open'
    : 'The card is closed'}
</p>
`;
    const detected = await detect('Card.svelte', code, 'svelte-intlayer');

    expect(detected.map(({ text }) => text)).toContain('The card is closed');
    await expectEachIgnorable('Card.svelte', code, 'svelte-intlayer');
  });

  it('places Angular comments in the template of a class file', async () => {
    const code = `import { Component } from '@angular/core';

@Component({
  selector: 'app-card',
  template: \`
    <h1>Welcome to the card</h1>
    <p>Second paragraph text</p>
  \`,
})
export class CardComponent {
  label = 'Save your changes';
}
`;
    const detected = await detect(
      'card.component.ts',
      code,
      'angular-intlayer'
    );

    expect(
      Object.fromEntries(
        detected.map(({ text, ignoreCommentStyle }) => [
          text,
          ignoreCommentStyle,
        ])
      )
    ).toEqual({
      'Welcome to the card': 'html',
      'Second paragraph text': 'html',
      'Save your changes': 'js',
    });
    await expectEachIgnorable('card.component.ts', code, 'angular-intlayer');
  });
});

describe('extractContent with a selection', () => {
  beforeEach(() => {
    if (!existsSync(tmpDir)) mkdirSync(tmpDir, { recursive: true });

    vi.mocked(getConfiguration).mockReturnValue({
      internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
      content: { baseDir: tmpDir, fileExtensions: ['.content.ts'] },
      compiler: {
        dictionaryKeyPrefix: '',
        output: ({ key }: { key: string }) => join(tmpDir, `${key}.content.ts`),
      },
      build: { importMode: 'esm' },
      system: {
        baseDir: tmpDir,
        unmergedDictionariesDir: join(tmpDir, '.intlayer/unmerged'),
      },
      editor: { enabled: false },
    } as never);
  });

  afterEach(() => {
    rmSync(tmpDir, { recursive: true, force: true });
    vi.clearAllMocks();
  });

  /** Extracts the one text `text` of a file, as the editor command does. */
  const extractOne = async (
    fileName: string,
    code: string,
    text: string,
    packageName: PackageName
  ) => {
    const filePath = join(tmpDir, fileName);
    const target = (await detect(fileName, code, packageName)).find(
      (content) => content.text === text
    );
    const extracted: Record<string, Record<string, string>> = {};
    const result = await extractContent(filePath, packageName, {
      code,
      declarationOnly: true,
      selection: { start: target?.start ?? 0, end: target?.end ?? 0 },
      onExtract: ({ key, content }) => {
        extracted[key] = content;
      },
    });

    return { result, extracted };
  };

  it('rewrites one text of a Vue component', async () => {
    const code = `<template>
  <h1>Welcome to the card</h1>
  <p>Second paragraph text</p>
</template>
`;
    const { result, extracted } = await extractOne(
      'Card.vue',
      code,
      'Second paragraph text',
      'vue-intlayer'
    );

    expect(result?.transformedCode).toContain('<h1>Welcome to the card</h1>');
    expect(result?.transformedCode).toContain(
      '<p>{{ content.secondParagraphText }}</p>'
    );
    expect(extracted).toEqual({
      card: { secondParagraphText: 'Second paragraph text' },
    });
  });

  it('rewrites one text of a Svelte component', async () => {
    const code = `<h1>Welcome to the card</h1>
<p>Second paragraph text</p>
`;
    const { result, extracted } = await extractOne(
      'Card.svelte',
      code,
      'Welcome to the card',
      'svelte-intlayer'
    );

    expect(result?.transformedCode).toContain('<p>Second paragraph text</p>');
    expect(result?.transformedCode).toContain('{$content.welcomeToTheCard}');
    expect(extracted).toEqual({
      card: { welcomeToTheCard: 'Welcome to the card' },
    });
  });

  it('rewrites one text of an Angular template and returns its class', async () => {
    const componentPath = join(tmpDir, 'card.component.ts');

    writeFileSync(
      componentPath,
      `import { Component } from '@angular/core';

@Component({ selector: 'app-card', templateUrl: './card.component.html' })
export class CardComponent {}
`
    );
    const template = `<h1>Welcome to the card</h1>
<p>Second paragraph text</p>
`;

    writeFileSync(join(tmpDir, 'card.component.html'), template);

    const { result, extracted } = await extractOne(
      'card.component.html',
      template,
      'Second paragraph text',
      'angular-intlayer'
    );

    expect(result?.transformedCode).toBe(`<h1>Welcome to the card</h1>
<p>{{ content().secondParagraphText }}</p>
`);
    expect(extracted).toEqual({
      'card-component': { secondParagraphText: 'Second paragraph text' },
    });
    expect(result?.otherFiles?.map(({ filePath }) => filePath)).toEqual([
      componentPath,
    ]);
    expect(result?.otherFiles?.[0]?.code).toContain(
      "content = useIntlayer('card-component');"
    );
    expect(result?.otherFiles?.[0]?.code).toContain(
      "import { useIntlayer } from 'angular-intlayer';"
    );
  });

  it('reads the unsaved content of an Angular template and its class', async () => {
    const componentPath = join(tmpDir, 'card.component.ts');
    const getComponent = (body: string) =>
      `import { Component } from '@angular/core';
import { useIntlayer } from 'angular-intlayer';

@Component({ selector: 'app-card', templateUrl: './card.component.html' })
export class CardComponent {${body}}
`;

    writeFileSync(componentPath, getComponent(''));
    writeFileSync(join(tmpDir, 'card.component.html'), '<p>Text on disk</p>');

    const code = '<section>\n  <p>Text being typed</p>\n</section>\n';
    const [content] = await detect(
      'card.component.html',
      code,
      'angular-intlayer'
    );

    expect(code.slice(content?.start, content?.end)).toBe('Text being typed');

    const result = await extractContent(
      join(tmpDir, 'card.component.html'),
      'angular-intlayer',
      {
        code,
        declarationOnly: true,
        selection: { start: content?.start ?? 0, end: content?.end ?? 0 },
        // The class already gained its field, not saved yet
        readFile: (path) =>
          path === componentPath
            ? getComponent("\n  texts = useIntlayer('card-component');\n")
            : undefined,
        onExtract: () => {},
      }
    );

    expect(result?.transformedCode).toContain('{{ texts().textBeingTyped }}');
    expect(result?.otherFiles).toEqual([]);
  });
});
