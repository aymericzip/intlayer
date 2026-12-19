import { describe, expect, it } from 'bun:test';
import { intlayerSvelteExtract } from './svelte-intlayer-extract';

// ── Shared test utilities ────────────────────────────────────────────────────

const generateKey = (text: string, existingKeys: Set<string>): string => {
  let key = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\s_-]+/g, ' ')
    .replace(/[^\p{L}\p{N} ]/gu, '')
    .trim()
    .split(' ')
    .filter(Boolean)
    .slice(0, 5)
    .map((word, i) =>
      i === 0
        ? word.toLowerCase()
        : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    )
    .join('');

  if (!key) key = 'content';
  if (existingKeys.has(key)) {
    let n = 1;
    while (existingKeys.has(`${key}${n}`)) n++;
    key = `${key}${n}`;
  }
  return key;
};

const shouldExtract = (text: string): boolean => {
  const t = text.trim();
  if (!t) return false;
  if (!t.includes(' ')) return false;
  if (!/^[A-Z]/.test(t)) return false;
  if (t.startsWith('{') || t.startsWith('v-')) return false;
  return true;
};

const ATTRS = ['title', 'placeholder', 'alt', 'aria-label', 'label'] as const;

const extract = (code: string, dictionaryKey = 'app') =>
  intlayerSvelteExtract(code, '/src/App.svelte', {
    packageName: 'svelte-intlayer',
    dictionaryKey,
    shouldExtract,
    generateKey,
    attributesToExtract: ATTRS,
  });

// ── Tests ────────────────────────────────────────────────────────────────────

describe('intlayerSvelteExtract – template text', () => {
  it('extracts plain text and replaces it with {$content.key}', () => {
    const code = `
<script>
</script>
<h1>Hello World</h1>
`;
    const result = extract(code);
    expect(result).not.toBeNull();
    expect(result!.extracted).toBe(true);
    expect(result!.code).toContain('{$content.helloWorld}');
    expect(result!.code).not.toContain('Hello World');
  });

  it('skips single-word text', () => {
    const code = `
<script>
</script>
<h1>Intlayer</h1>
`;
    const result = extract(code);
    expect(result).toBeNull();
  });

  it('skips lowercase-starting text', () => {
    const code = `
<script>
</script>
<p>lower case sentence</p>
`;
    const result = extract(code);
    expect(result).toBeNull();
  });

  it('extracts multiple text nodes', () => {
    const code = `
<script>
</script>
<h1>Hello World</h1>
<p>Welcome Back</p>
`;
    const result = extract(code);
    expect(result).not.toBeNull();
    expect(result!.code).toContain('{$content.helloWorld}');
    expect(result!.code).toContain('{$content.welcomeBack}');
  });
});

describe('intlayerSvelteExtract – template attributes', () => {
  it('extracts placeholder attribute and replaces with placeholder={$content.key}', () => {
    const code = `
<script>
</script>
<input placeholder="Enter Name" />
`;
    const result = extract(code);
    expect(result).not.toBeNull();
    expect(result!.code).toContain('placeholder={$content.enterName}');
    expect(result!.code).not.toContain('placeholder="Enter Name"');
  });

  it('extracts aria-label attribute', () => {
    const code = `
<script>
</script>
<div aria-label="Hello World"></div>
`;
    const result = extract(code);
    expect(result).not.toBeNull();
    expect(result!.code).toContain('aria-label={$content.helloWorld}');
  });

  it('ignores non-extractable attributes (e.g. class, src)', () => {
    const code = `
<script>
</script>
<img src="Some Image" class="my-class" />
`;
    const result = extract(code);
    expect(result).toBeNull();
  });
});

