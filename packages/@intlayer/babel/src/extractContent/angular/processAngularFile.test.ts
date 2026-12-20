import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import * as angularCompiler from '@angular/compiler';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { AngularTemplateCompiler } from './angularTemplate';
import { hasAngularClass, processAngularFile } from './processAngularFile';

const compiler = angularCompiler as unknown as AngularTemplateCompiler;

const configuration = {
  internationalization: { defaultLocale: 'en' },
  compiler: {},
} as unknown as IntlayerConfig;

let directory: string;

beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), 'intlayer-angular-'));
});

afterEach(() => {
  rmSync(directory, { recursive: true, force: true });
});

const extract = (
  code: string,
  {
    withCompiler = true,
    unmergedDictionaries = {},
  }: {
    withCompiler?: boolean;
    unmergedDictionaries?: Record<string, unknown>;
  } = {}
) =>
  processAngularFile({
    filePath: join(directory, 'card.component.ts'),
    code,
    dictionaryKey: 'card',
    packageName: 'angular-intlayer',
    configuration,
    unmergedDictionaries,
    compiler: withCompiler ? compiler : undefined,
  });

/** Wraps a template in a component with no field. */
const component = (template: string, members = '') => `
import { Component } from '@angular/core';

@Component({
  selector: 'app-card',
  template: \`${template}\`,
})
export class CardComponent {${members}}
`;

describe('hasAngularClass', () => {
  it('detects Angular class decorators only', () => {
    expect(hasAngularClass("@Component({ selector: 'x' })")).toBe(true);
    expect(hasAngularClass("@Injectable({ providedIn: 'root' })")).toBe(true);
    expect(hasAngularClass('export const label = "@Component";')).toBe(false);
  });
});

describe('processAngularFile – templates', () => {
  it('extracts texts, attributes and interpolations', () => {
    const result = extract(
      component(
        '<h1 title="Card title here">Welcome to the card</h1><p>Hello {{ name }}, welcome back</p>'
      )
    );

    expect(result?.code).toContain(
      '<h1 [title]="content().cardTitleHere.value">{{ content().welcomeToTheCard }}</h1>'
    );
    expect(result?.code).toContain(
      '{{ content().helloNameWelcomeBack({ name: name }) }}'
    );
    expect(result?.code).toContain("content = useIntlayer('card');");
    expect(result?.code).toContain(
      "import { useIntlayer } from 'angular-intlayer';"
    );
    expect(result?.extractedContent).toEqual({
      cardTitleHere: 'Card title here',
      welcomeToTheCard: 'Welcome to the card',
      helloNameWelcomeBack: 'Hello {{name}}, welcome back',
    });
  });

  it('extracts the strings of bound attributes and control flow blocks', () => {
    const { code = '' } =
      extract(
        component(
          `<img [alt]="busy ? 'Saving the file' : 'Save the file'" />
@if (open) { <span>Panel is open</span> } @else { <span>Panel is closed</span> }
@for (item of items; track item) { <li>{{ item }}</li> } @empty { <li>Nothing here yet</li> }`
        )
      ) ?? {};

    expect(code).toContain(
      `[alt]="busy ? content().savingTheFile.value : content().saveTheFile.value"`
    );
    expect(code).toContain('<span>{{ content().panelIsOpen }}</span>');
    expect(code).toContain('<span>{{ content().panelIsClosed }}</span>');
    expect(code).toContain('<li>{{ content().nothingHereYet }}</li>');
  });

  it('turns an interpolated attribute into a binding', () => {
    const { code = '' } =
      extract(component('<a title="Open the docs {{ version }}">Docs</a>')) ??
      {};

    expect(code).toContain(
      '[title]="content().openTheDocsVersion({ version: version })"'
    );
  });

  it('leaves untranslated and non-bindable content untouched', () => {
    const result = extract(
      component(
        `<p translate="no">Brand Name Here</p>
<p ngNonBindable>Raw {{ text }} kept here</p>
<p i18n>Translated by Angular i18n</p>
<button (click)="status = 'Done for now'">Close the panel</button>`
      )
    );

    expect(result?.code).toContain('<p translate="no">Brand Name Here</p>');
    expect(result?.code).toContain('Raw {{ text }} kept here');
    expect(result?.code).toContain('Translated by Angular i18n');
    expect(result?.code).toContain(`(click)="status = 'Done for now'"`);
    expect(Object.values(result?.extractedContent ?? {})).toEqual([
      'Close the panel',
    ]);
  });

  it('reuses the existing field, its key and its fields', () => {
    const result = extract(`
import { Component } from '@angular/core';
import { useIntlayer } from 'angular-intlayer';

@Component({
  selector: 'app-card',
  template: \`<h1>{{ text().title }}</h1><p>Title</p>\`,
})
export class CardComponent {
  text = useIntlayer('app');
}
`);

    expect(result?.dictionaryKey).toBe('app');
    expect(result?.code).toContain('<p>{{ text().title1 }}</p>');
    expect(result?.code).not.toContain("useIntlayer('card')");
    expect(result?.code.match(/import/g)).toHaveLength(2);
  });

  it('rewrites the file of a templateUrl', () => {
    const templatePath = join(directory, 'card.component.html');

    writeFileSync(
      templatePath,
      '<p>Some page text here</p>\n<!-- intlayer-ignore-next-line -->\n<p>Ignored paragraph text</p>\n'
    );

    const result = extract(`
import { Component } from '@angular/core';

@Component({ selector: 'app-card', templateUrl: './card.component.html' })
export class CardComponent {}
`);

    expect(result?.templateFiles).toEqual([
      {
        path: templatePath,
        code: '<p>{{ content().somePageTextHere }}</p>\n<!-- intlayer-ignore-next-line -->\n<p>Ignored paragraph text</p>\n',
      },
    ]);
    expect(result?.code).toContain("content = useIntlayer('card');");
    // Not written unless saved
    expect(readFileSync(templatePath, 'utf-8')).toContain(
      'Some page text here'
    );
  });

  it('keeps the templates without the Angular compiler', () => {
    const result = extract(
      component(
        '<p>Welcome to the card</p>',
        "\n  label = 'Save the changes';\n"
      ),
      { withCompiler: false }
    );

    expect(result?.code).toContain('<p>Welcome to the card</p>');
    expect(result?.extractedContent).toEqual({
      saveTheChanges: 'Save the changes',
    });
  });
});

