import { describe, expect, it } from 'bun:test';
import { findKeyAtOffset } from './findKeyAtOffset';
import {
  collectMessageUsages,
  collectNamespaceReferences,
  findMessageUsageAtOffset,
} from './usageAnalyzer';

/** Offset of the first occurrence of `search` in `text` (+ optional shift). */
const offsetOf = (text: string, search: string, shift = 0): number => {
  const index = text.indexOf(search);

  if (index === -1) throw new Error(`"${search}" not found in test source`);

  return index + shift;
};

// ---------------------------------------------------------------------------
// Base intlayer
// ---------------------------------------------------------------------------

describe('base intlayer usages', () => {
  it('resolves a member chain from useIntlayer', () => {
    const text = [
      `const content = useIntlayer('home');`,
      `console.log(content.section.title);`,
    ].join('\n');

    const usage = findMessageUsageAtOffset(text, offsetOf(text, 'title);'));

    expect(usage).toMatchObject({
      dictionaryKey: 'home',
      fieldPath: ['section', 'title'],
      kind: 'member',
      library: 'intlayer',
    });
  });

  it('trims the member chain to the segment under the cursor', () => {
    const text = [
      `const content = useIntlayer('home');`,
      `console.log(content.section.title);`,
    ].join('\n');

    const usage = findMessageUsageAtOffset(text, offsetOf(text, 'section.'));

    expect(usage?.fieldPath).toEqual(['section']);
  });

  it('skips framework accessor properties (.value)', () => {
    const text = [
      `const content = useIntlayer('home');`,
      `console.log(content.value.title.value);`,
    ].join('\n');

    const usage = findMessageUsageAtOffset(text, offsetOf(text, 'title.value'));

    expect(usage?.fieldPath).toEqual(['title']);
  });

  it('resolves nested destructures', () => {
    const text = `const { searchInput: { text: alias } } = useIntlayer('panel');`;

    const usage = findMessageUsageAtOffset(text, offsetOf(text, 'text:'));

    expect(usage).toMatchObject({
      dictionaryKey: 'panel',
      fieldPath: ['searchInput', 'text'],
      kind: 'destructure',
    });
  });

  it('scopes same-named bindings to their own component', () => {
    const text = [
      `const Page = () => {`,
      `  const content = useIntlayer('benchmark');`,
      `  return <p>{content.first}</p>;`,
      `};`,
      `const App = () => {`,
      `  const content = useIntlayer('app');`,
      `  return <p>{content.second}</p>;`,
      `};`,
    ].join('\n');

    const usages = collectMessageUsages(text).filter(
      (usage) => usage.kind === 'member'
    );

    expect(usages).toMatchObject([
      { dictionaryKey: 'benchmark', fieldPath: ['first'] },
      { dictionaryKey: 'app', fieldPath: ['second'] },
    ]);
  });

  it('resolves an outer binding from a nested scope', () => {
    const text = [
      `const content = useIntlayer('home');`,
      `const Item = () => <p>{content.title}</p>;`,
    ].join('\n');

    const usage = findMessageUsageAtOffset(text, offsetOf(text, 'title}'));

    expect(usage).toMatchObject({
      dictionaryKey: 'home',
      fieldPath: ['title'],
    });
  });

  it('scopes same-named translator bindings to their own component', () => {
    const text = [
      `import { useTranslations } from 'next-intl';`,
      `const Page = () => {`,
      `  const t = useTranslations('benchmark');`,
      `  return t('first');`,
      `};`,
      `const App = () => {`,
      `  const t = useTranslations('app');`,
      `  return t('second');`,
      `};`,
    ].join('\n');

    const usages = collectMessageUsages(text).filter(
      (usage) => usage.kind === 'call'
    );

    expect(usages).toMatchObject([
      { dictionaryKey: 'benchmark', fieldPath: ['first'] },
      { dictionaryKey: 'app', fieldPath: ['second'] },
    ]);
  });

  it('ignores lowercase JSX tag names matching a destructured field', () => {
    const text = [
      `const App = () => {`,
      `  const { footer } = useIntlayer('app');`,
      `  return <footer className="x">{footer}</footer>;`,
      `};`,
    ].join('\n');

    const usages = collectMessageUsages(text).filter(
      (usage) => usage.kind === 'member'
    );

    expect(usages).toHaveLength(1);
    expect(usages[0].start).toBe(text.indexOf('{footer}') + 1);
  });

  it('marks a runtime key on a destructured field as a dynamic access', () => {
    const text = [
      `const { errors } = useIntlayer('popup-app');`,
      `const message = errors[error.code];`,
    ].join('\n');

    const usage = collectMessageUsages(text).find(
      (messageUsage) => messageUsage.kind === 'member'
    );

    expect(usage).toMatchObject({
      dictionaryKey: 'popup-app',
      fieldPath: ['errors'],
      dynamicAccess: {
        start: text.indexOf('errors[error.code]'),
        end: text.indexOf('errors[error.code]') + 'errors[error.code]'.length,
      },
    });
  });

  it('marks a runtime key on the content root as a dynamic access', () => {
    const text = [
      `const content = useIntlayer('home');`,
      `const label = content[fieldName].value;`,
    ].join('\n');

    const usage = collectMessageUsages(text).find(
      (messageUsage) => messageUsage.kind === 'member'
    );

    expect(usage?.fieldPath).toEqual([]);
    expect(usage?.dynamicAccess).toBeDefined();
  });

  it('keeps static computed keys out of dynamic accesses', () => {
    const text = [
      `const content = useIntlayer('home');`,
      `const label = content.errors['notFound'];`,
    ].join('\n');

    const usage = collectMessageUsages(text).find(
      (messageUsage) => messageUsage.kind === 'member'
    );

    expect(usage?.fieldPath).toEqual(['errors', 'notFound']);
    expect(usage?.dynamicAccess).toBeUndefined();
  });

  it('resolves Svelte store references ($content)', () => {
    const text = [
      `const content = useIntlayer('home');`,
      `const label = $content.title;`,
    ].join('\n');

    const usage = findMessageUsageAtOffset(text, offsetOf(text, 'title;'));

    expect(usage).toMatchObject({
      dictionaryKey: 'home',
      fieldPath: ['title'],
    });
  });
});