describe('intlayerSvelteExtract – import and hook injection', () => {
  it('injects useIntlayer import and content declaration', () => {
    const code = `
<script>
</script>
<h1>Hello World</h1>
`;
    const result = extract(code, 'app');
    expect(result).not.toBeNull();
    expect(result!.code).toContain(
      "import { useIntlayer } from 'svelte-intlayer';"
    );
    expect(result!.code).toContain("const content = useIntlayer('app');");
  });

  it('does not duplicate import when useIntlayer is already present', () => {
    const code = `
<script>
  import { useIntlayer } from 'svelte-intlayer';
  const content = useIntlayer('app');
</script>
<h1>Hello World</h1>
`;
    const result = extract(code, 'app');
    expect(result).not.toBeNull();
    const matches = result!.code.match(
      /import.*useIntlayer.*from.*svelte-intlayer/g
    );
    expect(matches?.length).toBe(1);
  });

  it('does not inject const declaration when already present', () => {
    const code = `
<script>
  import { useIntlayer } from 'svelte-intlayer';
  const content = useIntlayer('app');
</script>
<h1>Hello World</h1>
`;
    const result = extract(code, 'app');
    expect(result).not.toBeNull();
    const matches = result!.code.match(/const content = useIntlayer/g);
    expect(matches?.length).toBe(1);
  });

  it('prepends a <script> block when the component has no script', () => {
    const code = `<h1>Hello World</h1>`;
    const result = extract(code, 'app');
    expect(result).not.toBeNull();
    expect(result!.code).toContain('<script>');
    expect(result!.code).toContain(
      "import { useIntlayer } from 'svelte-intlayer';"
    );
    expect(result!.code).toContain("const content = useIntlayer('app');");
  });
});

describe('intlayerSvelteExtract – script extraction', () => {
  it('extracts string literals in script and replaces with $content.key', () => {
    const code = `
<script>
  const msg = "Hello World";
</script>
<div></div>
`;
    const result = extract(code, 'app');
    expect(result).not.toBeNull();
    // `$content` keeps `$derived` and `$:` values in sync with the locale
    expect(result!.code).toContain('$content.helloWorld');
    expect(result!.code).not.toContain('"Hello World"');
  });

  it('does not import svelte/store', () => {
    const code = `
<script>
  const msg = "Good Morning";
</script>
<h1>Hello World</h1>
`;
    const result = extract(code, 'app');
    expect(result).not.toBeNull();
    expect(result!.code).not.toContain("from 'svelte/store'");
  });

  it('does not extract strings inside useIntlayer calls', () => {
    const code = `
<script>
  import { useIntlayer } from 'svelte-intlayer';
  const content = useIntlayer('my-key');
</script>
<div></div>
`;
    const result = extract(code, 'app');
    // "my-key" is single word and wouldn't pass shouldExtract anyway, but the
    // guard on useIntlayer calls should be active.
    expect(result).toBeNull();
  });

  it('returns null when nothing is extractable', () => {
    const code = `
<script>
  const x = someHelper();
</script>
<div class="container">{someVar}</div>
`;
    const result = extract(code);
    expect(result).toBeNull();
  });
});

