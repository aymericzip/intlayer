import { describe, expect, it } from 'bun:test';
import { getOutputLocale, getRunTimeline } from './runTimeline';
import { getTranslationRun, RUN_SUBJECTS } from './translationRun';

describe('getOutputLocale', () => {
  it('reads the language or the path of a line', () => {
    expect(getOutputLocale(' - [card] [French (fr)]  Preparing a.ts')).toBe(
      'fr'
    );
    expect(getOutputLocale('✔ File docs/ja/booking.md completed')).toBe('ja');
    expect(getOutputLocale('[docs/en/booking.md]  Split')).toBeUndefined();
  });
});

describe('getRunTimeline', () => {
  it('writes the texts of a language after its line', () => {
    const run = getTranslationRun({
      subject: 'content',
      locales: ['fr', 'ja'],
      provider: 'openai',
    });
    const firstWritten = getRunTimeline(run).find(
      ({ writtenKeys }) => writtenKeys.length > 0
    );

    expect(firstWritten?.activeLocale).toBe('fr');
    expect(run.output[(firstWritten?.shownCount ?? 0) - 1]).toContain(
      'French (fr)'
    );
    expect(firstWritten?.writtenKeys).toEqual(['dinnerForTwo-fr']);
  });

  it('ends with every line printed and written', () => {
    for (const subject of RUN_SUBJECTS) {
      const run = getTranslationRun({
        subject,
        locales: ['fr', 'ja', 'ar', 'es'],
        provider: 'intlayer',
      });
      const lastFrame = getRunTimeline(run).at(-1);

      expect(lastFrame?.shownCount).toBe(run.output.length);
      expect(lastFrame?.writtenKeys.length).toBe(
        run.file.filter(({ isWritten }) => isWritten).length
      );
    }
  });
});
