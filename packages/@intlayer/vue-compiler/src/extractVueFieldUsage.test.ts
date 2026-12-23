import { describe, expect, it } from 'bun:test';
import { extractVueIntlayerFieldUsage } from './extractVueFieldUsage';

const plainVariables = [
  { variableName: 'content', dictionaryKey: 'benchmark' },
];

describe('extractVueIntlayerFieldUsage', () => {
  it('collects fields read directly on the proxy in <script setup>', () => {
    const code = `
<script setup lang="ts">
import { useIntlayer } from 'vue-intlayer';

const content = useIntlayer('benchmark');

const rows = computed(() => [
  content.n01_t,
  content.n02_enu(-2),
  content.n17_nested_object.level1.level2,
]);
</script>

<template>
  <div>{{ rows }}</div>
</template>
`;

    expect(extractVueIntlayerFieldUsage(code, plainVariables)).toEqual(
      new Map([
        ['benchmark', new Set(['n01_t', 'n02_enu', 'n17_nested_object'])],
      ])
    );
  });

  it('collects fields read through the legacy `.value` accessor', () => {
    const code = `
<script setup lang="ts">
const content = useIntlayer('benchmark');
const title = content.value.n01_t;
</script>

<template><span>{{ title }}</span></template>
`;

    expect(extractVueIntlayerFieldUsage(code, plainVariables)).toEqual(
      new Map([['benchmark', new Set(['n01_t'])]])
    );
  });

  it('collects fields read in the template', () => {
    const code = `
<script setup lang="ts">
const content = useIntlayer('benchmark');
</script>

<template>
  <component :is="content.n06_md" />
  <span>{{ content.n25_plural_md(1) }}</span>
</template>
`;

    expect(extractVueIntlayerFieldUsage(code, plainVariables)).toEqual(
      new Map([['benchmark', new Set(['n06_md', 'n25_plural_md'])]])
    );
  });

  it('merges script and template usage of the same binding', () => {
    const code = `
<script setup lang="ts">
const content = useIntlayer('benchmark');
const enumeration = content.n02_enu(1);
</script>

<template>
  <component :is="content.n06_md" />
</template>
`;

    expect(extractVueIntlayerFieldUsage(code, plainVariables)).toEqual(
      new Map([['benchmark', new Set(['n02_enu', 'n06_md'])]])
    );
  });

  it('never reports the node `value` accessor as a content field', () => {
    const code = `
<script setup lang="ts">
const content = useIntlayer('benchmark');
const raw = content.n01_t.value;
</script>

<template><span>{{ raw }}</span></template>
`;

    expect(extractVueIntlayerFieldUsage(code, plainVariables)).toEqual(
      new Map([['benchmark', new Set(['n01_t'])]])
    );
  });

  it('omits dictionaries whose fields cannot be resolved', () => {
    const code = `
<script setup lang="ts">
const content = useIntlayer('benchmark');
</script>

<template><span>nothing</span></template>
`;

    expect(extractVueIntlayerFieldUsage(code, plainVariables)).toEqual(
      new Map()
    );
  });

  describe('reads next to a tracked field', () => {
    /** Fields found for a component also reading `content.title`. */
    const getFields = (template: string, script = ''): string[] | undefined => {
      const fields = extractVueIntlayerFieldUsage(
        `<script setup>
const content = useIntlayer('benchmark');
${script}
</script>
<template><h1>{{ content.title }}</h1>${template}</template>`,
        plainVariables
      ).get('benchmark');

      return fields ? [...fields].sort() : undefined;
    };

    it.each([
      ['{{ content?.body }}'],
      ["{{ content['body'] }}"],
      ['<content.body />'],
      ['<p><content.body.nested>text</content.body.nested></p>'],
      ['<p :title="content?.[\'body\']" />'],
      ['{{ content\n  .body }}'],
      ['<p :[content.body]="1" />'],
      [
        '<template v-for="entry in list"><i v-text="content.body" /></template>',
      ],
    ])('collects the field of %p', (template) => {
      expect(getFields(template)).toEqual(['body', 'title']);
    });

    it('collects a field named `value` read in the template', () => {
      expect(getFields('{{ content.value }}')).toEqual(['title', 'value']);
    });

    it('collects the fields of the legacy ref read with optional chaining', () => {
      expect(getFields('', 'const text = content.value?.body;')).toEqual([
        'body',
        'title',
      ]);
    });

    it.each([
      ['<Card :content="content" />'],
      ['<Card :content />'],
      ['<Card v-bind="content" />'],
      ['<p v-for="(text, name) in content">{{ text }}</p>'],
      ['{{ content[name] }}'],
      ['<p v-if="content[name]" />'],
      ['{{ { ...content } }}'],
    ])('keeps every field of %p', (template) => {
      expect(getFields(template)).toBeUndefined();
    });

    it.each([
      ['const { body } = content.value;'],
      ['const text = content.value[name];'],
      ['show(content.value);'],
    ])('keeps every field of the script %p', (script) => {
      expect(getFields('', script)).toBeUndefined();
    });

    it.each([
      ['<p v-if="content" />'],
      ['{{ content ? 1 : 2 }}{{ !content }}{{ content && 1 }}'],
      ['<p class="content" :style="{ content: 1 }">content</p>'],
      ["{{ label('content') }}{{ other.content }}"],
    ])('ignores %p, which reads no field', (template) => {
      expect(getFields(template)).toEqual(['title']);
    });
  });

  it('merges the bindings of a dictionary, unless one is used whole', () => {
    const bindings = [
      { variableName: 'first', dictionaryKey: 'app' },
      { variableName: 'second', dictionaryKey: 'app' },
    ];

    expect(
      extractVueIntlayerFieldUsage(
        '<template>{{ first.title }}{{ second.body }}</template>',
        bindings
      )
    ).toEqual(new Map([['app', new Set(['title', 'body'])]]));
    expect(
      extractVueIntlayerFieldUsage(
        '<template><Card :first />{{ second.body }}</template>',
        bindings
      )
    ).toEqual(new Map());
  });

  it('reads a Pug template, whose expressions are not parsed', () => {
    const getPugFields = (template: string) =>
      extractVueIntlayerFieldUsage(
        `<template lang="pug">\n${template}\n</template>`,
        plainVariables
      ).get('benchmark');

    expect(
      getPugFields('h1(:title="content.title") {{ content.body }}')
    ).toEqual(new Set(['title', 'body']));
    expect(
      getPugFields('Card(:content="content") {{ content.body }}')
    ).toBeUndefined();
  });

  it('keeps every field when the template is in another file', () => {
    const code = `<template src="./view.html"></template>
<script setup>
const content = useIntlayer('benchmark');
console.log(content.title);
</script>`;

    expect(extractVueIntlayerFieldUsage(code, plainVariables)).toEqual(
      new Map()
    );
  });

  it('returns an empty map when no binding is provided', () => {
    expect(extractVueIntlayerFieldUsage('<template />', [])).toEqual(new Map());
  });
});
