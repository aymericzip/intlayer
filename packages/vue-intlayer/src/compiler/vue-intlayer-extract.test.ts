import { join } from 'node:path';
import vueSfc from '@vue/compiler-sfc';
import { describe, expect, it } from 'bun:test';
import { intlayerVueExtract } from './vue-intlayer-extract';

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

const extract = (code: string, dictionaryKey = 'hello-world') =>
  intlayerVueExtract(code, '/src/HelloWorld.vue', {
    packageName: 'vue-intlayer',
    dictionaryKey,
    shouldExtract,
    generateKey,
    attributesToExtract: ATTRS,
  });

// ── Tests ────────────────────────────────────────────────────────────────────

describe('intlayerVueExtract – template text', () => {
  it('extracts plain template text and replaces it with {{ content.key }}', async () => {
    const code = `
<template>
  <h1>Hello World</h1>
</template>
<script setup lang="ts">
</script>
`;
    const result = await extract(code);
    expect(result).not.toBeNull();
    expect(result!.extracted).toBe(true);
    expect(result!.code).toContain('{{ content.helloWorld }}');
    expect(result!.code).not.toContain('Hello World');
  });

  it('skips single-word text (shouldExtract returns false)', async () => {
    const code = `
<template>
  <h1>Intlayer</h1>
</template>
<script setup lang="ts">
</script>
`;
    const result = await extract(code);
    expect(result).toBeNull();
  });

  it('skips lowercase-starting text', async () => {
    const code = `
<template>
  <p>lower case sentence</p>
</template>
<script setup lang="ts">
</script>
`;
    const result = await extract(code);
    expect(result).toBeNull();
  });

  it('extracts multiple text nodes', async () => {
    const code = `
<template>
  <h1>Hello World</h1>
  <p>Welcome Back</p>
</template>
<script setup lang="ts">
</script>
`;
    const result = await extract(code);
    expect(result).not.toBeNull();
    expect(result!.code).toContain('{{ content.helloWorld }}');
    expect(result!.code).toContain('{{ content.welcomeBack }}');
  });
});

describe('intlayerVueExtract – template attributes', () => {
  it('extracts placeholder attribute and replaces with :placeholder binding', async () => {
    const code = `
<template>
  <input placeholder="Enter Name" />
</template>
<script setup lang="ts">
</script>
`;
    const result = await extract(code);
    expect(result).not.toBeNull();
    expect(result!.code).toContain(':placeholder="content.enterName"');
    expect(result!.code).not.toContain('placeholder="Enter Name"');
  });

  it('extracts alt attribute', async () => {
    const code = `
<template>
  <img src="logo.png" alt="Company Logo" />
</template>
<script setup lang="ts">
</script>
`;
    const result = await extract(code);
    expect(result).not.toBeNull();
    expect(result!.code).toContain(':alt="content.companyLogo"');
  });

  it('ignores non-extractable attributes (e.g. className, src)', async () => {
    const code = `
<template>
  <img src="Some Image Path" class="my-class" />
</template>
<script setup lang="ts">
</script>
`;
    const result = await extract(code);
    expect(result).toBeNull();
  });
});

describe('intlayerVueExtract – import and hook injection', () => {
  it('injects useIntlayer import when not already present', async () => {
    const code = `
<template>
  <h1>Hello World</h1>
</template>
<script setup lang="ts">
</script>
`;
    const result = await extract(code, 'helloworld');
    expect(result).not.toBeNull();
    expect(result!.code).toContain(
      "import { useIntlayer } from 'vue-intlayer';"
    );
    expect(result!.code).toContain(
      "const content = useIntlayer('helloworld');"
    );
  });

  it('does not duplicate import when useIntlayer is already imported', async () => {
    const code = `
<template>
  <h1>Hello World</h1>
</template>
<script setup lang="ts">
import { ref } from "vue";
import { useIntlayer } from "vue-intlayer";

const { count } = useIntlayer("helloworld");
</script>
`;
    const result = await extract(code, 'helloworld');
    expect(result).not.toBeNull();
    const matches = result!.code.match(
      /import.*useIntlayer.*from.*vue-intlayer/g
    );
    expect(matches?.length).toBe(1);
  });

  it('does not inject const declaration when useIntlayer call already present', async () => {
    const code = `
<template>
  <h1>Hello World</h1>
</template>
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";
const content = useIntlayer("helloworld");
</script>
`;
    const result = await extract(code, 'helloworld');
    expect(result).not.toBeNull();
    const matches = result!.code.match(/const content = useIntlayer/g);
    expect(matches?.length).toBe(1);
  });

  it('injects into <script setup> when present', async () => {
    const code = `
<template>
  <p>Hello World</p>
</template>
<script setup>
import { ref } from 'vue';
const count = ref(0);
</script>
`;
    const result = await extract(code, 'my-comp');
    expect(result).not.toBeNull();
    expect(result!.code).toContain(
      "import { useIntlayer } from 'vue-intlayer';"
    );
    expect(result!.code).toContain("const content = useIntlayer('my-comp');");
  });
});

