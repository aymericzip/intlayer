import { describe, expect, it } from 'bun:test';
import { render, screen, waitFor } from '@testing-library/react';
import { CodeBlock } from './CodeBlockClient';

/** Shiki loads lazily: its update has to land before the test ends. */
const waitForHighlight = (element: HTMLElement) =>
  waitFor(() => expect(element.querySelector('pre.shiki')).not.toBeNull(), {
    timeout: 4000,
  });

describe('CodeBlock', () => {
  it('renders standard code block by default without inverse classes', async () => {
    render(
      <CodeBlock lang="bash" data-testid="code-block">
        npx intlayer config push
      </CodeBlock>
    );

    const el = screen.getByTestId('code-block');
    expect(el).toBeDefined();
    expect(el.classList.contains('shiki-inverse')).toBe(false);
    expect(el.getAttribute('data-inverse')).toBeNull();

    await waitForHighlight(el);
  });

  it('renders with inverse classes and attributes when isInverse is true', async () => {
    render(
      <CodeBlock lang="bash" isInverse data-testid="code-block-inverse">
        npx intlayer config push
      </CodeBlock>
    );

    const el = screen.getByTestId('code-block-inverse');
    expect(el.classList.contains('shiki-inverse')).toBe(true);
    expect(el.classList.contains('text-text-opposite')).toBe(true);
    expect(el.getAttribute('data-inverse')).toBe('true');

    await waitForHighlight(el);
  });

  it('renders with explicit isDarkMode values', async () => {
    const { rerender } = render(
      <CodeBlock lang="bash" isDarkMode={true} data-testid="code-block-dark">
        npx intlayer config push
      </CodeBlock>
    );

    let el = screen.getByTestId('code-block-dark');
    expect(el.classList.contains('shiki-dark')).toBe(true);
    expect(el.getAttribute('data-shiki-theme')).toBe('dark');

    rerender(
      <CodeBlock lang="bash" isDarkMode={false} data-testid="code-block-dark">
        npx intlayer config push
      </CodeBlock>
    );

    el = screen.getByTestId('code-block-dark');
    expect(el.classList.contains('shiki-light')).toBe(true);
    expect(el.getAttribute('data-shiki-theme')).toBe('light');

    await waitForHighlight(el);
  });
});
