import { describe, expect, it } from 'bun:test';
import { collectTemplateFieldReads } from './angularTemplateFieldReads';

/** Reads of `content` in one inline template. */
const readsOf = (template: string, signalName = 'content') =>
  collectTemplateFieldReads(
    { templates: [template], hostExpressions: [] },
    signalName
  );

describe('collectTemplateFieldReads', () => {
  it('lists the fields read through the signal', () => {
    expect(
      readsOf(
        '<h1>{{ content().title }}</h1><p [title]="content()?.hint" (click)="go(content()!.link)">{{ this.content().body }}</p>'
      )
    ).toEqual(new Set(['title', 'hint', 'link', 'body']));
  });

  it('ignores static text: file names, words, other attributes', () => {
    expect(
      readsOf(
        '<app-panel path="content.{en,fr}.content.ts" class="content-box">The content of {{ content().title }}</app-panel>'
      )
    ).toEqual(new Set(['title']));
  });

  it('reads interpolations of plain attributes, not their text or string literals', () => {
    expect(
      readsOf(
        '<app-row call="content().title" title="{{ content().hint }}" [label]="\'content().other\' + content().label" />'
      )
    ).toEqual(new Set(['hint', 'label']));
    expect(
      readsOf('<app-row call="@for (entry of content().team)" />')
    ).toEqual(new Set());
  });

  it('reads control-flow parameters and host bindings', () => {
    expect(
      collectTemplateFieldReads(
        {
          templates: [
            '@switch (content().kind) { @case (content().first) {} } @defer (when content().ready) {}',
          ],
          hostExpressions: ['content().ariaLabel', 'this.content().tooltip'],
        },
        'content'
      )
    ).toEqual(new Set(['kind', 'first', 'ready', 'ariaLabel', 'tooltip']));
  });

  it('follows aliases of the signal', () => {
    expect(
      readsOf(
        '@if (product(); as product) { {{ product.name }} {{ product?.price.value }} } @let item = product(); {{ item.pitch }}',
        'product'
      )
    ).toEqual(new Set(['name', 'price', 'pitch']));
    expect(
      readsOf('<div *ngIf="content() as text">{{ text.title }}</div>')
    ).toEqual(new Set(['title']));
  });

  it('reads every entry of an iterated signal', () => {
    expect(
      readsOf('@for (entry of content(); track entry.id) { {{ entry.title }} }')
    ).toBe('all');
    expect(
      readsOf('<li *ngFor="let entry of content()">{{ entry }}</li>')
    ).toBe('all');
  });

  it('gives up when the content or an alias is passed on whole', () => {
    expect(readsOf('<app-child [content]="content()" />')).toBeNull();
    expect(readsOf('{{ content()[key] }}')).toBeNull();
    expect(
      readsOf('@if (content(); as text) { <app-child [text]="text" /> }')
    ).toBeNull();
    expect(readsOf('@let text = content(); {{ format(text) }}')).toBeNull();
  });

  it('gives up on a call in text the split cannot see', () => {
    expect(
      readsOf('<p i18n>{ content().count, plural, =1 {one} other {many} }</p>')
    ).toBeNull();
  });

  it('ignores comments', () => {
    expect(readsOf('<!-- [x]="content()" --> {{ content().title }}')).toEqual(
      new Set(['title'])
    );
  });
});