// ---------------------------------------------------------------------------
// Class fields (Angular components)
// ---------------------------------------------------------------------------

describe('class field usages', () => {
  const fieldPathsOf = (text: string, dictionaryKey: string): string[] =>
    collectMessageUsages(text)
      .filter(
        (usage) =>
          usage.kind === 'member' && usage.dictionaryKey === dictionaryKey
      )
      .map((usage) => usage.fieldPath.join('.'));

  it('resolves `this.field` signal reads in the class body', () => {
    const text = [
      `import { useIntlayer } from 'angular-intlayer';`,
      `export class App {`,
      `  getTitle() { return this.content().section.title; }`,
      `  content = useIntlayer('app');`,
      `}`,
    ].join('\n');

    expect(fieldPathsOf(text, 'app')).toEqual(['section.title']);
  });

  it('resolves bare field reads inside the class decorators', () => {
    const text = [
      `import { useIntlayer } from 'angular-intlayer';`,
      `@Component({ template: [content().title, content().cars(1)] })`,
      `export class App {`,
      `  content = useIntlayer('app');`,
      `}`,
    ].join('\n');

    expect(fieldPathsOf(text, 'app')).toEqual(['title', 'cars']);
  });

  it('ignores bare identifiers outside the decorators', () => {
    const text = [
      `import { useIntlayer } from 'angular-intlayer';`,
      `export class App {`,
      `  content = useIntlayer('app');`,
      `  read() { return content().title; }`,
      `}`,
    ].join('\n');

    expect(fieldPathsOf(text, 'app')).toEqual([]);
  });

  it('scopes fields of the same name to their own class', () => {
    const text = [
      `import { useIntlayer } from 'angular-intlayer';`,
      `class First { content = useIntlayer('first'); a() { this.content().a; } }`,
      `class Second { content = useIntlayer('second'); b() { this.content().b; } }`,
    ].join('\n');

    expect(fieldPathsOf(text, 'first')).toEqual(['a']);
    expect(fieldPathsOf(text, 'second')).toEqual(['b']);
  });
});

