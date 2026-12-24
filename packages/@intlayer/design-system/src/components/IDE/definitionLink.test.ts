import { afterEach, describe, expect, it } from 'bun:test';
import { getDefinitionPath, linkDefinitions } from './definitionLink';

const DEFINITIONS = [{ key: 'booking', path: 'en.json' }];

/** Hovers a Shiki token, and returns the texts it links. */
const getLinkedTexts = (text: string, className = 'shiki'): string[] => {
  document.body.innerHTML = `<pre class="${className}"><code><span class="line"><span id="token"></span></span></code></pre>`;
  const token = document.getElementById('token') as HTMLElement;
  token.textContent = text;

  linkDefinitions(token, DEFINITIONS);
  // Hovering again must not nest the links
  linkDefinitions(token, DEFINITIONS);

  expect(token.textContent).toBe(text);

  return Array.from(token.children, (link) => {
    expect(getDefinitionPath(link)).toBe('en.json');
    return link.textContent ?? '';
  });
};

describe('linkDefinitions', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('links a key, alone or before a path', () => {
    expect(getLinkedTexts('"booking"')).toEqual(['booking']);
    expect(getLinkedTexts("'booking.title'")).toEqual(['booking.title']);
    expect(getLinkedTexts('"booking:title"')).toEqual(['booking:title']);
  });

  it('links only the keys of a line rendered as one token', () => {
    expect(
      getLinkedTexts('  a("x", "booking.title"); b("booking.policy");')
    ).toEqual(['booking.title', 'booking.policy']);
  });

  it('ignores the other texts', () => {
    expect(getLinkedTexts('"#booking"')).toEqual([]);
    expect(getLinkedTexts('"booking-card"')).toEqual([]);
    expect(getLinkedTexts('booking')).toEqual([]);
  });

  it('leaves the code React renders untouched', () => {
    expect(getLinkedTexts('"booking"', '')).toEqual([]);
  });
});
