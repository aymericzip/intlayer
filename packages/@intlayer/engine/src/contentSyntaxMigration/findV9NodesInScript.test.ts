import { describe, expect, it } from 'bun:test';
import { findV9NodesInScript } from './findV9NodesInScript';

describe('findV9NodesInScript', () => {
  it('lists the hand-written v9 nodes with their line', () => {
    const source = `import { t, type Dictionary } from 'intlayer';

export default {
  key: 'home',
  content: {
    title: t({ en: 'Hi' }),
    legacy: { nodeType: 'translation', translation: { en: 'Old' } },
    quoted: { "nodeType": "markdown", markdown: '# Old' },
    constant: { nodeType: NodeTypes.ENUMERATION, enumeration: {} },
  },
} satisfies Dictionary;
`;

    expect(findV9NodesInScript(source)).toEqual([
      { line: 7, nodeType: 'translation' },
      { line: 8, nodeType: 'markdown' },
      { line: 9, nodeType: 'NodeTypes.ENUMERATION' },
    ]);
  });

  it('ignores the DOM nodeType and unknown values', () => {
    expect(
      findV9NodesInScript(
        "if (element.nodeType === 1) {}\nconst x = { nodeType: 'paragraph' };"
      )
    ).toEqual([]);
  });
});
