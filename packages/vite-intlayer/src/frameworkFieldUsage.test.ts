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
    ).toBeUndefined();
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
});
