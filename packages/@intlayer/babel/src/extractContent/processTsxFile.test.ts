import { describe, expect, it } from 'bun:test';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import { processTsxFile } from './processTsxFile';
import type { PackageName } from './utils';

const BASE_DIR = '/project';

const configuration = {
  system: { baseDir: BASE_DIR },
  content: { fileExtensions: ['.content.ts'] },
  compiler: { dictionaryKeyPrefix: '' },
} as unknown as IntlayerConfig;

type TransformResult = {
  code: string;
  content: Record<string, Record<string, string>>;
};

/** Runs the compiler on `code` in memory, without writing anything. */
const transform = (
  code: string,
  {
    fileName = 'Component.tsx',
    dictionaryKey = 'component',
    packageName = 'react-intlayer',
    unmergedDictionaries = {},
  }: {
    fileName?: string;
    dictionaryKey?: string;
    packageName?: PackageName;
    unmergedDictionaries?: Record<string, Dictionary[]>;
  } = {}
): TransformResult => {
  const result = processTsxFile(
    `${BASE_DIR}/src/${fileName}`,
    dictionaryKey,
    packageName,
    configuration,
    false,
    unmergedDictionaries,
    code
  );

  if (!result) throw new Error('Nothing was extracted');

  return { code: result.modifiedCode, content: result.extractedContent };
};

