import { describe, expect, it } from 'bun:test';
import { FetcherError } from '@intlayer/api';
import { formatPushError } from './formatPushError';

describe('formatPushError', () => {
  const dictionary = { key: 'about', id: 'missing-id', content: {} };
  const missingDictionary = new FetcherError('Dictionary not found', {
    status: 404,
    code: 'DICTIONARY_NOT_FOUND',
  });

  it('identifies the missing ID and the exact declaration to edit', () => {
    const message = formatPushError(
      { ...dictionary, filePath: 'src/about.fr.content.ts' },
      missingDictionary
    );

    expect(message).toContain('"about"');
    expect(message).toContain('DICTIONARY_NOT_FOUND');
    expect(message).toContain('"missing-id"');
    expect(message).toContain(
      'remove the "id" field from src/about.fr.content.ts'
    );
    expect(message).toContain('intlayer dic push');
  });

  it('refers to the content file when its path is unavailable', () => {
    expect(formatPushError(dictionary, missingDictionary)).toContain(
      '.content.*'
    );
  });

  it('preserves unrelated errors even when the dictionary has an ID', () => {
    const error = new FetcherError('Project not found', {
      status: 404,
      code: 'PROJECT_NOT_FOUND',
    });
    expect(formatPushError(dictionary, error)).toBe(
      'Error pushing dictionary about: FetcherError: Project not found'
    );
  });
});
