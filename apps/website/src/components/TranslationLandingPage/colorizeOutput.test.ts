import { describe, expect, it } from 'bun:test';
import { colorizeOutput } from './colorizeOutput';
import { JOB_OUTPUTS } from './pullRequestSample';
import { getTranslationRun, RUN_SUBJECTS } from './translationRun';

// oxlint-disable-next-line no-control-regex -- escape codes of the terminal
const ESCAPE_CODES = /\x1b\[[\d;]+m/g;

describe('colorizeOutput', () => {
  it('colours the key, the language and the file like the CLI', () => {
    expect(
      colorizeOutput(' - [booking-card] [French (fr)]      Preparing a.json')
    ).toBe(
      ' - \x1b[38;5;3m[booking-card]\x1b[0m [\x1b[32mFrench (fr)\x1b[0m]      Preparing \x1b[90ma.json\x1b[0m'
    );
  });

  it('never changes the text', () => {
    const lines = [
      ...Object.values(JOB_OUTPUTS).flat(),
      ...RUN_SUBJECTS.flatMap(
        (subject) =>
          getTranslationRun({
            subject,
            locales: ['fr', 'ja'],
            provider: 'openai',
          }).output
      ),
    ];

    for (const line of lines) {
      expect(colorizeOutput(line).replaceAll(ESCAPE_CODES, '')).toBe(line);
    }
  });
});