describe('processTsxFile – module scope', () => {
  const settingsPanel = `
const TURN_LABELS = {
  turn: 'Wait for the full response',
  paragraph: 'Show finished paragraphs',
};

export const GeneralSettingsPanel = () => (
  <section>
    <h2>Notifications</h2>
    <p>{TURN_LABELS.turn}</p>
  </section>
);
`;

  it('moves module-scope strings to their own dictionary', () => {
    const { code, content } = transform(settingsPanel, {
      dictionaryKey: 'general-settings-panel',
    });

    expect(content).toEqual({
      'general-settings-panel': { notifications: 'Notifications' },
      'general-settings-panel-module': {
        waitForTheFullResponse: 'Wait for the full response',
        showFinishedParagraphs: 'Show finished paragraphs',
      },
    });
    expect(code).toContain(
      "const content = () => getIntlayer('general-settings-panel-module');"
    );
    expect(code).toContain(
      "const content = useIntlayer('general-settings-panel');"
    );
    // A getter reads the dictionary of the current locale on each access
    expect(code).toContain(
      'get turn() { return content().waitForTheFullResponse; }'
    );
    expect(code).toContain('<h2>{content.notifications}</h2>');
  });

  it('moves the strings of plain helper functions as well', () => {
    const { content } = transform(
      `
const formatStatus = (count: number) => count > 0 ? 'Some items left' : 'Nothing left';

export const Status = ({ count }: { count: number }) => (
  <p title="Remaining items">{formatStatus(count)}</p>
);
`,
      { dictionaryKey: 'status' }
    );

    expect(Object.keys(content).sort()).toEqual(['status', 'status-module']);
    expect(content['status-module']).toEqual({
      someItemsLeft: 'Some items left',
      nothingLeft: 'Nothing left',
    });
  });

  it('keeps a single dictionary when no component reads it', () => {
    const { code, content } = transform(
      `
export const PROJECT_ICON_COLORS = [
  { value: 'gray', label: 'Gray' },
  { value: 'red', label: 'Red' },
];
`,
      { fileName: 'projectIconColors.ts', dictionaryKey: 'project-icon-colors' }
    );

    expect(Object.keys(content)).toEqual(['project-icon-colors']);
    expect(code).toContain("getIntlayer('project-icon-colors')");
  });

  it('reclaims both dictionaries a component already owns', () => {
    const componentFilePath = 'src/Component.tsx';
    const ownedDictionary = (key: string): Dictionary[] => [
      { key, content: {}, filePath: `locales/${key}.json`, componentFilePath },
    ];

    const { content } = transform(settingsPanel, {
      dictionaryKey: 'general-settings-panel',
      unmergedDictionaries: {
        'legacy-panel-module': ownedDictionary('legacy-panel-module'),
        'legacy-panel': ownedDictionary('legacy-panel'),
      },
    });

    expect(Object.keys(content).sort()).toEqual([
      'legacy-panel',
      'legacy-panel-module',
    ]);
    expect(content['legacy-panel']).toEqual({ notifications: 'Notifications' });
  });

  it('turns the properties of objects in an array into getters', () => {
    const { code } = transform(
      `
export const PROJECT_ICON_COLORS = [
  { value: 'gray', label: 'Gray color' },
  { value: 'red', ['aria-label']: 'Red color' },
];
`,
      { fileName: 'projectIconColors.ts', dictionaryKey: 'project-icon-colors' }
    );

    expect(code).toContain(
      "{ value: 'gray', get label() { return content().grayColor; } }"
    );
    expect(code).toContain(
      "get ['aria-label']() { return content().redColor; }"
    );
  });

  it('reads the dictionary of a helper on each call', () => {
    const { code } = transform(
      `
const formatStatus = (count: number) => count > 0 ? 'Some items left' : 'Nothing left';

export const Status = ({ count }: { count: number }) => <p>{formatStatus(count)}</p>;
`,
      { dictionaryKey: 'status' }
    );

    // Read at call time, in the locale of that moment
    expect(code).toContain(
      "const formatStatus = (count: number) => {\n  const content = getIntlayer('status');"
    );
  });

  it('gives a capitalized function that renders nothing no hook', () => {
    // A memoizing caller (the React Compiler) runs `COLUMN_TITLES()` on the
    // first render only: a hook inside it vanished on the next render (#300)
    const { code } = transform(
      `
const COLUMN_TITLES = (): Record<string, string> => ({
  client: 'This device',
  targets: 'Targets',
});

export const FleetScene = () => {
  const titles = COLUMN_TITLES();
  return <p>{titles.client}</p>;
};
`,
      { dictionaryKey: 'fleet' }
    );

    expect(code).toContain(
      "const COLUMN_TITLES = (): Record<string, string> => {\n  const content = getIntlayer('fleet');"
    );
    expect(code).not.toContain('useIntlayer');
  });

  it('gives a component called as a plain function no hook', () => {
    const { code } = transform(
      `
const Hint = () => <span>Press enter to send</span>;

export const Composer = ({ showHint }: { showHint: boolean }) => (
  <div>{showHint ? Hint() : null}</div>
);
`,
      { dictionaryKey: 'composer' }
    );

    expect(code).toContain("getIntlayer('composer')");
    expect(code).not.toContain('useIntlayer');
  });

  it('keeps the hook of a component whose JSX is in a callback', () => {
    const { code } = transform(
      `
export const List = ({ items }: { items: string[] }) => {
  const label = 'Remove item';
  return items.map((item) => <button key={item} aria-label={label}>{item}</button>);
};
`,
      { dictionaryKey: 'list' }
    );

    expect(code).toContain("useIntlayer('list')");
  });

  it('keeps the hook of a component rendered as an element', () => {
    const { code } = transform(
      `
const Hint = () => <span>Press enter to send</span>;

export const Composer = () => <div><Hint /></div>;
`,
      { dictionaryKey: 'composer' }
    );

    expect(code).toContain("useIntlayer('composer')");
    expect(code).not.toContain('getIntlayer');
  });

  it('keeps a field in both dictionaries when both scopes read it', () => {
    const { content } = transform(
      `
const EMPTY_LABEL = 'Nothing here';

export const List = ({ items }: { items: string[] }) => (
  <ul aria-label="Nothing here">{items.length === 0 ? EMPTY_LABEL : null}</ul>
);
`,
      { dictionaryKey: 'list' }
    );

    expect(content.list).toEqual({ nothingHere: 'Nothing here' });
    expect(content['list-module']).toEqual({ nothingHere: 'Nothing here' });
  });
});

