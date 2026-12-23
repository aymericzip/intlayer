import { describe, expect, it } from 'bun:test';
import { keepStoredAPIKey } from './keepStoredAPIKey';

const stored = { ai: { apiKey: 'sk-stored-key-1234' } };

describe('keepStoredAPIKey', () => {
  it.each([undefined, '', 'sk-store******1234'])(
    'keeps the stored key when the client sends %p',
    (apiKey) => {
      expect(
        keepStoredAPIKey({ ai: { model: 'gpt-5', apiKey } }, stored)
      ).toEqual({ ai: { model: 'gpt-5', apiKey: 'sk-stored-key-1234' } });
    }
  );

  it('takes a new key', () => {
    expect(keepStoredAPIKey({ ai: { apiKey: 'sk-new' } }, stored)).toEqual({
      ai: { apiKey: 'sk-new' },
    });
  });

  it('removes the AI configuration when the client sends none', () => {
    expect(keepStoredAPIKey({}, stored)).toEqual({});
  });

  it('never stores a masked key', () => {
    expect(keepStoredAPIKey({ ai: { apiKey: 'sk-*****' } })).toEqual({
      ai: {},
    });
  });
});