// ---------------------------------------------------------------------------
// react-i18next / next-i18next
// ---------------------------------------------------------------------------

describe('react-i18next usages', () => {
  it('resolves t() from a destructured useTranslation', () => {
    const text = [
      `const { t } = useTranslation('about');`,
      `t('counter.label');`,
    ].join('\n');

    const usage = findMessageUsageAtOffset(
      text,
      offsetOf(text, `'counter.label'`)
    );

    expect(usage).toMatchObject({
      dictionaryKey: 'about',
      fieldPath: ['counter', 'label'],
      kind: 'call',
      library: 'react-i18next',
    });
  });

  it('resolves an aliased t ({ t: translate })', () => {
    const text = [
      `const { t: translate } = useTranslation('about');`,
      `translate('title');`,
    ].join('\n');

    const usage = findMessageUsageAtOffset(text, offsetOf(text, `'title'`));

    expect(usage).toMatchObject({
      dictionaryKey: 'about',
      fieldPath: ['title'],
    });
  });

  it('applies the keyPrefix option', () => {
    const text = [
      `const { t } = useTranslation('about', { keyPrefix: 'counter' });`,
      `t('label');`,
    ].join('\n');

    const usage = findMessageUsageAtOffset(text, offsetOf(text, `'label'`));

    expect(usage?.fieldPath).toEqual(['counter', 'label']);
  });

  it('handles i18next ns:key overrides', () => {
    const text = [
      `const { t } = useTranslation('about');`,
      `t('home:title');`,
    ].join('\n');

    const usage = findMessageUsageAtOffset(
      text,
      offsetOf(text, `'home:title'`)
    );

    expect(usage).toMatchObject({
      dictionaryKey: 'home',
      fieldPath: ['title'],
    });
  });

  it('resolves <Trans ns i18nKey>', () => {
    const text = `const node = <Trans ns="about" i18nKey="richText" />;`;

    const usage = findMessageUsageAtOffset(text, offsetOf(text, 'richText'));

    expect(usage).toMatchObject({
      dictionaryKey: 'about',
      fieldPath: ['richText'],
      kind: 'jsx',
    });
  });

  it('falls back to the single translator namespace for <Trans i18nKey>', () => {
    const text = [
      `const { t } = useTranslation('about');`,
      `const node = <Trans i18nKey="richText" />;`,
    ].join('\n');

    const usage = findMessageUsageAtOffset(text, offsetOf(text, 'richText'));

    expect(usage).toMatchObject({
      dictionaryKey: 'about',
      fieldPath: ['richText'],
    });
  });
});

// ---------------------------------------------------------------------------
// i18next getFixedT
// ---------------------------------------------------------------------------

describe('i18next getFixedT usages', () => {
  it('resolves t() from an awaited method call with keyPrefix', () => {
    const text = [
      `const t = await i18n.getFixedT('en', 'home', 'hero');`,
      `t('title');`,
    ].join('\n');

    const usage = findMessageUsageAtOffset(text, offsetOf(text, `'title'`));

    expect(usage).toMatchObject({
      dictionaryKey: 'home',
      fieldPath: ['hero', 'title'],
      library: 'i18next',
    });
  });

  it('findKeyAtOffset targets the namespace argument, not the locale', () => {
    const text = `const t = i18n.getFixedT('en', 'home');`;

    expect(findKeyAtOffset(text, offsetOf(text, `'home'`, 2))).toBe('home');
    expect(findKeyAtOffset(text, offsetOf(text, `'en'`, 1))).toBeNull();
    expect(findKeyAtOffset(text, offsetOf(text, 'getFixedT'))).toBe('home');
  });
});

