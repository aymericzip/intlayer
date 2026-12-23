import { describe, expect, it } from 'bun:test';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import { processTsxFile } from './processTsxFile';
import type { PackageName } from './utils';

const BASE_DIR = '/project';

const configuration = {
  system: { baseDir: BASE_DIR },
  content: [],
  compiler: {},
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

describe('processTsxFile – template literals', () => {
  it('stores the evaluated text, not its escapes', () => {
    const { content } = transform(
      'export const getLabel = () => `It\\u2019s \\`ready\\`\\nfor you`;'
    );

    expect(Object.values(content.component!)).toEqual([
      'It’s `ready`\nfor you',
    ]);
  });

  it('keeps apart two properties of the same name', () => {
    const { code, content } = transform(
      'export const getRoute = (from, to) => `From ${from.name} to ${to.name} today`;'
    );

    expect(Object.values(content.component!)).toEqual([
      'From {{name}} to {{name2}} today',
    ]);
    expect(code).toContain('({ name: from.name, name2: to.name })');
  });

  it('extracts a template holding calls, casts and ternaries', () => {
    const { code, content } = transform(
      "export const getTotal = (price, user) => `Total of ${price.toFixed(2)} for ${user!} and ${price ? 'Best friends' : user}`;"
    );

    expect(Object.values(content.component!)).toEqual([
      'Total of {{toFixed}} for {{user}} and {{value}}',
      'Best friends',
    ]);
    expect(code).toContain(
      'toFixed: price.toFixed(2), user: user!, value: price ? content.bestFriends : user })'
    );
  });

  it('evaluates a repeated call each time, and a repeated variable once', () => {
    const { code } = transform(
      'export const getDraw = (name) => `Hello ${name}, you drew ${roll()} then ${roll()}, ${name}`;'
    );

    expect(code).toContain('({ name: name, roll: roll(), roll2: roll() })');
  });

  it('leaves tagged templates to their tag', () => {
    const { code, content } = transform(`
const Title = styled.h1\`Some Text: \${size}\`;
const QUERY = gql\`
  # Fetch all the things
  { Users { Name } }
\`;
export const Page = () => <p>Hello world</p>;
`);

    expect(content).toEqual({ component: { helloWorld: 'Hello world' } });
    expect(code).toContain('styled.h1`Some Text: ${size}`');
    expect(code).toContain('gql`\n  # Fetch all the things');
  });

  it('does not merge a placeholder with the braces around it', () => {
    expect(() =>
      transform('export const getSlot = (id) => `Use {${id}} as value`;')
    ).toThrow('Nothing was extracted');
  });
});

describe('processTsxFile – default parameter values', () => {
  it('reads them from the module, before the hook of the component exists', () => {
    const { code, content } = transform(`
export const Card = ({ label = 'Hello there friend' }) => (
  <p title="Some title">{label}</p>
);
`);

    expect(content).toEqual({
      'component-module': { helloThereFriend: 'Hello there friend' },
      component: { someTitle: 'Some title' },
    });
    expect(code).toContain('label = content().helloThereFriend }');
    expect(code).toContain(
      "const content = () => getIntlayer('component-module');"
    );
  });

  it('injects no hook in a component whose only text is a default value', () => {
    const { code } = transform(
      `export function Card({ label = 'Hello there friend' }) {
  return <p>{label}</p>;
}`
    );

    expect(code).not.toContain('useIntlayer');
    expect(code).toContain('label = content().helloThereFriend');
  });
});

describe('processTsxFile – wrapped and anonymous components', () => {
  it.each([
    ['memo', 'export const Card = memo(() => <p>Hello world</p>);'],
    [
      'React.forwardRef',
      'export const Card = React.forwardRef(function (props, ref) { return <p>Hello world</p>; });',
    ],
    [
      'memo(forwardRef())',
      'export const Card = memo(forwardRef((props, ref) => <p>Hello world</p>));',
    ],
    [
      'a cast',
      'export const Card = (() => <p>Hello world</p>) as FunctionComponent;',
    ],
    ['an anonymous default arrow', 'export default () => <p>Hello world</p>;'],
    [
      'an anonymous default function',
      'export default function () { return <p>Hello world</p>; }',
    ],
  ])('reads the content of %s through the hook', (_name, source) => {
    const { code } = transform(source);

    expect(code).toContain("const content = useIntlayer('component');");
    expect(code).not.toContain('getIntlayer');
  });

  it('gives no hook to a function passed to another call', () => {
    const { code } = transform(
      'export const columns = createColumns(() => <p>Hello world</p>);'
    );

    expect(code).not.toContain('useIntlayer');
  });
});

describe('processTsxFile – decorators', () => {
  it('extracts a decorated class and leaves its decorators literal', () => {
    const { code, content } = transform(
      `
@Component({ selector: 'app-card', template: '<p>Hello there friend</p>' })
export class Card {
  @Input() label = 'Hello my world';
  @property() accessor hint = 'Some hint here';
  constructor(@Inject('Some Token Here') private token: string) {}
}`,
      { fileName: 'card.ts', packageName: 'angular-intlayer' }
    );

    expect(content).toEqual({
      component: {
        helloMyWorld: 'Hello my world',
        someHintHere: 'Some hint here',
      },
    });
    expect(code).toContain("template: '<p>Hello there friend</p>'");
    expect(code).toContain("@Inject('Some Token Here')");
  });
});

describe('processTsxFile – strings that are not copy', () => {
  it('leaves property names and looked up keys untouched', () => {
    const { content } = transform(`
class Store { 'Some key here' = 1; 'Other key here'() {} }
const record = { 'Third key here'() {}, get 'Fourth key here'() { return 1; } };
export const Page = () => (
  <p>{record?.['Third key here'] ?? ('Fifth key here' in record && 1)} Hello world</p>
);
`);

    expect(content).toEqual({
      component: { valueHelloWorld: '{{value}} Hello world' },
    });
  });

  it('leaves the code of style and script elements untouched', () => {
    const { content } = transform(
      'export const Page = () => <div><style>{`Some Css Text`}</style><script>{"Some Script Text"}</script><p>Hello world</p></div>;'
    );

    expect(content).toEqual({ component: { helloWorld: 'Hello world' } });
  });

  it('skips technical attributes behind a ternary, not translatable ones', () => {
    const { content } = transform(
      `export const Page = ({ isOpen }) => (
  <Card className={isOpen ? 'Open Card' : ''} data-testid={isOpen || 'Card number one'}>
    <p title={isOpen ? 'Close it' : 'Open it'} id={isOpen ? 'Main Section' : 'Other Section'} />
  </Card>
);`
    );

    expect(content).toEqual({
      component: { closeIt: 'Close it', openIt: 'Open it' },
    });
  });

  it('passes a string, not a node, to a call rendered as a child', () => {
    const { code } = transform(
      `export const Page = () => <p>{format('Hello world')}{isOpen ? 'Close it' : null}</p>;`
    );

    expect(code).toContain('format(content.helloWorld.value)');
    expect(code).toContain('isOpen ? content.closeIt : null');
  });
});

describe('processTsxFile – no-break spaces', () => {
  it('keeps them inside the text', () => {
    const { content } = transform(
      'export const Page = ({ count }) => <div><p>Price is 10&nbsp;euros</p><p>You have {count}&nbsp;items</p></div>;'
    );

    expect(Object.values(content.component!)).toEqual([
      'Price is 10\u00a0euros',
      'You have {{count}}\u00a0items',
    ]);
  });
});

describe('processTsxFile – fields added to a destructured content', () => {
  it('renames the fields that cannot be declared under their own name', () => {
    const { code } = transform(`
export const Toolbar = ({ count }) => {
  const { title } = useIntlayer('toolbar');
  const search = '';
  return (
    <div>
      <button>Delete</button><button>Search</button><i>Count</i><b>Save</b>
      {[1].map((item) => <li key={item}>Item</li>)}
    </div>
  );
};`);

    expect(code).toContain(
      '{ title, delete: deleteContent, search: searchContent, count: countContent, save, item: itemContent }'
    );
    expect(code).toContain('<button>{deleteContent}</button>');
    expect(code).toContain('<li key={item}>{itemContent}</li>');
  });

  it('inserts them before a rest element and into an empty pattern', () => {
    const withPattern = (pattern: string) =>
      transform(`export const Page = () => {
  const ${pattern} = useIntlayer('page');
  return <p>Hello world</p>;
};`).code;

    expect(withPattern('{ title, ...rest }')).toContain(
      '{ title, helloWorld, ...rest }'
    );
    expect(withPattern('{}')).toContain('{ helloWorld} =');
  });
});

describe('processTsxFile – existing imports of the package', () => {
  it.each([
    "import type { IntlayerNode } from 'react-intlayer';",
    "import * as Intlayer from 'react-intlayer';",
    "import Intlayer from 'react-intlayer';",
    "import {} from 'react-intlayer';",
    "import { useIntlayer as useContent } from 'react-intlayer';",
  ])('makes the hook available next to `%s`', (importStatement) => {
    const { code } = transform(
      `${importStatement}\nexport const Page = () => <p>Hello world</p>;`
    );

    expect(code).toMatch(
      /import \{[^}]*\buseIntlayer \} from 'react-intlayer'/
    );
  });
});