describe('intlayerSvelteExtract – existing destructured call', () => {
  it('adds missing keys to existing destructured useIntlayer and uses bare key in template', () => {
    const code = `
<script>
  import { useIntlayer } from 'svelte-intlayer';
  const { title } = useIntlayer('app');
</script>
<h1>{title}</h1>
<p>New paragraph text</p>
`;
    const result = extract(code, 'app');
    expect(result).not.toBeNull();

    // Template text replaced with bare key (no '$content.' prefix)
    expect(result!.code).toContain('{newParagraphText}');
    expect(result!.code).not.toContain('{$content.newParagraphText}');

    // Missing key added to the existing destructuring
    expect(result!.code).toMatch(/\{\s*title,\s*newParagraphText\s*\}/);

    // No duplicate useIntlayer call injected
    const callCount = (result!.code.match(/useIntlayer\(/g) ?? []).length;
    expect(callCount).toBe(1);
  });

  it('adds missing keys for extractable attributes when call is destructured', () => {
    const code = `
<script>
  import { useIntlayer } from 'svelte-intlayer';
  const { title } = useIntlayer('app');
</script>
<input placeholder="Enter Email" />
`;
    const result = extract(code, 'app');
    expect(result).not.toBeNull();

    // Attribute replaced with bare key (no '$content.' prefix)
    expect(result!.code).toContain('placeholder={enterEmail}');
    expect(result!.code).not.toContain('placeholder={$content.enterEmail}');

    // Key added to destructuring
    expect(result!.code).toMatch(/\{\s*title,\s*enterEmail\s*\}/);

    const callCount = (result!.code.match(/useIntlayer\(/g) ?? []).length;
    expect(callCount).toBe(1);
  });

  it('does not inject new content declaration when existing call is destructured', () => {
    const code = `
<script>
  import { useIntlayer } from 'svelte-intlayer';
  const { title, description } = useIntlayer('app');
</script>
<h1>Hello World</h1>
`;
    const result = extract(code, 'app');
    expect(result).not.toBeNull();

    // No 'const content = useIntlayer' should be injected
    expect(result!.code).not.toMatch(/const content = useIntlayer/);

    const callCount = (result!.code.match(/useIntlayer\(/g) ?? []).length;
    expect(callCount).toBe(1);
  });

  it('handles destructured call with extractable script strings — no svelte/store import', () => {
    const code = `
<script>
  import { useIntlayer } from 'svelte-intlayer';
  const { title } = useIntlayer('app');
  const label = "Submit Button";
</script>
<div></div>
`;
    const result = extract(code, 'app');
    expect(result).not.toBeNull();

    // Script string replaced with bare key (no '$content.' prefix)
    expect(result!.code).toContain('submitButton');
    expect(result!.code).not.toContain('$content.submitButton');

    // Key added to destructuring
    expect(result!.code).toMatch(/\{\s*title,\s*submitButton\s*\}/);

    // No svelte/store import needed for destructured plain values
    expect(result!.code).not.toContain("from 'svelte/store'");

    const callCount = (result!.code.match(/useIntlayer\(/g) ?? []).length;
    expect(callCount).toBe(1);
  });
});

describe('intlayerSvelteExtract – insertion (mixed text + expression tags)', () => {
  it('extracts mixed text and expression tag as insertion content', () => {
    const code = `
<script>
</script>
<p>Hello {name}!</p>
`;
    const result = extract(code);
    expect(result).not.toBeNull();
    expect(result!.extracted).toBe(true);
    // Template replaced with function call
    expect(result!.code).toContain('{$content.helloName({ name: name })}');
    // Original text removed
    expect(result!.code).not.toContain('Hello {name}!');
  });

  it('extracts mixed content with member expression variable', () => {
    const code = `
<script>
</script>
<p>Welcome {user.name}!</p>
`;
    const result = extract(code);
    expect(result).not.toBeNull();
    expect(result!.code).toContain(
      '{$content.welcomeName({ name: user.name })}'
    );
  });

  it('does not extract element with only expression tag (no significant text)', () => {
    const code = `
<script>
</script>
<p>{name}</p>
`;
    const result = extract(code);
    expect(result).toBeNull();
  });
});

describe('intlayerSvelteExtract – onExtract callback', () => {
  it('calls onExtract with extracted content map', () => {
    const code = `
<script>
</script>
<h1>Hello World</h1>
`;
    const results: Record<string, string>[] = [];
    intlayerSvelteExtract(code, '/src/App.svelte', {
      dictionaryKey: 'app',
      shouldExtract,
      generateKey,
      attributesToExtract: ATTRS,
      onExtract: (r) => results.push(r.content),
    });
    expect(results).toHaveLength(1);
    expect(results[0]).toHaveProperty('helloWorld', 'Hello World');
  });
});

// ─── Full component transformation snapshots ─────────────────────────────────
// These tests document the exact before → after output.
// Run `bun test --update-snapshots` to refresh.

describe('transformation snapshot – Svelte', () => {
  it('transforms a component with template text, attributes and script strings', () => {
    const code = `<script>
  const msg = "Sign In Now";
</script>
<section>
  <h1>Welcome Back</h1>
  <p>Discover all the features below.</p>
  <input placeholder="Enter your email" />
  <button>Get Started Now</button>
</section>
`;
    const result = extract(code, 'my-component');
    expect(result?.code).toMatchInlineSnapshot(`
      "<script>
        import { useIntlayer } from 'svelte-intlayer';
        const content = useIntlayer('my-component');

        const msg = $content.signInNow;
      </script>
      <section>
        <h1>{$content.welcomeBack}</h1>
        <p>{$content.discoverAllTheFeaturesBelow}</p>
        <input placeholder={$content.enterYourEmail} />
        <button>{$content.getStartedNow}</button>
      </section>
      "
    `);
  });

  it('transforms a component with mixed text and expression tags (insertion)', () => {
    const code = `<script>
</script>
<p>Hello {name}!</p>
`;
    const result = extract(code, 'my-component');
    expect(result?.code).toMatchInlineSnapshot(`
      "<script>
        import { useIntlayer } from 'svelte-intlayer';
        const content = useIntlayer('my-component');

      </script>
      <p>{$content.helloName({ name: name })}</p>
      "
    `);
  });

  it('transforms a component that already has a destructured useIntlayer call', () => {
    const code = `<script>
  import { useIntlayer } from 'svelte-intlayer';
  const { title } = useIntlayer('my-component');
</script>
<div>
  <h1>{title}</h1>
  <p>New paragraph text</p>
  <input placeholder="Enter your email" />
</div>
`;
    const result = extract(code, 'my-component');
    expect(result?.code).toMatchInlineSnapshot(`
      "<script>
        import { useIntlayer } from 'svelte-intlayer';
        const { title, newParagraphText, enterYourEmail } = useIntlayer('my-component');
      </script>
      <div>
        <h1>{title}</h1>
        <p>{newParagraphText}</p>
        <input placeholder={enterYourEmail} />
      </div>
      "
    `);
  });

  it('transforms a component with no existing script block', () => {
    const code = `<section>
  <h1>Welcome Back</h1>
  <input placeholder="Enter your email" />
</section>
`;
    const result = extract(code, 'my-component');
    expect(result?.code).toMatchInlineSnapshot(`
      "<script>
        import { useIntlayer } from 'svelte-intlayer';
        const content = useIntlayer('my-component');
      </script>

      <section>
        <h1>{$content.welcomeBack}</h1>
        <input placeholder={$content.enterYourEmail} />
      </section>
      "
    `);
  });
});

describe('intlayerSvelteExtract – ignore directives', () => {
  it('leaves a file marked intlayer-ignore-file untouched', () => {
    const code = `<!-- intlayer-ignore-file -->
<h1>Welcome home</h1>
`;

    expect(extract(code)).toBeNull();
  });

  it('skips the element after an intlayer-ignore-next-line comment', () => {
    const code = `<div>
  <!-- intlayer-ignore-next-line -->
  <p title="John Doe page">
    John Doe
  </p>
  <p>Welcome home</p>
</div>
`;
    const result = extract(code);

    expect(result?.code).toContain('John Doe');
    expect(result?.code).toContain('title="John Doe page"');
    expect(result?.code).not.toContain('content.johnDoe');
    expect(result?.code).toContain('content.welcomeHome');
  });

  it('skips a script string on a line marked intlayer-ignore-line', () => {
    const code = `<script>
  const author = 'John Doe'; // intlayer-ignore-line
  const title = 'Welcome home';
</script>

<p>{title}</p>
`;
    const result = extract(code);

    expect(result?.code).toContain("'John Doe'");
    expect(result?.code).not.toContain('johnDoe');
    expect(result?.code).toContain('welcomeHome');
  });
});

describe('intlayerSvelteExtract – attribute predicate', () => {
  it('passes the element name of each attribute', () => {
    const seenElements: Array<string | undefined> = [];

    const result = intlayerSvelteExtract(
      `
<SettingsRow hint="Applies to every window" />
<div hint="Not a component prop"></div>
`,
      '/src/App.svelte',
      {
        packageName: 'svelte-intlayer',
        dictionaryKey: 'app',
        shouldExtract,
        generateKey,
        isTranslatableAttribute: (elementName, attributeName) => {
          seenElements.push(elementName);
          return attributeName === 'hint' && elementName === 'SettingsRow';
        },
      }
    );

    expect(seenElements).toEqual(['SettingsRow', 'div']);
    expect(result?.code).toContain('hint={$content.appliesToEveryWindow}');
    expect(result?.code).toContain('<div hint="Not a component prop"></div>');
  });
});

describe('intlayerSvelteExtract – output faithful to the source', () => {
  const transform = (markup: string, script = '') =>
    extract(`<script lang="ts">\n${script}\n</script>\n${markup}`)?.code;

  it('gives every interpolated expression a valid, unique variable', () => {
    expect(
      transform(
        '<p>From {a.name} to {b.name}, {format(total)} for {count + 1}</p>'
      )
    ).toContain(
      '({ name: a.name, name2: b.name, format: format(total), value: count + 1 })'
    );
  });

  it('keeps the spaces between a text and the elements around it', () => {
    expect(
      transform('<p>Hello there <b>World wide</b> My friend</p>')
    ).toContain(
      '<p>{$content.helloThere} <b>{$content.worldWide}</b> {$content.myFriend}</p>'
    );
  });

  it('leaves types and compared values untouched', () => {
    const script = `type Status = 'Some Status';
const isDone = step === 'Last Step';`;

    expect(transform('<p>Hello world</p>', script)).toContain(script);
  });
});

describe('intlayerSvelteExtract – translate="no"', () => {
  it('leaves the text and attributes of an untranslated element', () => {
    const result = extract(`
<span translate="no" title="Acme Rocket Studio">Acme Rocket Studio</span>
<p>Welcome to the studio</p>
`);

    expect(result!.code).toContain(
      '<span translate="no" title="Acme Rocket Studio">Acme Rocket Studio</span>'
    );
    expect(result!.code).toContain('{$content.welcomeToTheStudio}');
  });
});