// ---------------------------------------------------------------------------
// next-intl / use-intl
// ---------------------------------------------------------------------------

describe('next-intl usages', () => {
  it('resolves t() from useTranslations', () => {
    const text = [
      `const t = useTranslations('about');`,
      `t('counter.label');`,
    ].join('\n');

    const usage = findMessageUsageAtOffset(
      text,
      offsetOf(text, `'counter.label'`)
    );

    expect(usage).toMatchObject({
      dictionaryKey: 'about',
      fieldPath: ['counter', 'label'],
    });
  });

  it('resolves getTranslations({ namespace })', () => {
    const text = [
      `const t = await getTranslations({ locale, namespace: 'about' });`,
      `t('title');`,
    ].join('\n');

    const usage = findMessageUsageAtOffset(text, offsetOf(text, `'title'`));

    expect(usage).toMatchObject({
      dictionaryKey: 'about',
      fieldPath: ['title'],
    });

    expect(findKeyAtOffset(text, offsetOf(text, `'about'`, 2))).toBe('about');
  });

  it('splits nested namespaces (useTranslations("about.counter"))', () => {
    const text = [
      `const t = useTranslations('about.counter');`,
      `t('label');`,
    ].join('\n');

    const usage = findMessageUsageAtOffset(text, offsetOf(text, `'label'`));

    expect(usage).toMatchObject({
      dictionaryKey: 'about',
      fieldPath: ['counter', 'label'],
    });

    expect(findKeyAtOffset(text, offsetOf(text, `'about.counter'`, 2))).toBe(
      'about'
    );
  });

  it('resolves bare useTranslations() root scope from the id first segment', () => {
    const text = [
      `const t = useTranslations();`,
      `t('about.counter.label');`,
    ].join('\n');

    const usage = findMessageUsageAtOffset(
      text,
      offsetOf(text, `'about.counter.label'`)
    );

    expect(usage).toMatchObject({
      dictionaryKey: 'about',
      fieldPath: ['counter', 'label'],
    });
  });

  it('resolves createTranslator({ namespace })', () => {
    const text = [
      `const t = createTranslator({ locale: 'en', messages, namespace: 'about' });`,
      `t('title');`,
    ].join('\n');

    const usage = findMessageUsageAtOffset(text, offsetOf(text, `'title'`));

    expect(usage?.dictionaryKey).toBe('about');
  });
});

// ---------------------------------------------------------------------------
// vue-i18n
// ---------------------------------------------------------------------------

describe('vue-i18n usages', () => {
  it('resolves t() from useI18n({ namespace })', () => {
    const text = [
      `const { t } = useI18n({ namespace: 'about' });`,
      `t('counter.label');`,
    ].join('\n');

    const usage = findMessageUsageAtOffset(
      text,
      offsetOf(text, `'counter.label'`)
    );

    expect(usage).toMatchObject({
      dictionaryKey: 'about',
      fieldPath: ['counter', 'label'],
      library: 'vue-i18n',
    });
  });

  it('findKeyAtOffset resolves the namespace option value', () => {
    const text = `const { t } = useI18n({ namespace: 'about' });`;

    expect(findKeyAtOffset(text, offsetOf(text, `'about'`, 2))).toBe('about');
    expect(findKeyAtOffset(text, offsetOf(text, 'useI18n'))).toBe('about');
  });

  it('resolves bare useI18n() root scope from the id first segment', () => {
    const text = [`const { t } = useI18n();`, `t('footer.github');`].join('\n');

    const usage = findMessageUsageAtOffset(
      text,
      offsetOf(text, `'footer.github'`)
    );

    expect(usage).toMatchObject({
      dictionaryKey: 'footer',
      fieldPath: ['github'],
    });
  });
});

// ---------------------------------------------------------------------------
// react-intl
// ---------------------------------------------------------------------------