describe('processTsxFile – whitespace next to JSX', () => {
  it('keeps the space between a text and an element', () => {
    const { code, content } = transform(
      `
export const Account = ({ authEmail }: { authEmail: string }) => (
  <span>
    Authenticated as <ProviderAuthEmail email={authEmail} />
  </span>
);
`,
      { packageName: 'vue-intlayer' }
    );

    expect(content.component).toEqual({ authenticatedAs: 'Authenticated as' });
    expect(code).toContain(
      '{content.authenticatedAs}{" "}<ProviderAuthEmail email={authEmail} />'
    );
  });

  it('keeps the spaces around a text between two elements', () => {
    const { code } = transform(
      `
export const Hint = () => (
  <p>
    <kbd>Ctrl</kbd> and then press <kbd>Enter</kbd>
  </p>
);
`,
      { packageName: 'vue-intlayer' }
    );

    expect(code).toContain(
      '<kbd>{content.ctrl}</kbd>{" "}{content.andThenPress}{" "}<kbd>'
    );
  });

  it('adds no whitespace for text on its own lines', () => {
    const { code } = transform(`
export const Title = () => (
  <h1>
    Hello world
  </h1>
);
`);

    expect(code).toContain('<h1>{content.helloWorld}</h1>');
    expect(code).not.toContain('{" "}');
  });

  it('keeps the trailing space of a concatenated string literal', () => {
    const { code, content } = transform(
      `
const PROMPT_PREVIEW_TEXT =
  'Use $frontend-design to fix the flaky test in ' +
  '[surface.test.ts](apps/web/src/surface.test.ts) and align the header.';

export const Preview = () => <textarea aria-label="Prompt preview" defaultValue={PROMPT_PREVIEW_TEXT} />;
`,
      { dictionaryKey: 'prompt-preview' }
    );

    expect(content['prompt-preview-module']?.useFrontendDesignToFix).toBe(
      'Use $frontend-design to fix the flaky test in'
    );
    expect(code).toContain('(content().useFrontendDesignToFix + " ") +');
  });

  it('keeps the whitespace of a string literal rendered as a JSX child', () => {
    const { code } = transform(`
export const Greeting = ({ name }: { name?: string }) => (
  <p>{name ? 'Hello ' : null}</p>
);
`);

    expect(code).toContain('{name ? <>{content.hello}{" "}</> : null}');
  });

  it('keeps the whitespace of an attribute value', () => {
    const { code } = transform(`
export const Search = () => <input placeholder=" Search files" />;
`);

    expect(code).toContain('placeholder={(" " + content.searchFiles.value)}');
  });
});

describe('processTsxFile – elements inside a sentence', () => {
  it('extracts a text and the element it wraps as one insertion in React', () => {
    const { code, content } = transform(`
export const Account = ({ authEmail }: { authEmail: string }) => (
  <span>
    Authenticated as <ProviderAuthEmail email={authEmail} />
  </span>
);
`);

    expect(content.component).toEqual({
      authenticatedAsProviderauthemail:
        'Authenticated as {{providerAuthEmail}}',
    });
    expect(code).toContain(
      '{content.authenticatedAsProviderauthemail({ providerAuthEmail: <ProviderAuthEmail email={authEmail} /> })}'
    );
  });

  it('names a plain tag after the expression it wraps', () => {
    const { content } = transform(`
export const Setup = ({ label }: { label: string }) => (
  <p>
    Setting up <span className="text-foreground">{label}</span>.
  </p>
);
`);

    expect(Object.values(content.component ?? {})).toEqual([
      'Setting up {{label}}.',
    ]);
  });

  it('extracts the text inside an inserted element in place', () => {
    const { code, content } = transform(`
export const Link = () => (
  <p>
    Click <a href="/docs">the full documentation guide</a> to continue
  </p>
);
`);

    expect(Object.values(content.component ?? {}).sort()).toEqual([
      'Click {{a}} to continue',
      'the full documentation guide',
    ]);
    expect(code).toContain(
      'a: <a href="/docs">{content.theFullDocumentationGuide}</a>'
    );
  });

  it('keeps an insertion nested in an inserted element', () => {
    const { code, content } = transform(`
export const Welcome = ({ name }: { name: string }) => (
  <p>
    Hello <b>my dear friend {name}</b>, welcome
  </p>
);
`);

    expect(Object.values(content.component ?? {}).sort()).toEqual([
      'Hello {{b}}, welcome',
      'my dear friend {{name}}',
    ]);
    expect(code).toMatch(/<b>\{content\.\w+\(\{ name: name \}\)\}<\/b>/);
  });

  it('keeps the texts apart where content is read through getIntlayer', () => {
    const { code } = transform(
      `
export const renderAccount = (authEmail: string) => (
  <span>Authenticated as <Email email={authEmail} /></span>
);
`,
      { fileName: 'renderAccount.tsx', dictionaryKey: 'render-account' }
    );

    expect(code).toContain('{content.authenticatedAs}{" "}<Email');
  });
});

