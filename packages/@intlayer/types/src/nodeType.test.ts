import { describe, expect, it } from 'bun:test';
import {
  escapeFieldKey,
  formatNodeType,
  getContentNodeType,
  getNodeAttribute,
  getNodeAttributes,
  getNodeContent,
  getNodeKey,
  getNodeTypeOfKey,
  HTML,
  isContentNode,
  isEscapedFieldKey,
  isNodeAttributeKey,
  isNodeKey,
  isNodeOfType,
  NESTED,
  NODE_KEYS,
  NODE_TYPES_BY_KEY,
  PLUGIN_NODE_TYPES,
  PLURAL,
  setNodeContent,
  TRANSLATION,
  unescapeFieldKey,
} from './nodeType';

describe('node keys', () => {
  it('maps every plugin node type to a key, both ways', () => {
    for (const nodeType of PLUGIN_NODE_TYPES) {
      const nodeKey = NODE_KEYS[nodeType];

      expect(nodeKey.startsWith('$')).toBe(true);
      expect(NODE_TYPES_BY_KEY[nodeKey]).toBe(nodeType);
      expect(getNodeKey(nodeType)).toBe(nodeKey);
      expect(getNodeTypeOfKey(nodeKey)).toBe(nodeType);
    }
  });

  it('tells the node keys and attribute keys', () => {
    expect(isNodeKey('$t')).toBe(true);
    expect(isNodeKey('$variable')).toBe(false);
    expect(isNodeKey('toString')).toBe(false);
    expect(isNodeAttributeKey('$variable')).toBe(true);
    expect(isNodeAttributeKey('variable')).toBe(false);
    expect(isNodeAttributeKey('$t')).toBe(false);
    expect(getNodeTypeOfKey('constructor')).toBeUndefined();
  });
});

describe('formatNodeType', () => {
  it('writes the node key and the prefixed attributes', () => {
    expect(formatNodeType(PLURAL, { other: 'x' }, { variable: 'n' })).toEqual({
      $plural: { other: 'x' },
      $variable: 'n',
    });
  });

  it('leaves out the undefined attributes', () => {
    expect(
      Object.keys(formatNodeType(NESTED, 'footer', { path: undefined }))
    ).toEqual(['$nest']);
  });
});

describe('getContentNodeType', () => {
  it('reads the type of a node, wherever its key is', () => {
    expect(getContentNodeType({ $t: {} })).toBe(TRANSLATION);
    expect(getContentNodeType({ $variable: 'n', $plural: {} })).toBe(PLURAL);
  });

  it('is undefined for the values that are not nodes', () => {
    expect(getContentNodeType({ title: 'Hi' })).toBeUndefined();
    expect(getContentNodeType({ $$price: '10' })).toBeUndefined();
    expect(getContentNodeType({ nodeType: 'translation' })).toBeUndefined();
    expect(getContentNodeType(['$t'])).toBeUndefined();
    expect(getContentNodeType('$t')).toBeUndefined();
    expect(getContentNodeType(null)).toBeUndefined();
    expect(
      getContentNodeType({ $$typeof: Symbol.for('react.element'), type: 'b' })
    ).toBeUndefined();
  });

  it('stops at the first plain field', () => {
    expect(getContentNodeType({ title: 'Hi', $t: {} })).toBeUndefined();
  });
});

describe('node guards and accessors', () => {
  const node = formatNodeType(HTML, '<b>Hi</b>', { tags: ['b'] });

  it('tests the type of a node by its key', () => {
    expect(isContentNode(node)).toBe(true);
    expect(isNodeOfType(node, HTML)).toBe(true);
    expect(isNodeOfType(node, TRANSLATION)).toBe(false);
    expect(isNodeOfType('$html', HTML)).toBe(false);
  });

  it('reads the content and the attributes', () => {
    expect(getNodeContent(node, HTML)).toBe('<b>Hi</b>');
    expect(getNodeAttribute(node, 'tags')).toEqual(['b']);
    expect(getNodeAttribute(node, 'variable')).toBeUndefined();
    expect(getNodeAttributes(node)).toEqual({ tags: ['b'] });
  });

  it('copies a node with another content, keeping its attributes', () => {
    const copy = setNodeContent(node, HTML, '<i>Hi</i>');

    expect(copy).toEqual({ $html: '<i>Hi</i>', $tags: ['b'] });
    expect(node.$html).toBe('<b>Hi</b>');
  });
});

describe('field escape', () => {
  it('escapes and restores the fields that start with `$`', () => {
    expect(escapeFieldKey('$price')).toBe('$$price');
    expect(escapeFieldKey('price')).toBe('price');
    expect(unescapeFieldKey('$$price')).toBe('$price');
    expect(unescapeFieldKey('$t')).toBe('$t');
    expect(isEscapedFieldKey('$$price')).toBe(true);
    expect(isEscapedFieldKey('$price')).toBe(false);
  });
});
