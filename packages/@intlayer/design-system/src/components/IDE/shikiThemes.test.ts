import { describe, expect, it } from 'bun:test';
import { codeToHtml } from './shikiBundle';
import { SHIKI_COLOR_REPLACEMENTS, SHIKI_THEMES } from './shikiThemes';

/** WCAG relative luminance of a `#rrggbb` colour. */
const getLuminance = (color: string): number => {
  const [red, green, blue] = [1, 3, 5].map((start) => {
    const channel = Number.parseInt(color.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * red! + 0.7152 * green! + 0.0722 * blue!;
};

const getContrast = (first: string, second: string): number => {
  const [darker, lighter] = [getLuminance(first), getLuminance(second)].sort(
    (a, b) => a - b
  );

  return (lighter! + 0.05) / (darker! + 0.05);
};

describe('SHIKI_COLOR_REPLACEMENTS', () => {
  it.each([
    ['github-light', '#f8f8f8'],
    ['github-dark', '#171717'],
  ] as const)('is readable on the cards of %s', (theme, background) => {
    for (const color of Object.values(SHIKI_COLOR_REPLACEMENTS[theme])) {
      expect(getContrast(color, background)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('applies to both themes of a highlighted text', async () => {
    const html = await codeToHtml('// note', {
      lang: 'typescript',
      themes: SHIKI_THEMES,
      colorReplacements: SHIKI_COLOR_REPLACEMENTS,
      defaultColor: false,
    });

    expect(html.toLowerCase()).toContain('--shiki-dark:#8b949e');
  });
});