describe('processTsxFile – fragment passed as a prop', () => {
  it('rewrites the text of a fragment prop and extracts it', () => {
    const { code, content } = transform(`
export const TimeFormatRow = () => (
  <SettingsRow
    title="Time format"
    description={<>System default follows your browser or OS clock preference.</>}
  />
);
`);

    expect(content.component).toMatchObject({
      systemDefaultFollowsYourBrowser:
        'System default follows your browser or OS clock preference.',
    });
    expect(code).toContain(
      'description={<>{content.systemDefaultFollowsYourBrowser}</>}'
    );
  });
});

describe('processTsxFile – generated variable name', () => {
  it('avoids a name redeclared in a nested block where the content is read', () => {
    const { code } = transform(`
export const Viewer = ({ pages }: { pages: Page[] }) => {
  useEffect(() => {
    for (const page of pages) {
      const content = page.getTextContent();
      if (content.items.length > 10)
        throw new Error('This document has too much text to search.');
    }
  }, [pages]);
  return <p>Search results</p>;
};
`);

    expect(code).toContain("const content1 = useIntlayer('component');");
    expect(code).toContain(
      'throw new Error(content1.thisDocumentHasTooMuch.value)'
    );
    expect(code).toContain('const content = page.getTextContent();');
    expect(code).toContain('<p>{content1.searchResults}</p>');
  });

  it('avoids a nested parameter or rest element of the same name', () => {
    const { code } = transform(`
export const useEdit = () => {
  const save = (content: Draft) => {
    if (!content.text) throw new Error('Write something before saving.');
  };
  const send = (message: Message) => {
    const { titleSeed, ...content } = message;
    return { ...content, title: titleSeed ?? 'Untitled conversation draft' };
  };
  return { save, send };
};
`);

    expect(code).toContain("const content1 = useIntlayer('component');");
    expect(code).toContain('content1.writeSomethingBeforeSaving.value');
    expect(code).toContain('content1.untitledConversationDraft.value');
  });

  it('avoids a binding declared above the component', () => {
    const { code } = transform(`
const content = loadConfiguration();

export const Banner = () => <p title={content.title}>Welcome back to the app</p>;
`);

    expect(code).toContain("const content1 = useIntlayer('component');");
    expect(code).toContain('title={content.title}');
    expect(code).toContain('{content1.welcomeBackToTheApp}');
  });

  it('renames the hook of an expression-bodied component with a content prop', () => {
    const { code } = transform(`
export const Message = ({ content }: { content: string }) => (
  <p title="Message body">{content}</p>
);
`);

    expect(code).toContain("const content1 = useIntlayer('component');");
    expect(code).toContain('title={content1.messageBody.value}');
    expect(code).toContain('>{content}</p>');
  });

  it('avoids a module-level binding for the module-scope dictionary', () => {
    const { code } = transform(`
import { content } from './data';

const LABELS = { first: 'First option label' };

export const Picker = () => <p aria-label={content.name}>Pick one option</p>;
`);

    expect(code).toContain(
      "const content1 = () => getIntlayer('component-module');"
    );
    expect(code).toContain(
      'get first() { return content1().firstOptionLabel; }'
    );
    expect(code).toContain("const content1 = useIntlayer('component');");
    expect(code).toContain('aria-label={content.name}');
  });

  it('keeps `content` when the name is free', () => {
    const { code } = transform(`
export const Title = () => <h1>Hello world</h1>;
`);

    expect(code).toContain("const content = useIntlayer('component');");
  });
});