describe('processTsxFile – injected code', () => {
  it('reuses a reader imported from another Intlayer entry', () => {
    const { code } = transform(
      `import { getIntlayer } from 'express-intlayer';
export const getMessage = () => 'Hello my world';`
    );

    expect(code.match(/import /g)).toHaveLength(1);
  });

  it('wraps a returned element preceded by a comment', () => {
    const { code } = transform(`
export const List = ({ items }) => (
  // eslint-disable-next-line some-rule -- static list
  <p>Hello world</p> /* end */
);
`);

    expect(code).toContain(`=> {
  const content = useIntlayer('component');
  return (
  // eslint-disable-next-line some-rule -- static list
  <p>{content.helloWorld}</p> /* end */
)
};`);
  });
});

describe('processTsxFile – stable field names', () => {
  const extract = (
    texts: string[],
    unmergedDictionaries?: Record<string, Dictionary[]>
  ) =>
    processTsxFile(
      `${BASE_DIR}/src/Component.tsx`,
      'component',
      'react-intlayer',
      {
        ...configuration,
        internationalization: { defaultLocale: 'en' },
      } as IntlayerConfig,
      false,
      unmergedDictionaries,
      `export const Page = () => <div>${texts.map((text) => `<p>${text}</p>`).join('')}</div>;`
    )!;

  /** Dictionary a previous extraction of `texts` wrote. */
  const declare = (texts: string[]) => {
    const { component = {} } = extract(texts, {}).extractedContent;

    return {
      component: [
        {
          key: 'component',
          componentFilePath: 'src/Component.tsx',
          content: Object.fromEntries(
            Object.entries(component).map(([key, text]) => [
              key,
              { nodeType: 'translation', translation: { en: text } },
            ])
          ),
        } as unknown as Dictionary,
      ],
    };
  };

  it('keeps the field of a text when a colliding text is added above', () => {
    const { extractedContent, modifiedCode } = extract(
      ['Save changes?', 'Save changes'],
      declare(['Save changes'])
    );

    expect(extractedContent.component).toEqual({
      saveChanges1: 'Save changes?',
      saveChanges: 'Save changes',
    });
    expect(modifiedCode).toContain(
      '<p>{content.saveChanges1}</p><p>{content.saveChanges}</p>'
    );
  });

  it('keeps the fields of colliding texts when one moves or is removed', () => {
    const dictionaries = declare(['Save changes?', 'Save changes']);

    expect(
      extract(['Save changes', 'Save changes?'], dictionaries).extractedContent
        .component
    ).toEqual({ saveChanges: 'Save changes?', saveChanges1: 'Save changes' });
    expect(
      extract(['Save changes'], dictionaries).extractedContent.component
    ).toEqual({ saveChanges1: 'Save changes' });
  });
});