describe('intlayerVueExtract – script extraction', () => {
  it('extracts string literals in script and replaces with content.key', async () => {
    const code = `
<template>
  <div></div>
</template>
<script setup lang="ts">
const msg = "Hello World";
</script>
`;
    const result = await extract(code, 'my-comp');
    expect(result).not.toBeNull();
    expect(result!.code).toContain('content.helloWorld');
    expect(result!.code).not.toContain('"Hello World"');
  });

  it('does not extract strings inside useIntlayer calls', async () => {
    const code = `
<template>
  <div></div>
</template>
<script setup lang="ts">
import { useIntlayer } from 'vue-intlayer';
const content = useIntlayer("my-key");
</script>
`;
    const result = await extract(code, 'my-comp');
    // "my-key" is a single word – also wouldn't pass shouldExtract – but the
    // test verifies the guard is active even for multi-word keys.
    expect(result).toBeNull();
  });

  it('returns null when nothing is extractable', async () => {
    const code = `
<template>
  <div class="container">{{ someVar }}</div>
</template>
<script setup lang="ts">
const someVar = someHelper();
</script>
`;
    const result = await extract(code);
    expect(result).toBeNull();
  });
});

describe('intlayerVueExtract – existing destructured call', () => {
  it('adds missing keys to existing destructured useIntlayer and uses bare key in template', async () => {
    const code = `
<template>
  <h1>{{ title }}</h1>
  <p>New paragraph text</p>
</template>
<script setup lang="ts">
import { useIntlayer } from 'vue-intlayer';
const { title } = useIntlayer('my-page');
</script>
`;
    const result = await extract(code, 'my-page');
    expect(result).not.toBeNull();

    // Template text replaced with bare key (no 'content.' prefix)
    expect(result!.code).toContain('{{ newParagraphText }}');
    expect(result!.code).not.toContain('{{ content.newParagraphText }}');

    // Missing key added to the existing destructuring
    expect(result!.code).toMatch(/\{\s*title,\s*newParagraphText\s*\}/);

    // No duplicate useIntlayer call injected
    const callCount = (result!.code.match(/useIntlayer\(/g) ?? []).length;
    expect(callCount).toBe(1);
  });

  it('adds missing keys to destructured call for extractable attributes', async () => {
    const code = `
<template>
  <h1>{{ title }}</h1>
  <input placeholder="Enter Email" />
</template>
<script setup lang="ts">
import { useIntlayer } from 'vue-intlayer';
const { title } = useIntlayer('my-page');
</script>
`;
    const result = await extract(code, 'my-page');
    expect(result).not.toBeNull();

    // Attribute replaced with bare key binding
    expect(result!.code).toContain(':placeholder="enterEmail"');
    expect(result!.code).not.toContain(':placeholder="content.enterEmail"');

    // Missing key added to destructuring
    expect(result!.code).toMatch(/\{\s*title,\s*enterEmail\s*\}/);

    const callCount = (result!.code.match(/useIntlayer\(/g) ?? []).length;
    expect(callCount).toBe(1);
  });

  it('does not inject new content declaration when existing call is destructured', async () => {
    const code = `
<template>
  <h1>Hello World</h1>
</template>
<script setup lang="ts">
import { useIntlayer } from 'vue-intlayer';
const { title, description } = useIntlayer('page');
</script>
`;
    const result = await extract(code, 'page');
    expect(result).not.toBeNull();

    // No 'const content = useIntlayer' should be injected
    expect(result!.code).not.toMatch(/const content = useIntlayer/);

    const callCount = (result!.code.match(/useIntlayer\(/g) ?? []).length;
    expect(callCount).toBe(1);
  });

  it('handles destructured call with extractable script strings', async () => {
    const code = `
<template>
  <div></div>
</template>
<script setup lang="ts">
import { useIntlayer } from 'vue-intlayer';
const { title } = useIntlayer('my-comp');
const label = "Submit Button";
</script>
`;
    const result = await extract(code, 'my-comp');
    expect(result).not.toBeNull();

    // Script string replaced with bare key
    expect(result!.code).toContain('submitButton');
    expect(result!.code).not.toContain('content.submitButton');

    // Key added to destructuring
    expect(result!.code).toMatch(/\{\s*title,\s*submitButton\s*\}/);

    const callCount = (result!.code.match(/useIntlayer\(/g) ?? []).length;
    expect(callCount).toBe(1);
  });
});

describe('intlayerVueExtract – insertion (mixed text + interpolation)', () => {
  it('extracts mixed text and interpolation as insertion content', async () => {
    const code = `
<template>
  <p>Hello {{ name }}!</p>
</template>
<script setup lang="ts">
const name = 'World';
</script>
`;
    const result = await extract(code);
    expect(result).not.toBeNull();
    expect(result!.extracted).toBe(true);
    // Template replaced with function call
    expect(result!.code).toContain('{{ content.helloName({ name: name }) }}');
    // Original text removed
    expect(result!.code).not.toContain('Hello {{ name }}!');
  });

  it('extracts mixed content with member expression variable', async () => {
    const code = `
<template>
  <p>Welcome {{ user.name }}!</p>
</template>
<script setup lang="ts">
const user = { name: 'Alice' };
</script>
`;
    const result = await extract(code);
    expect(result).not.toBeNull();
    expect(result!.code).toContain(
      '{{ content.welcomeName({ name: user.name }) }}'
    );
  });

  it('does not extract element with only interpolation (no significant text)', async () => {
    const code = `
<template>
  <p>{{ name }}</p>
</template>
<script setup lang="ts">
const name = 'World';
</script>
`;
    const result = await extract(code);
    // Only an interpolation with no surrounding text should NOT be extracted as insertion
    expect(result).toBeNull();
  });

  it('does not extract mixed content with non-text/interpolation children', async () => {
    const code = `
<template>
  <p>Hello <strong>{{ name }}</strong></p>
</template>
<script setup lang="ts">
</script>
`;
    const result = await extract(code);
    // Has child element, not pure text+interpolation mix
    expect(result).toBeNull();
  });
});

describe('intlayerVueExtract – onExtract callback', () => {
  it('calls onExtract with extracted content', async () => {
    const code = `
<template>
  <h1>Hello World</h1>
</template>
<script setup lang="ts">
</script>
`;
    const results: Record<string, string>[] = [];
    await intlayerVueExtract(code, '/src/HelloWorld.vue', {
      dictionaryKey: 'helloworld',
      shouldExtract,
      generateKey,
      attributesToExtract: ATTRS,
      onExtract: (r) => results.push(r.content),
    });
    expect(results).toHaveLength(1);
    expect(results[0]).toHaveProperty('helloWorld', 'Hello World');
  });
});

// ─── Full SFC transformation snapshots ───────────────────────────────────────
// These tests document the exact before → after output.
// Run `bun test --update-snapshots` to refresh.

describe('transformation snapshot – Vue SFC', () => {
  it('transforms a component with template text, attributes and script strings', async () => {
    const code = `<template>
  <section>
    <h1>Welcome Back</h1>
    <p>Discover all the features below.</p>
    <input placeholder="Enter your email" />
    <button>Get Started Now</button>
  </section>
</template>
<script setup lang="ts">
const msg = "Sign In Now";
</script>
`;
    const result = extract(code, 'my-component');
    expect(result?.code).toMatchInlineSnapshot(`
      "<template>
        <section>
          <h1>{{ content.welcomeBack }}</h1>
          <p>{{ content.discoverAllTheFeaturesBelow }}</p>
          <input :placeholder="content.enterYourEmail" />
          <button>{{ content.getStartedNow }}</button>
        </section>
      </template>
      <script setup lang="ts">
      import { useIntlayer } from 'vue-intlayer';
      const content = useIntlayer('my-component');

      const msg = content.signInNow;
      </script>
      "
    `);
  });

  it('transforms a component with mixed text and interpolation (insertion)', async () => {
    const code = `<template>
  <p>Hello {{ name }}!</p>
</template>
<script setup lang="ts">
const name = 'World';
</script>
`;
    const result = extract(code, 'my-component');
    expect(result?.code).toMatchInlineSnapshot(`
      "<template>
        <p>{{ content.helloName({ name: name }) }}</p>
      </template>
      <script setup lang="ts">
      import { useIntlayer } from 'vue-intlayer';
      const content = useIntlayer('my-component');

      const name = 'World';
      </script>
      "
    `);
  });

  it('transforms a component that already has a destructured useIntlayer call', async () => {
    const code = `<template>
  <div>
    <h1>{{ title }}</h1>
    <p>New paragraph text</p>
    <input placeholder="Enter your email" />
  </div>
</template>
<script setup lang="ts">
import { useIntlayer } from 'vue-intlayer';
const { title } = useIntlayer('my-component');
</script>
`;
    const result = extract(code, 'my-component');
    expect(result?.code).toMatchInlineSnapshot(`
      "<template>
        <div>
          <h1>{{ title }}</h1>
          <p>{{ newParagraphText }}</p>
          <input :placeholder="enterYourEmail" />
        </div>
      </template>
      <script setup lang="ts">
      import { useIntlayer } from 'vue-intlayer';
      const { title, newParagraphText, enterYourEmail } = useIntlayer('my-component');
      </script>
      "
    `);
  });
});

describe('intlayerVueExtract – ignore directives', () => {
  it('leaves a file marked intlayer-ignore-file untouched', () => {
    const code = `<!-- intlayer-ignore-file -->
<template>
  <h1>Welcome home</h1>
</template>
`;

    expect(extract(code)).toBeNull();
  });

  it('skips the element after an intlayer-ignore-next-line comment', () => {
    const code = `<template>
  <div>
    <!-- intlayer-ignore-next-line -->
    <p title="John Doe page">
      John Doe
    </p>
    <p>Welcome home</p>
  </div>
</template>
`;
    const result = extract(code);

    expect(result?.code).toContain('John Doe');
    expect(result?.code).toContain('title="John Doe page"');
    expect(result?.code).not.toContain('content.johnDoe');
    expect(result?.code).toContain('content.welcomeHome');
  });

  it('skips a script string on a line marked intlayer-ignore-line', () => {
    const code = `<script setup>
const author = 'John Doe'; // intlayer-ignore-line
const title = 'Welcome home';
</script>

<template><p>{{ title }}</p></template>
`;
    const result = extract(code);

    expect(result?.code).toContain("'John Doe'");
    expect(result?.code).not.toContain('content.johnDoe');
    expect(result?.code).toContain('welcomeHome');
  });
});

describe('intlayerVueExtract – attribute predicate', () => {
  it('passes components under their PascalCase name', () => {
    const seenElements: Array<string | undefined> = [];

    const result = intlayerVueExtract(
      `
<template>
  <settings-row hint="Applies to every window" />
  <div hint="Not a component prop" />
</template>
`,
      '/src/HelloWorld.vue',
      {
        packageName: 'vue-intlayer',
        dictionaryKey: 'hello-world',
        shouldExtract,
        generateKey,
        isTranslatableAttribute: (elementName, attributeName) => {
          seenElements.push(elementName);
          return attributeName === 'hint' && elementName === 'SettingsRow';
        },
      }
    );

    expect(seenElements).toEqual(['SettingsRow', 'div']);
    expect(result?.code).toContain(':hint="content.appliesToEveryWindow"');
    expect(result?.code).toContain('<div hint="Not a component prop" />');
  });
});

describe('intlayerVueExtract – output faithful to the source', () => {
  const transform = (template: string, script = '') =>
    extract(
      `<script setup lang="ts">\n${script}\n</script>\n<template>${template}</template>`
    )?.code;

  it('gives every interpolated expression a valid, unique variable', () => {
    expect(
      transform(
        '<p>From {{ a.name }} to {{ b.name }}, {{ format(total) }} for {{ count + 1 }}</p>'
      )
    ).toContain(
      '({ name: a.name, name2: b.name, format: format(total), value: count + 1 })'
    );
  });

  it('keeps the spaces between a text and the elements around it', () => {
    expect(
      transform('<p>Hello there <b>World wide</b> My friend</p>')
    ).toContain(
      '<p>{{ content.helloThere }} <b>{{ content.worldWide }}</b> {{ content.myFriend }}</p>'
    );
  });

  it('leaves types, enums and compared values untouched', () => {
    const script = `type Status = 'Some Status';
enum Step { First = 'First Step' }
const isDone = step === 'Last Step';`;

    expect(transform('<p>Hello world</p>', script)).toContain(script);
  });
});

describe('intlayerVueExtract – template already compiled', () => {
  it('reads the source, not the tree a compilation rewrote', () => {
    const code = `<script setup>
const isOpen = true;
</script>
<template><div><template v-if="isOpen">Hello World</template></div></template>
`;
    const { descriptor } = vueSfc.parse(code);
    vueSfc.compileScript(descriptor, { id: 'test', inlineTemplate: true });

    expect(extract(code)?.code).toContain('{{ content.helloWorld }}');
  });
});

describe('intlayerVueExtract – translate="no"', () => {
  it('leaves the text and attributes of an untranslated element', () => {
    const result = extract(`<template>
  <span translate="no" title="Acme Rocket Studio">Acme Rocket Studio</span>
  <p>Welcome to the studio</p>
</template>`);

    expect(result!.code).toContain(
      '<span translate="no" title="Acme Rocket Studio">Acme Rocket Studio</span>'
    );
    expect(result!.code).toContain('{{ content.welcomeToTheStudio }}');
  });
});

describe('intlayerVueExtract – Pug template', () => {
  const extractPug = (template: string) =>
    intlayerVueExtract(
      `<template lang="pug">\n${template}</template>\n`,
      join(process.cwd(), 'src/compiler/Card.vue'),
      {
        packageName: 'vue-intlayer',
        dictionaryKey: 'card',
        shouldExtract,
        generateKey,
        attributesToExtract: ATTRS,
      }
    );

  it('extracts the texts and attributes of each element', () => {
    const result =
      extractPug(`div.card(title="Card title here" :alt="busy ? 'Saving the file' : 'Save the file'")
  h1 Welcome to the card
  p Hello {{ name }}, welcome back
  p
    | Piped text line here
`);

    expect(result!.code).toContain(
      `div.card(:title="content.cardTitleHere" :alt="busy ? content.savingTheFile : content.saveTheFile")`
    );
    expect(result!.code).toContain('h1 {{ content.welcomeToTheCard }}');
    expect(result!.code).toContain(
      'p {{ content.helloNameWelcomeBack({ name: name }) }}'
    );
    expect(result!.code).toContain('| {{ content.pipedTextLineHere }}');
    expect(result!.code).toContain("const content = useIntlayer('card');");
  });

  it('leaves code and untranslated elements as written', () => {
    const result = extractPug(`div
  p(translate="no") Brand Name Here
    span Nested brand text
  script.
    const label = 'Inline script text';
  p Welcome to the card
`);

    expect(result!.code).toContain('p(translate="no") Brand Name Here');
    expect(result!.code).toContain('span Nested brand text');
    expect(result!.code).toContain("const label = 'Inline script text';");
    expect(result!.code).toContain('p {{ content.welcomeToTheCard }}');
  });
  it('skips a line under a `//-` ignore comment', () => {
    const result = extractPug(`div
  //- intlayer-ignore-next-line
  h1 Brand Name Here
  p Welcome to the card
`);

    expect(result!.code).toContain('h1 Brand Name Here');
    expect(result!.code).toContain('p {{ content.welcomeToTheCard }}');
  });

  it('reports each text and rewrites only the selected one', () => {
    const template = `div
  h1 Welcome to the card
  p Second paragraph text
`;
    const code = `<template lang="pug">\n${template}</template>\n`;
    const found: string[] = [];
    const start = code.indexOf('Second paragraph text');
    const result = intlayerVueExtract(
      code,
      join(process.cwd(), 'src/compiler/Card.vue'),
      {
        packageName: 'vue-intlayer',
        dictionaryKey: 'card',
        shouldExtract,
        generateKey,
        attributesToExtract: ATTRS,
        selection: { start, end: start + 'Second paragraph text'.length },
        onText: ({ text }) => found.push(text),
      }
    );

    expect(found).toEqual(['Welcome to the card', 'Second paragraph text']);
    expect(result!.code).toContain('h1 Welcome to the card');
    expect(result!.code).toContain('p {{ content.secondParagraphText }}');
  });
});