describe('processTsxFile – component props', () => {
  const settingsRow = `
export const AppearanceSettings = () => (
  <SettingsRow
    title="Theme"
    description="Choose how the app looks"
    hint="Applies to every window"
    variant="compact layout"
    className="flex items-center"
  />
);
`;

  /** Extracted texts of `code` under the given compiler options. */
  const getExtractedTexts = (
    compilerOptions: Partial<IntlayerConfig['compiler']>
  ): string[] => {
    const result = processTsxFile(
      `${BASE_DIR}/src/AppearanceSettings.tsx`,
      'appearance-settings',
      'react-intlayer',
      {
        ...configuration,
        compiler: { ...configuration.compiler, ...compilerOptions },
      } as IntlayerConfig,
      false,
      {},
      settingsRow
    );

    return Object.values(result?.extractedContent ?? {}).flatMap((content) =>
      Object.values(content)
    );
  };

  it('extracts title and description by default', () => {
    expect(getExtractedTexts({})).toEqual([
      'Theme',
      'Choose how the app looks',
    ]);
  });

  it('extracts the configured attributes', () => {
    expect(getExtractedTexts({ extractAttributes: ['hint'] })).toEqual([
      'Theme',
      'Choose how the app looks',
      'Applies to every window',
    ]);
  });

  it('extracts prose props of components, not style props', () => {
    expect(getExtractedTexts({ extractComponentProps: true })).toEqual([
      'Theme',
      'Choose how the app looks',
      'Applies to every window',
    ]);
  });

  it('skips a description marked intlayer-ignore-next-line', () => {
    const result = processTsxFile(
      `${BASE_DIR}/src/AppearanceSettings.tsx`,
      'appearance-settings',
      'react-intlayer',
      configuration,
      false,
      {},
      `
export const AppearanceSettings = () => (
  <SettingsRow
    title="Theme"
    // intlayer-ignore-next-line
    description="Internal debug panel"
  />
);
`
    );

    expect(
      Object.values(result?.extractedContent ?? {}).flatMap((content) =>
        Object.values(content)
      )
    ).toEqual(['Theme']);
  });
});

describe('processTsxFile – module accessor already written', () => {
  it('reuses the accessor on a second pass', () => {
    const { code } = transform(
      `
import { getIntlayer } from 'intlayer';

const content = () => getIntlayer('labels');
const LABELS = {
  get first() { return content().firstLabel; },
  second: 'Second label',
};
`,
      { fileName: 'labels.ts', dictionaryKey: 'labels' }
    );

    expect(code.match(/getIntlayer\('labels'\)/g)).toHaveLength(1);
    expect(code).toContain('get second() { return content().secondLabel; }');
  });
});

describe('processTsxFile – TypeScript types', () => {
  const toastLogic = `
export type ToastDecision =
  | { readonly _tag: "Success" }
  | { readonly _tag: "Invalid configuration"; readonly message: string };

export enum Outcome {
  Done = "Finished successfully",
}

export const getToastTitle = (decision: ToastDecision): string =>
  decision._tag === "Success" ? "Keybindings updated" : "Invalid keybindings";
`;

  it('leaves string literals in type positions and enum members untouched', () => {
    const { code, content } = transform(toastLogic, {
      fileName: 'toast.logic.ts',
    });

    expect(code).toContain('readonly _tag: "Success" }');
    expect(code).toContain('readonly _tag: "Invalid configuration";');
    expect(code).toContain('Done = "Finished successfully"');
    expect(Object.values(content).flatMap(Object.values)).toEqual([
      'Keybindings updated',
      'Invalid keybindings',
    ]);
  });

  it('keeps discriminant `_tag` values of object literals', () => {
    const { code } = transform(
      `
export const readResult = () => {
  try {
    return { _tag: "Success", title: "Ready to go" };
  } catch (cause) {
    return { _tag: "Failure", cause };
  }
};
`,
      { fileName: 'result.ts' }
    );

    expect(code).toContain('_tag: "Success"');
    expect(code).toContain('_tag: "Failure"');
  });
});