describe('processTsxFile – Angular classes', () => {
  const transformAngular = (code: string) =>
    transform(code, {
      fileName: 'app.component.ts',
      packageName: 'angular-intlayer',
    }).code;

  it('reads a class field content through `this`, never as a variable', () => {
    const code =
      transformAngular(`import { useIntlayer } from 'angular-intlayer';
export class AppComponent {
  content = useIntlayer('app');
  title = 'Hello my world';
}`);

    expect(code).toContain("const content = () => getIntlayer('component');");
    expect(code).toContain('title = content().helloMyWorld;');
  });

  it('reads a generated getIntlayer as content, not as a signal', () => {
    const code = transformAngular(`export class AppComponent {
  greeting = computed(() => \`Hello \${this.name()} there\`);
}`);

    expect(code).toContain('content.helloNameThere({ name: this.name() })');
  });
});

describe('processTsxFile – strings before the existing call', () => {
  it('leaves a string evaluated before its content is read', () => {
    const { code } = transform(`import { useIntlayer } from 'react-intlayer';
export const Card = () => {
  const label = 'Save all changes';
  const content = useIntlayer('component');
  return <p title="Read the changes">{label} {content.title}</p>;
};`);

    expect(code).toContain("const label = 'Save all changes';");
    expect(code).toContain('title={content.readTheChanges.value}');
  });
});

