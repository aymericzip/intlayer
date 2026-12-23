import { describe, expect, it } from 'bun:test';
import { getTestOutput } from './checkRun';

// oxlint-disable-next-line no-control-regex -- escape codes of the terminal
const ESCAPE_CODES = /\x1b\[[\d;]+m/g;

const getText = (isFilled: boolean): string =>
  getTestOutput(isFilled).join('\n').replaceAll(ESCAPE_CODES, '');

describe('getTestOutput', () => {
  it('lists the missing translations', () => {
    expect(getText(false)).toContain(
      ' - order-summary - Japanese (ja), Arabic (ar) - src/orderSummary.content.ts'
    );
    expect(getText(false)).toContain('Total missing locales: 2');
  });

  it('has nothing left to list once filled', () => {
    expect(getText(true)).not.toContain('order-summary');
    expect(getText(true)).toContain('Missing locales: -');
    expect(getText(true)).toContain('Total missing locales: 0');
  });
});
