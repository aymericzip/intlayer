import { describe, expect, it } from 'bun:test';
import { DiagnosticSeverity } from 'vscode-languageserver/node';
import { computeContentSyntaxDiagnostics } from './contentSyntaxDiagnostics';

const toJSON = (content: unknown): string =>
  JSON.stringify({ key: 'app', content }, null, 2);

/** Text of the line a diagnostic starts on. */
const getLine = (text: string, line: number): string =>
  text.split('\n')[line] ?? '';

describe('computeContentSyntaxDiagnostics', () => {
  it('reports nothing for content in the $ syntax', () => {
    const text = toJSON({
      title: { $t: { en: 'Hi', fr: 'Salut' } },
      count: { $plural: { one: '1 item', other: 'items' }, $variable: 'n' },
      $$price: 'escaped field',
    });

    expect(computeContentSyntaxDiagnostics(text, '/app.content.json')).toEqual(
      []
    );
  });

  it('puts a v9 node error on the key holding the node', () => {
    const text = toJSON({
      title: { nodeType: 'translation', translation: { en: 'Hi' } },
    });
    const [diagnostic, ...others] = computeContentSyntaxDiagnostics(
      text,
      '/app.content.json'
    );

    expect(others).toEqual([]);
    expect(diagnostic?.severity).toBe(DiagnosticSeverity.Error);
    expect(diagnostic?.message).toContain('npx intlayer upgrade');
    expect(getLine(text, diagnostic!.range.start.line)).toContain('"title"');
  });

  it('reports unknown $ keys and attributes on the wrong node', () => {
    const text = toJSON({
      nested: { label: { $unknown: 'x' } },
      greeting: { $t: { en: 'Hi' }, $variable: 'name' },
    });
    const messages = computeContentSyntaxDiagnostics(
      text,
      '/app.content.json'
    ).map(({ message }) => message);

    expect(messages).toHaveLength(2);
    expect(messages[0]).toContain('Unknown key "$unknown"');
    expect(messages[1]).toContain('"$variable" is not an attribute of "$t"');
  });

  it('accepts JSONC comments and trailing commas', () => {
    const text = `{
  // greeting of the home page
  "key": "app",
  "content": {
    "title": { "nodeType": "translation", "translation": { "en": "Hi" } },
  },
}`;

    expect(
      computeContentSyntaxDiagnostics(text, '/app.content.jsonc')
    ).toHaveLength(1);
  });

  it('puts the error of an array item on the list', () => {
    const text = toJSON({ intro: 'Hi', steps: ['a', { $unknown: 'x' }] });
    const [diagnostic] = computeContentSyntaxDiagnostics(
      text,
      '/app.content.json'
    );

    expect(getLine(text, diagnostic!.range.start.line)).toContain('"steps"');
  });

  it('checks content holding // in its strings', () => {
    expect(
      computeContentSyntaxDiagnostics(
        '{ "content": { "a": "x // y", "b": { "$unknown": 1 } } }',
        '/app.content.json'
      )
    ).toHaveLength(1);
  });

  it('ignores scripts, unparsable text and files without content', () => {
    expect(
      computeContentSyntaxDiagnostics(
        'export default { content: { title: { nodeType: "translation" } } }',
        '/app.content.ts'
      )
    ).toEqual([]);
    expect(
      computeContentSyntaxDiagnostics('{ "content": ', '/app.content.json')
    ).toEqual([]);
    expect(
      computeContentSyntaxDiagnostics('{ "key": "app" }', '/app.content.json')
    ).toEqual([]);
  });
});