describe('processTsxFile – translate="no"', () => {
  it('leaves the text and attributes of an untranslated element', () => {
    const { code } = transform(`export const Brand = () => (
  <header>
    <span translate="no" title="Acme Rocket Studio">Acme Rocket Studio</span>
    <p>Welcome to the studio</p>
  </header>
);`);

    expect(code).toContain(
      '<span translate="no" title="Acme Rocket Studio">Acme Rocket Studio</span>'
    );
    expect(code).toContain('{content.welcomeToTheStudio}');
  });
});

describe('processTsxFile – Flow', () => {
  it('parses a JavaScript file marked @flow', () => {
    const { code } = transform(
      `// @flow
type Props = {| name: ?string |};

export const Greeting = ({ name }: Props) => <p>Welcome back home</p>;`,
      { fileName: 'Greeting.js' }
    );

    expect(code).toContain('type Props = {| name: ?string |};');
    expect(code).toContain('<p>{content.welcomeBackHome}</p>');
  });
});

describe('processTsxFile – functions providing the content', () => {
  it('shares the hook of a component with the ones nested in it', () => {
    const { code } = transform(`export const List = () => {
  const Row = () => <li>Nested row label</li>;
  return <ul><Row /></ul>;
};
export const Footer = () => <p>Another component here</p>;`);

    expect(code.match(/useIntlayer\('component'\)/g)).toHaveLength(2);
    expect(code).toContain(
      'const Row = () => <li>{content.nestedRowLabel}</li>'
    );
  });

  it('reads the content of the component in a list callback', () => {
    const { code, content } = transform(
      `export const Cart = ({ items }) => (
  <ul>{items.map((item) => <li key={item.id}>Buy {item.name} now</li>)}</ul>
);`
    );

    expect(code.match(/useIntlayer\('component'\)/g)).toHaveLength(1);
    expect(code).toContain('{content.buyNameNow({ name: item.name })}');
    expect(content).toEqual({ component: { buyNameNow: 'Buy {{name}} now' } });
  });

  it('gives a class component no hook', () => {
    const { code } = transform(`export class Page extends Component {
  title = 'Class field title';
  render() { return <p>Hello from a class</p>; }
}`);

    expect(code).not.toContain('useIntlayer');
    expect(code).toContain("const content = () => getIntlayer('component');");
    expect(code).toContain('title = content().classFieldTitle;');
    expect(code).toContain('<p>{content().helloFromAClass}</p>');
  });
});

