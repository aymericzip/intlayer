import { describe, expect, it, vi } from 'bun:test';
import { ElementRef, Injector, Renderer2 } from '@angular/core';

const mockConfig = vi.hoisted(() => ({
  editor: { enabled: true },
  internationalization: { defaultLocale: 'en', locales: ['en'] },
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

// Inside the editor frame
vi.mock('@intlayer/core/editor', () => ({ isEnabled: true }));

vi.mock('../editor/ContentSelector.component', () => ({
  ContentSelectorWrapperComponent: class {},
}));

import { runInInjectionContext } from '@angular/core';
import { html, insert } from '@intlayer/core/transpiler';
import { getDictionary } from '../getDictionary';
import { IntlayerNodeComponent } from './IntlayerNode.component';

type FakeElement = {
  name: string;
  attributes: Record<string, string>;
  children: unknown[];
  innerHTML?: string;
};

const createFakeElement = (name: string): FakeElement => ({
  name,
  attributes: {},
  children: [],
});

/** Renderer over plain objects: the package has no DOM in its tests. */
const fakeRenderer = {
  createElement: createFakeElement,
  createText: (text: string) => text,
  setStyle: () => {},
  setAttribute: (element: FakeElement, name: string, value: string) => {
    element.attributes[name] = value;
  },
  setProperty: (element: FakeElement, name: string, value: string) => {
    element.children = [];
    if (name === 'innerHTML') element.innerHTML = value;
  },
  appendChild: (parent: FakeElement, child: unknown) => {
    parent.children.push(child);
  },
};

const createComponent = () => {
  const host = createFakeElement('intlayer-node');
  const injector = Injector.create({
    providers: [
      { provide: ElementRef, useValue: new ElementRef(host) },
      { provide: Renderer2, useValue: fakeRenderer },
    ],
  });
  const component = runInInjectionContext(
    injector,
    () => new IntlayerNodeComponent()
  );

  const update = (node: unknown): void => {
    component.node = node;
    component.ngOnChanges();
  };

  return { host, update };
};

const render = (node: unknown): FakeElement => {
  const { host, update } = createComponent();
  update(node);

  return host;
};

const content = getDictionary(
  {
    key: 'card',
    content: {
      title: 'Hello',
      welcome: insert('Hi {{name}}'),
      hero: insert(html('Running in <b>{{framework}}</b>')),
    },
  } as any,
  'en'
) as any;

describe('IntlayerNodeComponent in the editor frame', () => {
  it('wraps a text in the editor selector', () => {
    const [selector] = render(content.title).children as FakeElement[];

    expect(selector?.name).toBe('intlayer-content-selector-wrapper');
    expect(selector?.attributes).toEqual({
      'dictionary-key': 'card',
      'key-path': JSON.stringify([{ type: 'object', key: 'title' }]),
    });
    expect(selector?.children).toEqual(['Hello']);
  });

  it('wraps the result of an insertion', () => {
    const [selector] = render(content.welcome({ name: 'Ada' }))
      .children as FakeElement[];

    expect(selector?.attributes['key-path']).toContain('insertion');
    expect(selector?.children).toEqual(['Hi Ada']);
  });

  it('renders an html node as HTML', () => {
    const [selector] = render(content.hero({ framework: 'Angular' }))
      .children as FakeElement[];

    expect(selector?.innerHTML).toBe('Running in <b>Angular</b>');
  });

  it('renders a plain value as text, without selector', () => {
    expect(render(12).children).toEqual(['12']);
    expect(render(undefined).children).toEqual([]);
  });

  it('keeps the DOM when a new node renders the same content', () => {
    const { host, update } = createComponent();
    update(content.welcome({ name: 'Ada' }));
    const [selector] = host.children;

    update(content.welcome({ name: 'Ada' }));
    expect(host.children[0]).toBe(selector);

    update(content.welcome({ name: 'Grace' }));
    expect((host.children[0] as FakeElement).children).toEqual(['Hi Grace']);
  });
});
