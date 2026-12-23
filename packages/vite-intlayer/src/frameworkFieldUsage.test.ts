import { describe, expect, it } from 'bun:test';
import { extractAstroFieldUsage } from './frameworkFieldUsage';

describe('extractAstroFieldUsage', () => {
  it('reads the template, not the frontmatter', () => {
    const code = [
      '---',
      "const content = useIntlayer('home');",
      'const unrelated = content.onlyInFrontmatter;',
      '---',
      '<h1>{content.title}</h1><p>{content.body}</p>',
    ].join('\n');

    expect(
      extractAstroFieldUsage(code, [
        { variableName: 'content', dictionaryKey: 'home' },
      ])
    ).toEqual(new Map([['home', new Set(['title', 'body'])]]));
  });

  it('merges the bindings of a dictionary, unless one is passed as a whole', () => {
    const bindings = [
      { variableName: 'first', dictionaryKey: 'home' },
      { variableName: '$second', dictionaryKey: 'home' },
    ];

    expect(
      extractAstroFieldUsage('<p>{first.a}{$second.b}</p>', bindings).get(
        'home'
      )
    ).toEqual(new Set(['a', 'b']));
    expect(
      extractAstroFieldUsage('<p>{first.a}{second.b}</p>', [
        bindings[0]!,
        { variableName: 'second', dictionaryKey: 'home' },
      ]).get('home')
    ).toEqual(new Set(['a', 'b']));
    expect(
      extractAstroFieldUsage('<p>{first.a}</p><Card {...second} />', [
        bindings[0]!,
        { variableName: 'second', dictionaryKey: 'home' },
      ]).has('home')
    ).toBe(false);
  });

  describe('reads next to a tracked field', () => {
    /** Fields found for a template also reading `content.title`. */
    const getFields = (template: string): string[] | undefined => {
      const fields = extractAstroFieldUsage(
        `---\nconst content = getIntlayer('home');\n---\n<h1>{content.title}</h1>${template}`,
        [{ variableName: 'content', dictionaryKey: 'home' }]
      ).get('home');

      return fields ? [...fields].sort() : undefined;
    };

    it.each([
      ['{content?.body}'],
      ["{content['body']}"],
      ["{content?.['body']}"],
      ['{content\n  .body}'],
      ['{list.map((entry) => <li>{content.body}</li>)}'],
    ])('collects the field of %p', (template) => {
      expect(getFields(template)).toEqual(['body', 'title']);
    });

    it.each([
      ['<Card {content} />'],
      ['<Card content={content} />'],
      ['<Card {...content} />'],
      ['{content[name]}'],
      ['{Object.values(content)}'],
      ['<script define:vars={{ content }}></script>'],
    ])('keeps every field of %p', (template) => {
      expect(getFields(template)).toBeUndefined();
    });

    it.each([
      ['{content && <p class="content" />}{content ? 1 : 2}'],
      ['<meta content="content" />{open && <meta content="a" />}'],
      ["{label('content')}{other.content}{style({ content: 1 })}"],
      ['<script>const hide = (content) => { hide(content); }</script>'],
    ])('ignores %p, which reads no field', (template) => {
      expect(getFields(template)).toEqual(['title']);
    });
  });
});