describe('processTsxFile – selected values', () => {
  it('extracts the texts behind ternaries and logical operators', () => {
    const { content } =
      transform(`export const Status = ({ count, isBusy, name }) => (
  <p>{isBusy && 'Please wait'}{count > 0 ? <b>Some items</b> : 'No items'}{name ?? 'Unknown user'}</p>
);`);

    expect(Object.values(content.component!)).toEqual([
      'Please wait',
      'Some items',
      'No items',
      'Unknown user',
    ]);
  });

  it('extracts every form of an attribute value', () => {
    const { code } = transform(
      'export const Field = () => <input aria-label="Search field" placeholder={\'Type here\'} title={`Nice title`} name="Field Name" className="Field Wrapper" />;'
    );

    expect(code).toContain(
      '<input aria-label={content.searchField.value} placeholder={content.typeHere.value} title={content.niceTitle.value} name="Field Name" className="Field Wrapper" />'
    );
  });
});

describe('processTsxFile – entities', () => {
  it('stores the decoded text of children and attributes', () => {
    const { content } = transform(
      `export const Card = () => <p title="Tom &amp; Jerry">Cats &lt;and&gt; mice &copy;</p>;`
    );

    expect(Object.values(content.component!)).toEqual([
      'Tom & Jerry',
      'Cats <and> mice ©',
    ]);
  });
});

describe('processTsxFile – position of the injected code', () => {
  it('keeps `use client` first and reads the client entry', () => {
    const { code } = transform(
      `'use client';
export default function Page() { return <p>Hello client page</p>; }`,
      { packageName: 'next-intlayer' }
    );

    expect(code).toStartWith(
      `'use client';\nimport { useIntlayer } from 'next-intlayer';`
    );
  });

  it('reads a server action through getIntlayer on each call', () => {
    const { code } = transform(
      `'use server';
export async function save() { return { message: 'Saved with success' }; }`,
      { fileName: 'actions.ts', packageName: 'next-intlayer' }
    );

    expect(code).toStartWith(
      `'use server';\nimport { getIntlayer } from 'intlayer';`
    );
    expect(code).toContain('return { message: content.savedWithSuccess };');
  });

  it('keeps a shebang on the first line', () => {
    const { code } = transform(
      `#!/usr/bin/env node
export const getGreeting = () => 'Hello from the shell';`,
      { fileName: 'cli.ts' }
    );

    expect(code).toStartWith('#!/usr/bin/env node\nimport { getIntlayer }');
  });

  it('gives generic components a block body', () => {
    const { code } = transform(
      `export const Picker = <Item,>({ item }: { item: Item }) => <Select<Item> label="Pick an item" />;`
    );

    expect(code).toContain('<Item,>({ item }: { item: Item }) => {');
    expect(code).toContain('<Select<Item> label={content.pickAnItem.value} />');
  });
});

describe('processTsxFile – nothing to extract', () => {
  it.each([
    ['class names', `cn('Card wrapper', isOpen && 'Card open')`],
    ['a module name', `import('Some module')`],
    ['a log', `console.log('Something was logged')`],
    ['a compared value', `status === 'Some status'`],
    ['a URL', `'https://intlayer.org/doc'`],
    ['a template of placeholders', '`${width} – ${height}`'],
    ['dimensions', '`${width} x ${height}`'],
    [
      'a cache key',
      `useQuery({ queryKey: ['Project list', { sort: 'By name' }] })`,
    ],
    ['a tagged template', 'gql`Some query text`'],
  ])('leaves %s as written', (_name, expression) => {
    expect(
      processTsxFile(
        `${BASE_DIR}/src/helper.ts`,
        'component',
        'react-intlayer',
        configuration,
        false,
        {},
        `export const getValue = () => ${expression};`
      )
    ).toBeNull();
  });

  it('finds nothing left in a file already extracted', () => {
    const { code } =
      transform(`export const Card = ({ count, label = 'Default label' }) => (
  <article title="Card title">
    <h2>{label}</h2>
    <p>You have {count} messages</p>
    {count > 0 ? <a href="/inbox">Open the inbox</a> : 'Nothing new'}
  </article>
);`);

    expect(
      processTsxFile(
        `${BASE_DIR}/src/Component.tsx`,
        'component',
        'react-intlayer',
        configuration,
        false,
        {},
        code
      )
    ).toBeNull();
  });
});
