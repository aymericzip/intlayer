import { describe, expect, it } from 'bun:test';
import {
  applySourceEdits,
  createComponentExtraction,
  createContentReader,
} from './componentExtraction';
import type { ScriptNode } from './scriptAst';

const literal = (value: string, start: number): ScriptNode =>
  ({
    type: 'StringLiteral',
    value,
    start,
    end: start + value.length + 2,
  }) as ScriptNode;

describe('createContentReader', () => {
  it('names the new variable after the free one', () => {
    const reader = createContentReader(undefined, new Set(['content']));

    expect(reader.declaredName).toBe('content1');
    expect(reader.getContentAccess('title')).toBe('content1.title');
  });

  it('binds a reserved field name to another variable', () => {
    const pattern = {
      type: 'ObjectPattern',
      start: 6,
      end: 15,
      properties: [
        {
          type: 'ObjectProperty',
          start: 8,
          end: 13,
          key: { type: 'Identifier', name: 'title' },
          value: { type: 'Identifier', name: 'title' },
        },
      ],
    } as ScriptNode;
    const reader = createContentReader(
      { key: 'app', hook: 'useIntlayer', pattern, availableFrom: 0 },
      new Set(['title'])
    );

    expect(reader.getContentAccess('delete')).toBe('deleteContent');
    expect(reader.getDestructuringEdits()).toEqual([
      { start: 13, end: 13, replacement: ', delete: deleteContent' },
    ]);
  });
});

describe('createComponentExtraction', () => {
  it('shares one field between repeated texts and skips technical ones', () => {
    const code = `a('Hello world'); b === 'Hello world'; c('Hello world')`;
    const extraction = createComponentExtraction({
      code,
      shouldExtract: () => true,
      generateKey: (text) => text.replace(/\W/g, ''),
      isOffsetIgnored: () => false,
    });
    const call = (start: number): ScriptNode =>
      ({
        type: 'CallExpression',
        callee: { type: 'Identifier', name: 'a' },
        arguments: [literal('Hello world', start)],
      }) as ScriptNode;

    extraction.addScript({
      type: 'Program',
      body: [
        call(2),
        {
          type: 'BinaryExpression',
          operator: '===',
          left: { type: 'Identifier', name: 'b' },
          right: literal('Hello world', 24),
        },
        call(41),
      ],
    } as ScriptNode);

    const { content, edits } = extraction.finish((field) => `content.${field}`);

    expect(content).toEqual({ Helloworld: 'Hello world' });
    expect(edits.map(({ start }) => start)).toEqual([2, 41]);
  });
});

describe('applySourceEdits', () => {
  it('drops an edit inside a replaced range', () => {
    const calls: string[] = [];
    const source = {
      overwrite: (start: number, end: number, replacement: string) =>
        calls.push(`overwrite ${start}-${end} ${replacement}`),
      appendLeft: (position: number, replacement: string) =>
        calls.push(`append ${position} ${replacement}`),
    };

    applySourceEdits(source, [
      { start: 4, end: 7, replacement: 'TWO' },
      { start: 0, end: 13, replacement: 'all' },
      { start: 13, end: 13, replacement: '!' },
    ]);

    expect(calls).toEqual(['overwrite 0-13 all', 'append 13 !']);
  });
});
