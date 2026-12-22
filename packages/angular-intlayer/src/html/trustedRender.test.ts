import { describe, expect, it } from 'bun:test';
import { compile } from '@intlayer/core/markdown';
import { htmlRuntime } from '../markdown/installIntlayerMarkdown';
import { getTrustedRenderer } from './trustedNode';
import { renderTrustedHTML, renderTrustedNode } from './trustedRender';

describe('renderTrustedHTML', () => {
  it('keeps the attributes Angular strips: id, style, data-*', () => {
    expect(
      renderTrustedHTML(
        '<h2 id="intro" style="color:red" data-step="1">Intro</h2>'
      )
    ).toBe('<h2 id="intro" style="color:red" data-step="1">Intro</h2>');
  });

  it('renders custom tags with their components', () => {
    expect(
      renderTrustedHTML('<p>Go <PlanLink plan="pro">Pro</PlanLink></p>', {
        components: {
          PlanLink: ({ plan, children }) =>
            `<a href="#plan-${String(plan)}">${children}</a>`,
        },
      })
    ).toBe('<p>Go <a href="#plan-pro">Pro</a></p>');
  });

  it('keeps only the content of a custom tag without a component', () => {
    expect(renderTrustedHTML('<p>A <Badge>new</Badge> tag</p>')).toBe(
      '<p>A new tag</p>'
    );
  });

  it('drops scripts, event handlers and script URLs', () => {
    const html = renderTrustedHTML(
      '<p onclick="alert(1)">Hi</p><script>alert(2)</script><a href="javascript:alert(3)">x</a><a href="/ok">y</a>'
    );

    expect(html).toBe('<p>Hi</p><a>x</a><a href="/ok">y</a>');
  });

  it('merges `.use()` attributes into tags, custom tags kept', () => {
    expect(
      renderTrustedHTML('<strong class="a">b</strong> <Badge>c</Badge>', {
        attributeOverrides: {
          strong: { class: 'z' },
          Badge: { class: 'badge' },
        },
      })
    ).toBe('<strong class="a z">b</strong> <badge class="badge">c</badge>');
  });

  it('renders compiled Markdown with its MDX components', () => {
    const compiled = compile('# Title\n\n<Callout>Note</Callout>', {
      runtime: htmlRuntime,
    }) as string;

    const html = renderTrustedHTML(compiled, {
      components: {
        Callout: ({ children }) => `<aside class="callout">${children}</aside>`,
      },
    });

    expect(html).toContain('<h1 id="title">Title</h1>');
    expect(html).toContain('<aside class="callout">');
    expect(html).toContain('Note');
  });
});

describe('getTrustedRenderer', () => {
  it('reads no renderer from plain values', () => {
    expect(getTrustedRenderer('<b>x</b>')).toBeUndefined();
    expect(getTrustedRenderer({ value: '<b>x</b>' })).toBeUndefined();
    expect(getTrustedRenderer(null)).toBeUndefined();
    expect(renderTrustedNode('<b>x</b>')).toBeUndefined();
  });
});
