import { describe, expect, it } from 'bun:test';
import { collectMessageUsages } from '@intlayer/lsp/utils';
import {
  extractAngularTemplateExpressions,
  inlineAngularTemplates,
} from './angularTemplate';

describe('extractAngularTemplateExpressions', () => {
  it('collects interpolations and attribute bindings', () => {
    const template = [
      `<h1>{{ content().title }}</h1>`,
      `<div [innerHTML]="content().html"></div>`,
      `<button (click)="select(content().id)">x</button>`,
    ].join('\n');

    expect(extractAngularTemplateExpressions(template)).toEqual([
      'content().title',
      'content().html',
      'select(content().id)',
    ]);
  });

  it('reads control-flow parameters with nested parentheses', () => {
    const template = `@for (item of content().items; track $index) {}`;

    expect(extractAngularTemplateExpressions(template)).toEqual([
      'content().items',
      '$index',
    ]);
  });

  it('strips pipes, micro-syntax and aliases', () => {
    const template = [
      `<p>{{ content().date | date:'short' }}</p>`,
      `<li *ngFor="let item of content().list; trackBy: trackItem"></li>`,
      `@if (content().user; as user) {}`,
    ].join('\n');

    expect(extractAngularTemplateExpressions(template)).toEqual([
      'content().date',
      'content().list',
      'trackItem',
      'content().user',
    ]);
  });

  it('drops expressions that do not parse', () => {
    expect(extractAngularTemplateExpressions(`{{ a b c }}{{ ok }}`)).toEqual([
      'ok',
    ]);
  });
});

describe('inlineAngularTemplates', () => {
  it('replaces templateUrl with the external template expressions', async () => {
    const source = `@Component({ templateUrl: './app.html' }) class App {}`;

    expect(
      await inlineAngularTemplates(source, async () => `{{ content().title }}`)
    ).toBe(`@Component({ template: [content().title] }) class App {}`);
  });

  it('keeps an unreadable templateUrl untouched', async () => {
    const source = `@Component({ templateUrl: './missing.html' }) class App {}`;

    expect(await inlineAngularTemplates(source, async () => null)).toBe(source);
  });

  it('traces every field an external template reads', async () => {
    const source = `
      import { Component } from '@angular/core';
      import { useIntlayer } from 'angular-intlayer';

      @Component({ selector: 'app-root', templateUrl: './app.html' })
      export class App {
        content = useIntlayer('app');
      }
    `;
    const template = `
      <h1>{{ content().title }}, Angular!</h1>
      <p [innerHTML]="content().markdownContent"></p>
      <p>{{ content().cars(5) }}</p>
      <p>{{ content().nested.deep.text }}</p>
      @for (item of content().arrayStrings; track $index) {
        <li>{{ item }}</li>
      }
      <li *ngFor="let item of content().arrayObjects">{{ item.label }}</li>
    `;
    const script = await inlineAngularTemplates(source, async () => template);

    const fieldPaths = collectMessageUsages(script)
      .filter(
        (usage) => usage.dictionaryKey === 'app' && usage.kind === 'member'
      )
      .map((usage) => usage.fieldPath.join('.'));

    expect(fieldPaths).toEqual(
      expect.arrayContaining([
        'title',
        'markdownContent',
        'cars',
        'nested.deep.text',
        'arrayStrings',
        'arrayObjects',
      ])
    );
  });
});
