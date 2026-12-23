import { describe, expect, it, vi } from 'bun:test';
import * as NodeTypes from '@intlayer/types/nodeType';

const mockConfig = vi.hoisted(() => ({
  editor: { enabled: false },
  internationalization: { defaultLocale: 'en', locales: ['en'] },
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

import { getDictionary } from './getDictionary';
import { renderHTML, useHTMLRenderer } from './html/HTMLRenderer';
import { installIntlayerHTML } from './html/installIntlayerHTML';

type ChildrenProps = { children?: string; [attribute: string]: unknown };

const Badge = ({ children }: ChildrenProps) =>
  `<span class="badge">${children}</span>`;

describe('renderHTML', () => {
  it('renders custom tags with the given components', () => {
    expect(
      renderHTML('<p>Hi <Badge>new</Badge></p>', { components: { Badge } })
    ).toBe('<p>Hi <span class="badge">new</span></p>');
  });

  it('passes attributes, not the React key, to components', () => {
    const PlanLink = (props: ChildrenProps) => JSON.stringify(props);

    expect(
      renderHTML('<PlanLink plan="pro">Go</PlanLink>', {
        components: { PlanLink },
      })
    ).toBe('{"plan":"pro","children":"Go"}');
  });

  it('keeps void elements without a closing tag', () => {
    expect(renderHTML('<p>a<br/>b</p>')).toBe('<p>a<br>b</p>');
  });
});

describe('installIntlayerHTML components', () => {
  installIntlayerHTML({ components: { Badge } });

  it('apply to useHTMLRenderer, merged with its own', () => {
    const strong = ({ children }: ChildrenProps) => `<b>${children}</b>`;

    expect(
      useHTMLRenderer({ components: { strong } })(
        '<p><strong>Hi</strong> <Badge>new</Badge></p>'
      )
    ).toBe('<p><b>Hi</b> <span class="badge">new</span></p>');
  });

  it('apply to the value of HTML nodes', () => {
    const { notice } = getDictionary(
      {
        key: 'html-provider',
        content: {
          notice: {
            nodeType: NodeTypes.HTML,
            [NodeTypes.HTML]: '<p>Hi <Badge>new</Badge></p>',
          },
        },
      } as any,
      'en'
    ) as any;

    expect(notice.value).toBe('<p>Hi <span class="badge">new</span></p>');
    expect(notice.toHTML()).toBe(notice.value);
  });
});
