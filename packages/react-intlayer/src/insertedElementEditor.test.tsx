import { afterAll, describe, expect, it, vi } from 'bun:test';
import { insert, t } from '@intlayer/core/transpiler';
import { renderToStaticMarkup } from 'react-dom/server';

const { mockConfig, previousReactNodeFlag } = vi.hoisted(() => {
  const previousReactNodeFlag = process.env.INTLAYER_NODE_TYPE_REACT_NODE;
  // What the build sets when no dictionary holds a React element
  process.env.INTLAYER_NODE_TYPE_REACT_NODE = 'false';

  return {
    previousReactNodeFlag,
    mockConfig: {
      editor: { enabled: true },
      internationalization: { defaultLocale: 'en', locales: ['en'] },
    },
  };
});

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

vi.mock('./editor/ContentSelector', () => ({
  ContentSelector: ({ children, keyPath }: any) => (
    <mark data-path={keyPath.map(({ type }: any) => type).join('.')}>
      {children}
    </mark>
  ),
}));

const { getDictionary } = await import('./getDictionary');

const title: any = getDictionary(
  {
    key: 'inserted-element',
    content: { title: insert(t({ en: 'Running in {{framework}}<' })) },
  } as any,
  'en'
).title;

describe('insert() in the editor', () => {
  afterAll(() => {
    if (previousReactNodeFlag === undefined) {
      delete process.env.INTLAYER_NODE_TYPE_REACT_NODE;
    } else {
      process.env.INTLAYER_NODE_TYPE_REACT_NODE = previousReactNodeFlag;
    }
  });

  it('wraps a text value', () => {
    expect(
      renderToStaticMarkup(<h1>{title({ framework: 'React' })}</h1>)
    ).toMatch(
      /^<h1><mark data-path="[^"]*insertion[^"]*">Running in React&lt;<\/mark><\/h1>$/
    );
  });

  it('wraps a React element value', () => {
    expect(
      renderToStaticMarkup(
        <h1>{title({ framework: <span className="accent">React</span> })}</h1>
      )
    ).toMatch(
      /^<h1><mark data-path="[^"]*insertion[^"]*">Running in <span class="accent">React<\/span>&lt;<\/mark><\/h1>$/
    );
  });

  it('keeps an element without children', () => {
    expect(
      renderToStaticMarkup(<h1>{title({ framework: <br /> })}</h1>)
    ).toContain('Running in <br/>&lt;');
  });
});