describe('processAngularFile – classes', () => {
  it('reads the content through the instance, after it is built', () => {
    const { code = '' } =
      extract(
        component(
          '',
          `
  @Input() label = 'Default label here';
  readonly heading: string = 'Main heading text';
  status = 'Not started yet';
  items = [{ id: 'a', title: 'First item title' }];
  greeting = computed(() => \`Hello \${this.name()} there\`);
  static readonly LABEL = 'Static label text';

  save() {
    alert('Saved successfully');
    [1].forEach(function () { return 'Inner text value'; });
  }

  reset() {
    this.status = 'Back to the start';
  }
`
        )
      ) ?? {};

    // A text field follows the locale through a getter
    expect(code).toContain(
      'get heading(): string { return this.content().mainHeadingText.value; }'
    );
    // An assigned or decorated field keeps a string type
    expect(code).toContain(
      'status: string = this.content().notStartedYet.value;'
    );
    expect(code).toContain(
      '@Input() label: string = this.content().defaultLabelHere.value;'
    );
    // The getter of an object has the object as `this`
    expect(code).toContain(
      "get title() { return getIntlayer('card').firstItemTitle.value; }"
    );
    expect(code).toContain(
      'computed(() => this.content().helloNameThere({ name: this.name() }))'
    );
    expect(code).toContain(
      "static readonly LABEL = getIntlayer('card').staticLabelText.value;"
    );
    expect(code).toContain('alert(this.content().savedSuccessfully.value);');
    expect(code).toContain("return getIntlayer('card').innerTextValue.value;");
    expect(code).toContain(
      "import { getIntlayer, useIntlayer } from 'angular-intlayer';"
    );
    // The field is built before the fields reading it
    expect(code.indexOf("content = useIntlayer('card');")).toBeLessThan(
      code.indexOf('@Input()')
    );
  });

  it('names the field after the members and template variables', () => {
    const { code = '' } =
      extract(
        component(
          '@for (content1 of list; track content1) { <p>Welcome to the list</p> }',
          '\n  content = signal(0);\n'
        )
      ) ?? {};

    expect(code).toContain("content2 = useIntlayer('card');");
    expect(code).toContain('{{ content2().welcomeToTheList }}');
  });

  it('joins the existing import of the package', () => {
    const { code = '' } =
      extract(`
import { Component } from '@angular/core';
import { useLocale } from 'angular-intlayer';

@Component({ selector: 'app-card', template: '<p>Welcome to the card</p>' })
export class CardComponent {}
`) ?? {};

    expect(code).toContain(
      "import { useLocale, useIntlayer } from 'angular-intlayer';"
    );
  });

  it('leaves a file whose classes read different dictionaries', () => {
    expect(
      extract(`
import { Component } from '@angular/core';
import { useIntlayer } from 'angular-intlayer';

@Component({ selector: 'app-a', template: '<p>First text here</p>' })
export class FirstComponent { content = useIntlayer('first'); }

@Component({ selector: 'app-b', template: '<p>Second text here</p>' })
export class SecondComponent { content = useIntlayer('second'); }
`)
    ).toBeNull();
  });

  it('keeps the field a text is already stored under', () => {
    const result = extract(component('<p>Save all the changes</p>'), {
      unmergedDictionaries: {
        card: [
          {
            key: 'card',
            content: {
              saveChanges: {
                nodeType: 'translation',
                translation: { en: 'Save all the changes' },
              },
            },
          },
        ],
      },
    });

    expect(result?.code).toContain('{{ content().saveChanges }}');
  });
});
