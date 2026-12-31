import { Container } from '@intlayer/design-system/container';
import {
  BookOpen,
  CircleCheck as CheckCircle2,
} from '@intlayer/design-system/icons';
import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ComparisonPanel } from '~/components/ProductStory/ComparisonPanel';
import {
  COMPARISON_CELL,
  COMPARISON_INTLAYER_CELL,
  COMPARISON_INTLAYER_HEADER,
} from '~/components/ProductStory/comparisonStyles';
import type { FormatterDialect } from './types';

type CheatSheetRow = {
  feature: string;
  syntax: string;
  example: string;
  notes: string;
  intlayerEquivalent: string;
};

const CHEAT_SHEETS: Record<
  FormatterDialect,
  { title: string; rows: CheatSheetRow[] }
> = {
  intlayer: {
    title: 'Intlayer Message Format Syntax Cheat Sheet',
    rows: [
      {
        feature: 'Variable Interpolation',
        syntax: '{{variableName}}',
        example: 'Hello {{name}}!',
        notes: 'Double curly braces for dynamic parameter insertion',
        intlayerEquivalent: 'useIntlayer(key).name or resolveMessage()',
      },
      {
        feature: 'Multilingual Translation',
        syntax: 't({ en: "...", fr: "..." })',
        example: 't({ en: "Hello", fr: "Bonjour" })',
        notes: 'Locale-keyed translations with type safety and fallback',
        intlayerEquivalent: 't({ [locale]: string })',
      },
      {
        feature: 'Pluralization (plural)',
        syntax: 'plural({ one: "...", other: "..." })',
        example: 'plural({ one: "1 item", other: "{{count}} items" })',
        notes: 'CLDR cardinal plural rules with automatic count lookup',
        intlayerEquivalent: 'plural({ [category]: string })',
      },
      {
        feature: 'Exact Enumeration (enu)',
        syntax: 'enu({ 0: "...", 1: "...", fallback: "..." })',
        example: 'enu({ 0: "Zero", 1: "One", fallback: "{{count}}" })',
        notes: 'Exact numeric matching with fallback for remaining counts',
        intlayerEquivalent: 'enu({ [number]: string, fallback })',
      },
      {
        feature: 'Dynamic Selection (select)',
        syntax: 'select({ key: "...", fallback: "..." }, "variable")',
        example: 'select({ admin: "Admin", fallback: "User" }, "role")',
        notes: 'Branch on any custom string variable discriminator',
        intlayerEquivalent: 'select({ [key]: string }, variableKey)',
      },
      {
        feature: 'Gender Agreement (gender)',
        syntax: 'gender({ male: "...", female: "...", fallback: "..." })',
        example: 'gender({ male: "He", female: "She", fallback: "They" })',
        notes: 'Grammatical gender concordance with automatic lookup',
        intlayerEquivalent: 'gender({ male, female, fallback })',
      },
      {
        feature: 'Boolean Condition (cond)',
        syntax: 'cond({ true: "...", false: "..." })',
        example: 'cond({ true: "Logged In", false: "Guest" })',
        notes: 'Evaluates boolean state conditions',
        intlayerEquivalent: 'cond({ true: string, false: string })',
      },
      {
        feature: 'Markdown Content (md)',
        syntax: 'md("# ...\\n**bold**")',
        example: 'md("# Title\\n\\n**Bold** {{variable}}")',
        notes: 'Rich markdown rendered to React / HTML nodes',
        intlayerEquivalent: 'md(markdownString)',
      },
      {
        feature: 'Embedded HTML (html)',
        syntax: 'html("<tag>...</tag>")',
        example: 'html("<p>Visit <a href=\\"/\\">home</a></p>")',
        notes: 'Embedded safe HTML markup for links and formatting',
        intlayerEquivalent: 'html(htmlString)',
      },
    ],
  },
  icu: {
    title: 'ICU MessageFormat Syntax Cheat Sheet',
    rows: [
      {
        feature: 'Simple Variable',
        syntax: '{variableName}',
        example: 'Hello {name}!',
        notes: 'Alphanumeric names, single brackets',
        intlayerEquivalent: '{{name}}',
      },
      {
        feature: 'Pluralization',
        syntax: '{count, plural, one {...} other {...}}',
        example: '{n, plural, one {# item} other {# items}}',
        notes: 'Requires "other". # is replaced by count.',
        intlayerEquivalent:
          'plural({ one: "1 item", other: "{{count}} items" })',
      },
      {
        feature: 'Exact Match Plural',
        syntax: '=0 {...} =1 {...}',
        example: '{n, plural, =0 {None} one {#} other {#}}',
        notes: 'Takes precedence over CLDR keywords',
        intlayerEquivalent: 'enu({ 0: "None", 1: "1", fallback: "{{count}}" })',
      },
      {
        feature: 'Select (Context/Gender)',
        syntax: '{key, select, choice1 {...} other {...}}',
        example: '{gender, select, male {He} other {They}}',
        notes: 'Case-sensitive exact string comparison',
        intlayerEquivalent:
          'select({ male: "He", fallback: "They" }, "gender")',
      },
      {
        feature: 'Selectordinal',
        syntax: '{rank, selectordinal, one {#st} other {#th}}',
        example: '{pos, selectordinal, one {#st} two {#nd} other {#th}}',
        notes: 'Ordinal suffix rules per CLDR',
        intlayerEquivalent:
          'enu({ 1: "1st", 2: "2nd", fallback: "{{pos}}th" })',
      },
      {
        feature: 'Number Formatting',
        syntax: '{val, number, [style]}',
        example: '{price, number, currency}',
        notes: 'Supports percent, currency, integer styles',
        intlayerEquivalent: 'Intl.NumberFormat or type-safe formatting',
      },
      {
        feature: 'Escaping',
        syntax: "'{' and '' for apostrophes",
        example: "Don''t '{'escape'}'",
        notes: "Single quotes escape literal blocks, '' escapes quote",
        intlayerEquivalent: 'Literal strings naturally supported',
      },
    ],
  },
  i18next: {
    title: 'i18next Syntax Cheat Sheet',
    rows: [
      {
        feature: 'Interpolation',
        syntax: '{{variableName}}',
        example: 'Hello {{user.name}}!',
        notes: 'Double curly braces, supports dot paths',
        intlayerEquivalent: '{{user.name}}',
      },
      {
        feature: 'Unescaped HTML',
        syntax: '{{- rawVar}}',
        example: 'Visit {{- url}}',
        notes: 'Disables HTML escaping for raw markup',
        intlayerEquivalent: 'html(...) or Markdown',
      },
      {
        feature: 'Plural Keys',
        syntax: 'key_one, key_other',
        example: '"item_one": "1 item", "item_other": "{{count}} items"',
        notes: 'Suffix keys based on count parameter',
        intlayerEquivalent:
          'plural({ one: "1 item", other: "{{count}} items" })',
      },
      {
        feature: 'Context Suffix',
        syntax: 'key_context',
        example: '"friend_female": "Girlfriend"',
        notes: 'Key appended with context parameter',
        intlayerEquivalent:
          'select({ female: "Girlfriend", fallback: "Friend" })',
      },
      {
        feature: 'Nesting',
        syntax: '$t(nested.key)',
        example: 'Welcome, $t(common.brand)',
        notes: 'Reuses other translation keys',
        intlayerEquivalent: 'Direct object property reuse in TS',
      },
      {
        feature: 'Formatting',
        syntax: '{{val, format}}',
        example: '{{date, YYYY-MM-DD}}',
        notes: 'Passes value through custom formatters',
        intlayerEquivalent: 'Standard JavaScript/TypeScript helper',
      },
    ],
  },
  'vue-i18n': {
    title: 'Vue I18n Syntax Cheat Sheet',
    rows: [
      {
        feature: 'Named Formatting',
        syntax: '{variableName}',
        example: 'Hello {name}!',
        notes: 'Single braces for named parameters',
        intlayerEquivalent: '{{name}}',
      },
      {
        feature: 'List Formatting',
        syntax: '{0}, {1}, ...',
        example: 'Hello {0} and {1}',
        notes: 'Index-based positional arguments',
        intlayerEquivalent: '{{0}} or named variables',
      },
      {
        feature: 'Pipe Pluralization',
        syntax: 'no items | 1 item | {n} items',
        example: 'no apples | 1 apple | {n} apples',
        notes: 'Pipes separate 0, 1, and plural forms',
        intlayerEquivalent:
          'plural({ 0: "no apples", 1: "1 apple", other: "{{count}} apples" })',
      },
      {
        feature: 'Linked Messages',
        syntax: '@:path.to.message',
        example: 'Home of @:brand.name',
        notes: 'References other messages in the dictionary',
        intlayerEquivalent: 'TypeScript object references',
      },
      {
        feature: 'Literal Interpolation',
        syntax: "{'literal'}",
        example: "{'hello'} {name}",
        notes: 'Single-quoted literal inside braces',
        intlayerEquivalent: 'Literal strings',
      },
    ],
  },
  po: {
    title: 'GNU Gettext PO Syntax Cheat Sheet',
    rows: [
      {
        feature: 'Singular Message',
        syntax: 'msgid "..." \\n msgstr "..."',
        example: 'msgid "Hello" \\n msgstr "Bonjour"',
        notes: 'msgid is source key, msgstr is translated text',
        intlayerEquivalent: 't({ en: "Hello", fr: "Bonjour" })',
      },
      {
        feature: 'Plural Messages',
        syntax: 'msgid_plural "..." \\n msgstr[N] "..."',
        example:
          'msgid "file" \\n msgid_plural "files" \\n msgstr[0] "fichier" \\n msgstr[1] "fichiers"',
        notes: 'Plural-Forms header defines index calculation',
        intlayerEquivalent: 'plural({ one: "file", other: "{{count}} files" })',
      },
      {
        feature: 'Context (msgctxt)',
        syntax: 'msgctxt "context" \\n msgid "..."',
        example: 'msgctxt "menu" \\n msgid "File"',
        notes: 'Disambiguates identical msgid in different contexts',
        intlayerEquivalent: 'Separate keys or select() nodes',
      },
      {
        feature: 'Printf Specifiers',
        syntax: '%s, %d, %1$s',
        example: 'msgid "%d items found"',
        notes: 'Position-aware C printf formatters',
        intlayerEquivalent: '{{count}} or named interpolations',
      },
      {
        feature: 'Comments',
        syntax: '# translator, #: reference, #, flag',
        example: '#: src/app.tsx:42',
        notes: 'Standard PO comments generated by xgettext',
        intlayerEquivalent: 'TypeScript comments in .content.ts',
      },
    ],
  },
};

