// @vitest-environment node
import { describe, expect, it } from 'bun:test';
import {
  renderIntlayerNode,
  renderLazyIntlayerNode,
} from './renderIntlayerNode';

describe('renderIntlayerNode', () => {
  it('behaves like its value', () => {
    const node = renderIntlayerNode({ value: 'Hello' });

    expect(node.value).toBe('Hello');
    expect(`${node}!`).toBe('Hello!');
    expect(node.toUpperCase()).toBe('HELLO');
    expect('toUpperCase' in node).toBe(true);
    expect(node.length).toBe(5);
  });

  it('serves the updated value after __update', () => {
    const node = renderIntlayerNode({ value: 'Hello' });

    node.__update(renderIntlayerNode({ value: 'Bonjour' }));

    expect(node.value).toBe('Bonjour');
    expect(node.toUpperCase()).toBe('BONJOUR');
  });
});

describe('renderLazyIntlayerNode', () => {
  it('displays its children without computing the value', () => {
    let computeCount = 0;
    const node = renderLazyIntlayerNode({
      getValue: () => {
        computeCount++;
        return '<b>Hi</b>';
      },
      children: '**Hi**',
    });

    expect(`${node}`).toBe('**Hi**');
    expect(String(node)).toBe('**Hi**');
    expect(computeCount).toBe(0);

    expect(node.value).toBe('<b>Hi</b>');
    expect(node.raw).toBe('<b>Hi</b>');
    expect(node.toUpperCase()).toBe('<B>HI</B>');
    expect(computeCount).toBe(1);
  });

  it('keeps displaying children overriding the value after __update', () => {
    const node = renderLazyIntlayerNode({
      getValue: () => '<b>Hi</b>',
      children: '**Hi**',
    });

    node.__update(renderIntlayerNode({ value: '<b>Salut</b>' }));

    expect(node.value).toBe('<b>Salut</b>');
    expect(`${node}`).toBe('**Hi**');
  });

  it('displays the updated value when children matched the value', () => {
    const node = renderLazyIntlayerNode({
      getValue: () => 'Hi',
      children: 'Hi',
    });

    node.__update(renderIntlayerNode({ value: 'Salut' }));

    expect(`${node}`).toBe('Salut');
    expect(String(node)).toBe('Salut');
  });
});