describe('react-intl usages', () => {
  it('resolves formatMessage({ id }) with path-first-segment', () => {
    const text = [
      `const intl = useIntl();`,
      `intl.formatMessage({ id: 'home.hero.title' });`,
    ].join('\n');

    const usage = findMessageUsageAtOffset(
      text,
      offsetOf(text, `'home.hero.title'`)
    );

    expect(usage).toMatchObject({
      dictionaryKey: 'home',
      fieldPath: ['hero', 'title'],
      kind: 'call',
      library: 'react-intl',
    });
  });

  it('resolves a destructured formatMessage identifier call', () => {
    const text = [
      `const { formatMessage } = useIntl();`,
      `formatMessage({ id: 'home.title' });`,
    ].join('\n');

    const usage = findMessageUsageAtOffset(
      text,
      offsetOf(text, `'home.title'`)
    );

    expect(usage).toMatchObject({
      dictionaryKey: 'home',
      fieldPath: ['title'],
    });
  });

  it('resolves <FormattedMessage id>', () => {
    const text = `const node = <FormattedMessage id="home.title" defaultMessage="Hi" />;`;

    const usage = findMessageUsageAtOffset(text, offsetOf(text, 'home.title'));

    expect(usage).toMatchObject({
      dictionaryKey: 'home',
      fieldPath: ['title'],
      kind: 'jsx',
    });
  });
});

// ---------------------------------------------------------------------------
// lingui
// ---------------------------------------------------------------------------

