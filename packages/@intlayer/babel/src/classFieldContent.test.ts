import { afterAll, beforeAll, describe, expect, it } from 'bun:test';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { transformSync } from '@babel/core';
import {
  createPruneContext,
  makeUsageAnalyzerBabelPlugin,
  type PruneContext,
} from './babel-plugin-intlayer-usage-analyzer';
import { BABEL_PARSER_OPTIONS } from './transformers';

const analyze = (
  code: string,
  filePath = '/app/src/hero.component.ts'
): PruneContext => {
  const pruneContext = createPruneContext();

  transformSync(code, {
    filename: filePath,
    plugins: [makeUsageAnalyzerBabelPlugin(pruneContext)],
    parserOpts: BABEL_PARSER_OPTIONS,
    babelrc: false,
    configFile: false,
    code: false,
  });

  return pruneContext;
};

describe('class field content (Angular / Lit)', () => {
  it('records the class and inline template reads of a component field', () => {
    const pruneContext = analyze(`
      import { Component, computed } from '@angular/core';
      import { useIntlayer } from 'angular-intlayer';

      @Component({
        selector: 'app-hero',
        template: \`<h1>{{ content().title }}</h1><p>{{ label() }}</p>\`,
        host: { '[attr.aria-label]': 'content().ariaLabel' },
      })
      export class Hero {
        protected readonly content = useIntlayer('hero');
        protected readonly label = computed(() => this.content().subtitle);
      }
    `);

    expect(pruneContext.dictionaryKeyToFieldUsageMap.get('hero')).toEqual(
      new Set(['title', 'ariaLabel', 'subtitle'])
    );
    expect(pruneContext.dictionaryKeysWithUntrackedBindings.has('hero')).toBe(
      false
    );
    // The template reads are not rewritten, so the fields keep their names.
    expect(pruneContext.dictionariesSkippingFieldRename.has('hero')).toBe(true);
  });

  describe('templateUrl', () => {
    const directory = join(tmpdir(), `intlayer-class-field-${process.pid}`);

    beforeAll(() => {
      mkdirSync(directory, { recursive: true });
      writeFileSync(
        join(directory, 'hero.component.html'),
        '<h1>{{ content().title }}</h1>'
      );
    });

    afterAll(() => {
      rmSync(directory, { recursive: true, force: true });
    });

    it('reads the template file next to the component', () => {
      const pruneContext = analyze(
        `
        import { Component } from '@angular/core';
        import { useIntlayer } from 'angular-intlayer';

        @Component({ selector: 'app-hero', templateUrl: './hero.component.html' })
        export class Hero {
          protected readonly content = useIntlayer('hero');
        }
      `,
        join(directory, 'hero.component.ts')
      );

      expect(pruneContext.dictionaryKeyToFieldUsageMap.get('hero')).toEqual(
        new Set(['title'])
      );
    });

    it('keeps every field when the template file cannot be read', () => {
      const pruneContext = analyze(
        `
        import { Component } from '@angular/core';
        import { useIntlayer } from 'angular-intlayer';

        @Component({ selector: 'app-hero', templateUrl: './missing.html' })
        export class Hero {
          protected readonly content = useIntlayer('hero');
        }
      `,
        join(directory, 'hero.component.ts')
      );

      expect(pruneContext.dictionaryKeyToFieldUsageMap.get('hero')).toBe('all');
    });
  });

  it('records the reads of a private Lit field', () => {
    const pruneContext = analyze(`
      import { LitElement, html } from 'lit';
      import { useIntlayer } from 'lit-intlayer';

      export class HeroElement extends LitElement {
        private readonly content = useIntlayer('hero').observe(this);

        render() {
          return html\`<h1>\${this.content.title}</h1>\`;
        }
      }
    `);

    expect(pruneContext.dictionaryKeyToFieldUsageMap.get('hero')).toEqual(
      new Set(['title'])
    );
  });

  it('keeps every field of a public field outside a component', () => {
    const pruneContext = analyze(`
      import { Injectable } from '@angular/core';
      import { useIntlayer } from 'angular-intlayer';

      @Injectable({ providedIn: 'root' })
      export class HeroService {
        readonly content = useIntlayer('hero');
        readonly title = () => this.content().title;
      }
    `);

    expect(pruneContext.dictionaryKeyToFieldUsageMap.get('hero')).toBe('all');
    expect(pruneContext.dictionaryKeysWithUntrackedBindings.has('hero')).toBe(
      true
    );
  });

  it('keeps every field when the template passes the whole content on', () => {
    const pruneContext = analyze(`
      import { Component } from '@angular/core';
      import { useIntlayer } from 'angular-intlayer';

      @Component({ selector: 'app-hero', template: '<app-child [content]="content()" />' })
      export class Hero {
        protected readonly content = useIntlayer('hero');
      }
    `);

    expect(pruneContext.dictionaryKeyToFieldUsageMap.get('hero')).toBe('all');
  });

  it('keeps every field when `this` escapes', () => {
    const pruneContext = analyze(`
      import { Component } from '@angular/core';
      import { useIntlayer } from 'angular-intlayer';

      @Component({ selector: 'app-hero', template: '{{ content().title }}' })
      export class Hero {
        protected readonly content = useIntlayer('hero');
        read() {
          const { content } = this;
          return content().subtitle;
        }
      }
    `);

    expect(pruneContext.dictionaryKeyToFieldUsageMap.get('hero')).toBe('all');
  });

  it('ignores the `this` of a nested function', () => {
    const pruneContext = analyze(`
      import { Component } from '@angular/core';
      import { useIntlayer } from 'angular-intlayer';

      @Component({ selector: 'app-hero', template: '{{ content().title }}' })
      export class Hero {
        protected readonly content = useIntlayer('hero');
        handler = function () { return this; };
      }
    `);

    expect(pruneContext.dictionaryKeyToFieldUsageMap.get('hero')).toEqual(
      new Set(['title'])
    );
  });

  it.each([
    ['equals(other: Hero) { return this.content === other.content; }'],
    ['static read(hero: Hero) { return hero.content.subtitle; }'],
    ['read = function () { return this.content.subtitle; };'],
  ])('keeps every field when another object exposes it: %p', (member) => {
    const pruneContext = analyze(`
      import { useIntlayer } from 'lit-intlayer';

      export class Hero {
        private readonly content = useIntlayer('hero');
        render() { return this.content.title; }
        ${member}
      }
    `);

    expect(pruneContext.dictionaryKeyToFieldUsageMap.get('hero')).toBe('all');
  });

  it('keeps every field when the template is built at runtime', () => {
    const pruneContext = analyze(`
      import { Component } from '@angular/core';
      import { useIntlayer } from 'angular-intlayer';

      @Component({ selector: 'app-hero', template: \`{{ content().\${field} }}\` })
      export class Hero {
        protected readonly content = useIntlayer('hero');
      }
    `);

    expect(pruneContext.dictionaryKeyToFieldUsageMap.get('hero')).toBe('all');
  });
  it('follows an `@if` alias and a collection iterated with `@for`', () => {
    const pruneContext = analyze(`
      import { Component } from '@angular/core';
      import { useIntlayer } from 'angular-intlayer';

      @Component({
        selector: 'app-entry',
        template: \`
          @if (entry(); as entry) { <h3>{{ entry.title }}</h3><p>{{ entry?.summary }}</p> }
        \`,
      })
      export class Entry {
        protected readonly entry = useIntlayer('changelog', () => ({ item: 'v1' }));
      }

      @Component({
        selector: 'app-list',
        template: \`@for (entry of allEntries(); track entry.id) { <li>{{ entry.title }}</li> }\`,
      })
      export class List {
        protected readonly allEntries = useIntlayer('releases');
      }
    `);

    expect(pruneContext.dictionaryKeyToFieldUsageMap.get('changelog')).toEqual(
      new Set(['title', 'summary'])
    );
    expect(pruneContext.dictionaryKeyToFieldUsageMap.get('releases')).toBe(
      'all'
    );
    expect(pruneContext.dictionaryKeysWithUntrackedBindings.size).toBe(0);
  });

  it('reads no content field for `metadataOnly`', () => {
    const pruneContext = analyze(`
      import { Component, computed } from '@angular/core';
      import { useIntlayer } from 'angular-intlayer';

      @Component({ selector: 'app-list', template: '' })
      export class List {
        private readonly metadataEntries = useIntlayer('changelog', { metadataOnly: true });
        readonly entries = computed(() => [...this.metadataEntries()]);
      }
    `);

    expect(pruneContext.dictionaryKeyToFieldUsageMap.has('changelog')).toBe(
      false
    );
    expect(pruneContext.dictionaryKeysWithUntrackedBindings.size).toBe(0);
  });
});
