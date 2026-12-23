import { describe, expect, it } from 'bun:test';
import { getAIConfigCode, getAIProvider } from './aiProviders';
import { getHeroCommand, getHeroSentences } from './heroSentences';
import {
  getSentTexts,
  INITIAL_MISSING_CELLS,
  TABLE_TEXTS,
} from './missingTranslations';
import {
  getFileLineText,
  getTranslationRun,
  groupFiles,
} from './translationRun';

describe('getTranslationRun', () => {
  it('passes the provider, model and key to the command', () => {
    const { command, output } = getTranslationRun({
      subject: 'content',
      locales: ['fr', 'ja'],
      provider: 'openai',
    });

    expect(command).toBe(
      'npx intlayer fill --output-locales fr ja --provider openai --model gpt-5.6-terra --api-key $OPENAI_API_KEY'
    );
    expect(output).toContain(
      ' - [booking-card] [French (fr)]      Preparing bookingCard.content.ts'
    );
  });

  it('runs on the Intlayer server without a provider', () => {
    const { command, output } = getTranslationRun({
      subject: 'content',
      locales: ['ar'],
      provider: 'intlayer',
    });

    expect(command).toBe('npx intlayer fill --output-locales ar');
    expect(output[0]).toBe(
      'Provider: (default) - Model: (default) - API Key: (not set)'
    );
  });

  it('writes the source text once, and one line per language', () => {
    const { file } = getTranslationRun({
      subject: 'content',
      locales: ['fr', 'es'],
      provider: 'ollama',
    });

    expect(file.filter(({ isWritten }) => isWritten)).toHaveLength(6);
  });

  it('writes one file per language for messages and documents', () => {
    for (const subject of ['messages', 'documents'] as const) {
      const { file } = getTranslationRun({
        subject,
        locales: ['fr', 'ja', 'ar'],
        provider: 'ollama',
      });

      expect(file.filter(({ isPath }) => isPath)).toHaveLength(3);
      expect(new Set(file.map(({ key }) => key)).size).toBe(file.length);
    }
  });
});

describe('groupFiles', () => {
  it('puts the lines under the path of their file', () => {
    const files = groupFiles(
      getTranslationRun({
        subject: 'messages',
        locales: ['fr', 'es'],
        provider: 'ollama',
      }).file
    );

    expect(files.map(({ path }) => path)).toEqual([
      'messages/fr.json',
      'messages/es.json',
    ]);
    expect(() =>
      JSON.parse(files[0].lines.map(getFileLineText).join(''))
    ).not.toThrow();
  });
});

describe('getSentTexts', () => {
  it('only sends the missing texts', () => {
    expect(getSentTexts('fr', INITIAL_MISSING_CELLS, 'complete')).toEqual({
      1: 'Doors open at seven.',
    });
    expect(getSentTexts('fr', [], 'complete')).toEqual({});
  });

  it('sends every text in review mode', () => {
    expect(Object.keys(getSentTexts('ja', [], 'review'))).toHaveLength(
      TABLE_TEXTS.length
    );
  });
});

describe('getAIConfigCode', () => {
  it('leaves the key out for a local model', () => {
    expect(getAIConfigCode(getAIProvider('ollama'))).not.toContain('apiKey');
    expect(getAIConfigCode(getAIProvider('mistral'))).toContain(
      'process.env.MISTRAL_API_KEY'
    );
  });
});

describe('getHeroSentences', () => {
  it('starts with the language of the page', () => {
    expect(getHeroSentences('ar', 'Title', 'العربية')[0].locale).toBe('ar');
    expect(getHeroSentences('pl', 'Title', 'polski')[0]).toEqual({
      locale: 'pl',
      name: 'polski',
      sentence: 'Title',
    });
  });

  it('targets the language of the sentence', () => {
    expect(getHeroCommand('en')).toBe('npx intlayer fill');
    expect(getHeroCommand('ja')).toBe('npx intlayer fill --output-locales ja');
  });
});