describe('lingui usages', () => {
  const linguiImport = `import { useLingui } from '@lingui/react';`;

  it('resolves i18n._("id") through the first id segment', () => {
    const text = [linguiImport, `i18n._('results-table.bundleSize');`].join(
      '\n'
    );

    const usage = findMessageUsageAtOffset(
      text,
      offsetOf(text, `'results-table.bundleSize'`)
    );

    expect(usage).toMatchObject({
      dictionaryKey: 'results-table',
      fieldPath: ['bundleSize'],
      library: 'lingui',
    });
  });

  it('falls back to the messages catalog for a single-segment id', () => {
    const text = [linguiImport, `i18n._('greeting');`].join('\n');

    const usage = findMessageUsageAtOffset(text, offsetOf(text, `'greeting'`));

    expect(usage).toMatchObject({
      dictionaryKey: 'messages',
      fieldPath: ['greeting'],
      library: 'lingui',
    });
  });

  it('resolves the destructured _ from useLingui', () => {
    const text = [
      linguiImport,
      `const { _ } = useLingui();`,
      `_('home.title');`,
    ].join('\n');

    const usage = findMessageUsageAtOffset(
      text,
      offsetOf(text, `'home.title'`)
    );

    expect(usage).toMatchObject({
      dictionaryKey: 'home',
      fieldPath: ['title'],
    });
  });

  it('resolves the t tagged template with placeholders', () => {
    const text = [
      `import { t } from '@lingui/macro';`,
      // oxlint-disable-next-line no-template-curly-in-string -- the lingui macro interpolation is the test subject
      'const label = t`Hello ${name}`;',
    ].join('\n');

    const usage = findMessageUsageAtOffset(text, offsetOf(text, 'Hello'));

    expect(usage).toMatchObject({
      dictionaryKey: 'messages',
      fieldPath: ['Hello {name}'],
      kind: 'tagged-template',
    });
  });

  it('resolves <Trans id> through the first id segment', () => {
    const text = [
      `import { Trans } from '@lingui/react';`,
      `const node = <Trans id="home.title" message="Welcome" />;`,
    ].join('\n');

    const usage = findMessageUsageAtOffset(text, offsetOf(text, 'home.title'));

    expect(usage).toMatchObject({
      dictionaryKey: 'home',
      fieldPath: ['title'],
      kind: 'jsx',
    });
  });

  it('does NOT match t() without a lingui import (import gating)', () => {
    const text = [
      `import { helper } from './helper';`,
      `const label = t\`Hello\`;`,
      `i18n._('home.title');`,
    ].join('\n');

    expect(findMessageUsageAtOffset(text, offsetOf(text, 'Hello'))).toBeNull();
    expect(
      findMessageUsageAtOffset(text, offsetOf(text, `'home.title'`))
    ).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// Namespace references (diagnostics feed)
// ---------------------------------------------------------------------------

describe('collectNamespaceReferences', () => {
  it('collects every caller with an addressable namespace', () => {
    const text = [
      `const content = useIntlayer('home');`,
      `const t = useTranslations('about');`,
      `const { t: vt } = useI18n({ namespace: 'panel' });`,
    ].join('\n');

    const references = collectNamespaceReferences(text);

    expect(references.map((reference) => reference.dictionaryKey)).toEqual([
      'home',
      'about',
      'panel',
    ]);
  });

  it('anchors the namespace span on the argument node', () => {
    const text = `useTranslations('about');`;
    const [reference] = collectNamespaceReferences(text);

    expect(text.slice(reference!.namespaceStart, reference!.namespaceEnd)).toBe(
      `'about'`
    );
  });
});

// ---------------------------------------------------------------------------
// collectMessageUsages — whole-file sweep
// ---------------------------------------------------------------------------

describe('collectMessageUsages', () => {
  it('collects mixed base + compat usages ordered by offset', () => {
    const text = [
      `const content = useIntlayer('home');`,
      `const t = useTranslations('about');`,
      `const title = content.title;`,
      `const label = t('counter.label');`,
    ].join('\n');

    const usages = collectMessageUsages(text).filter(
      (usage) => usage.kind !== 'namespace'
    );

    expect(usages).toHaveLength(2);
    expect(usages[0]).toMatchObject({
      dictionaryKey: 'home',
      fieldPath: ['title'],
      kind: 'member',
    });
    expect(usages[1]).toMatchObject({
      dictionaryKey: 'about',
      fieldPath: ['counter', 'label'],
      kind: 'call',
    });
  });

  it('records namespace usages for decoration anchors', () => {
    const text = `const content = useIntlayer('home');`;
    const usages = collectMessageUsages(text);

    expect(usages).toHaveLength(1);
    expect(usages[0]).toMatchObject({
      dictionaryKey: 'home',
      kind: 'namespace',
      callerName: 'useIntlayer',
    });
  });
});

// ---------------------------------------------------------------------------
// Editor-only forms
// ---------------------------------------------------------------------------

describe('editor-only usages', () => {
  const summarize = (text: string) =>
    collectMessageUsages(text)
      .filter((usage) => usage.kind !== 'namespace')
      .map((usage) => [usage.dictionaryKey, usage.fieldPath.join('.')]);

  it('resolves i18next instance calls by their first id segment', () => {
    const text = [
      `import i18n from 'i18next';`,
      `i18n.t('home.hero.title');`,
    ].join('\n');

    expect(summarize(text)).toEqual([['home', 'hero.title']]);
  });

  it('prefers the `ns` option of i18next instance calls', () => {
    const text = [
      `import i18n from 'i18next';`,
      `i18n.t('hero.title', { ns: 'home' });`,
    ].join('\n');

    expect(summarize(text)).toEqual([['home', 'hero.title']]);
  });

  it('ignores `.t()` methods in files importing no i18n library', () => {
    expect(summarize(`router.t('home.title');`)).toEqual([]);
  });

  it('resolves svelte-i18n store calls written with `$`', () => {
    const text = [
      `import { _ } from 'svelte-i18n';`,
      `const label = $_('shared.contactEmail');`,
    ].join('\n');

    expect(collectMessageUsages(text)).toMatchObject([
      {
        dictionaryKey: 'shared',
        fieldPath: ['contactEmail'],
        library: 'svelte-i18n',
      },
    ]);
  });

  it('resolves the vue-i18n global `$t`', () => {
    expect(summarize(`this.$t('home.title');`)).toEqual([['home', 'title']]);
  });

  it('splits a namespace-less <Trans i18nKey> at its first segment', () => {
    const text = [
      `import { Trans, useTranslation } from 'react-i18next';`,
      `const { t } = useTranslation();`,
      `const element = <Trans i18nKey="home.richText" />;`,
    ].join('\n');

    expect(summarize(text)).toEqual([['home', 'richText']]);
  });

  it('resolves local wrappers prefixing a self caller id', () => {
    const text = [
      `import { useLingui } from '@lingui/react';`,
      'const { i18n } = useLingui();',
      // oxlint-disable-next-line no-template-curly-in-string -- source text under test
      'const t = (id: string) => i18n._(`footer.${id}`);',
      `t('github');`,
    ].join('\n');

    expect(summarize(text)).toContainEqual(['footer', 'github']);
  });

  it('resolves local wrappers prefixing a translator binding', () => {
    const text = [
      `import { useTranslations } from 'next-intl';`,
      `const t = useTranslations('contact');`,
      // oxlint-disable-next-line no-template-curly-in-string -- source text under test
      'const tf = (key: string) => t(`form.${key}`);',
      `tf('name');`,
    ].join('\n');

    expect(summarize(text)).toContainEqual(['contact', 'form.name']);
  });
});

describe('aliased caller imports', () => {
  it('resolves an aliased next-i18next useTranslation', () => {
    const text = [
      `import { useTranslation as useNext } from 'next-i18next';`,
      `const { t } = useNext('app');`,
      `t('actions.save');`,
    ].join('\n');

    expect(collectMessageUsages(text)).toMatchObject([
      { dictionaryKey: 'app', kind: 'namespace', callerName: 'useTranslation' },
      {
        dictionaryKey: 'app',
        fieldPath: ['actions', 'save'],
        kind: 'call',
        library: 'react-i18next',
        moduleSource: 'next-i18next',
      },
    ]);
  });

  it('resolves an aliased useIntlayer and an aliased <Trans>', () => {
    const text = [
      `import { useIntlayer as useContent } from 'react-intlayer';`,
      `import { Trans as T } from 'react-i18next';`,
      `const content = useContent('home');`,
      `content.title;`,
      `const element = <T ns="home" i18nKey="subtitle" />;`,
    ].join('\n');

    expect(
      collectMessageUsages(text).filter((usage) => usage.kind !== 'namespace')
    ).toMatchObject([
      { dictionaryKey: 'home', fieldPath: ['title'], kind: 'member' },
      { dictionaryKey: 'home', fieldPath: ['subtitle'], kind: 'jsx' },
    ]);
  });

  it('ignores an alias imported from an unrelated module', () => {
    const text = [
      `import { useTranslation as useT } from 'some-other-library';`,
      `const { t } = useT('app');`,
    ].join('\n');

    expect(collectMessageUsages(text)).toEqual([]);
  });

  it('reports an aliased namespace argument', () => {
    const text = [
      `import { useTranslation as useNext } from 'next-i18next';`,
      `useNext('app');`,
    ].join('\n');

    expect(collectNamespaceReferences(text)).toMatchObject([
      { dictionaryKey: 'app', callerName: 'useTranslation' },
    ]);
  });
});

describe('namespace taken from the message id', () => {
  it('flags root-scope translator calls', () => {
    const text = [
      `import { useTranslation } from 'react-i18next';`,
      `const { t } = useTranslation();`,
      `t('actions.save');`,
    ].join('\n');

    expect(collectMessageUsages(text)).toMatchObject([
      {
        dictionaryKey: 'actions',
        fieldPath: ['save'],
        isNamespaceFromMessageId: true,
      },
    ]);
  });

  it('leaves declared namespaces unflagged', () => {
    const text = [
      `import { useTranslation } from 'react-i18next';`,
      `const { t } = useTranslation('app');`,
      `t('actions.save');`,
    ].join('\n');

    const callUsage = collectMessageUsages(text).find(
      (usage) => usage.kind === 'call'
    );

    expect(callUsage?.isNamespaceFromMessageId).toBeUndefined();
  });
});
