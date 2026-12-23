import { describe, expect, it } from 'bun:test';
import { fromRichSource, toRichSource } from './richSource';

const PAGE = `# Coffee

Three **minutes**.

<BrewTimer minutes="3" />

| Cup | Water |
| --- | --- |
| 1 | 250 ml |

\`\`\`ts
const cups = 2;

const water = cups * 250;
\`\`\`

<Tip>Warm the cup.</Tip>`;

describe('toRichSource', () => {
  it('turns components and tables into code', () => {
    const richSource = toRichSource(PAGE);

    expect(richSource).toContain('```mdx\n<BrewTimer minutes="3" />\n```');
    expect(richSource).toContain('```mdx\n| Cup | Water |');
    expect(richSource).toContain('```ts\nconst cups = 2;');
  });

  it('gives the page back', () => {
    expect(fromRichSource(toRichSource(PAGE))).toBe(PAGE);
    expect(fromRichSource(toRichSource(''))).toBe('');
  });
});
