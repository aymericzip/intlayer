import { describe, expect, it } from 'bun:test';
import { getTestOutput } from '../LandingPage/FeaturesSection/TestSection/checkRun';
import { getCompactOutput } from './compactOutput';
import { getTranslationRun } from './translationRun';

describe('getCompactOutput', () => {
  it('keeps the languages and the result of a run', () => {
    const { output } = getTranslationRun({
      subject: 'content',
      locales: ['fr', 'ja'],
      provider: 'openai',
    });

    expect(getCompactOutput(output)).toEqual([
      ' - [booking-card] [French (fr)] Preparing',
      ' - [booking-card] [Japanese (ja)] Preparing',
      ' - [booking-card]  Translation completed successfully',
      "Translations of 'booking-card' written to src/bookingCard.content.ts",
    ]);
  });

  it('keeps the missing locales of a check, without the repeated totals', () => {
    const lines = getCompactOutput(getTestOutput(false));

    expect(lines).toHaveLength(4);
    expect(lines[0]).toBe('Missing translations:');
    expect(lines[2]).toStartWith('Missing locales: ');
    expect(lines[3]).toStartWith('Total missing locales: ');
  });
});