export const FormatterCheatSheet: FC<{ dialect: FormatterDialect }> = ({
  dialect,
}) => {
  const content = useIntlayer('message-formatter-page');
  const sheet = CHEAT_SHEETS[dialect];

  return (
    <Container
      roundedSize="2xl"
      transparency="sm"
      className="flex flex-col gap-6 border border-border/80 bg-card/40 p-6 shadow-lg backdrop-blur-md sm:p-8"
    >
      <div className="flex items-center justify-between border-b border-border/50 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-xl bg-muted text-foreground">
            <BookOpen className="size-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-foreground sm:text-xl">
              {sheet.title}
            </h3>
            <p className="text-xs text-muted-foreground sm:text-sm">
              {content.cheatSheet.subtitle}
            </p>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <div className="relative min-w-4xl">
          <ComparisonPanel className="end-0 w-[28%]" />
          <table className="relative w-full table-fixed border-separate border-spacing-0 text-start text-xs sm:text-sm">
            <thead>
              <tr className="font-medium text-foreground">
                <th scope="col" className="py-3 pe-4 text-start">
                  {content.cheatSheet.featureHeader}
                </th>
                <th scope="col" className="py-3 pe-4 text-start">
                  {content.cheatSheet.syntaxHeader}
                </th>
                <th scope="col" className="py-3 pe-4 text-start">
                  {content.cheatSheet.exampleHeader}
                </th>
                <th scope="col" className="py-3 pe-4 text-start">
                  {content.cheatSheet.notesHeader}
                </th>
                <th
                  scope="col"
                  className={cn(
                    'w-[28%]',
                    COMPARISON_INTLAYER_CELL,
                    COMPARISON_INTLAYER_HEADER
                  )}
                >
                  {content.cheatSheet.intlayerEquivalentHeader}
                </th>
              </tr>
            </thead>
            <tbody>
              {sheet.rows.map((row) => (
                <tr key={row.feature}>
                  <td
                    className={cn(
                      COMPARISON_CELL,
                      'pe-4 align-top font-medium text-foreground'
                    )}
                  >
                    <bdi>{row.feature}</bdi>
                  </td>
                  <td
                    className={cn(
                      COMPARISON_CELL,
                      'pe-4 align-top font-mono text-xs'
                    )}
                  >
                    <code className="rounded bg-muted/70 px-1.5 py-0.5 text-foreground">
                      {row.syntax}
                    </code>
                  </td>
                  <td
                    className={cn(
                      COMPARISON_CELL,
                      'pe-4 align-top font-mono text-xs text-foreground'
                    )}
                  >
                    <code>{row.example}</code>
                  </td>
                  <td
                    className={cn(
                      COMPARISON_CELL,
                      'pe-4 align-top text-xs text-muted-foreground'
                    )}
                  >
                    <bdi>{row.notes}</bdi>
                  </td>
                  <td
                    className={cn(
                      COMPARISON_CELL,
                      COMPARISON_INTLAYER_CELL,
                      'align-top font-mono text-xs font-medium'
                    )}
                  >
                    <code>{row.intlayerEquivalent}</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
        <CheckCircle2 className="size-4 shrink-0 text-emerald-500" />
        <span>{content.cheatSheet.compilerTip}</span>
      </div>
    </Container>
  );
};
