import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { getMongoDBUri, redactMongoDBUri } from './getMongoDBUri';

let savedUri: string | undefined;

beforeEach(() => {
  savedUri = process.env.MONGODB_URI;
  delete process.env.MONGODB_URI;
});

afterEach(() => {
  if (savedUri === undefined) delete process.env.MONGODB_URI;
  else process.env.MONGODB_URI = savedUri;
});

describe('getMongoDBUri', () => {
  it('returns MONGODB_URI unchanged, trimmed', () => {
    process.env.MONGODB_URI =
      ' mongodb://user:secret@10.0.0.1:27017/intlayer-dev?tls=true ';

    expect(getMongoDBUri()).toBe(
      'mongodb://user:secret@10.0.0.1:27017/intlayer-dev?tls=true'
    );
  });

  it('throws when MONGODB_URI is unset or blank', () => {
    expect(() => getMongoDBUri()).toThrow('set MONGODB_URI');

    process.env.MONGODB_URI = ' ';

    expect(() => getMongoDBUri()).toThrow('set MONGODB_URI');
  });
});

describe('redactMongoDBUri', () => {
  it('masks the password and keeps the user, host and options', () => {
    expect(
      redactMongoDBUri(
        'mongodb://user:p%40ss@10.0.0.1:27017/intlayer-dev?tls=true'
      )
    ).toBe('mongodb://user:***@10.0.0.1:27017/intlayer-dev?tls=true');
  });

  it('masks an unencoded @ in the password', () => {
    expect(
      redactMongoDBUri('mongodb+srv://user:p@ss@cluster0.mongodb.net/')
    ).toBe('mongodb+srv://user:***@cluster0.mongodb.net/');
  });

  it('masks password options', () => {
    expect(
      redactMongoDBUri(
        'mongodb://host:27017/?tls=true&tlsCertificateKeyFilePassword=secret&w=1'
      )
    ).toBe(
      'mongodb://host:27017/?tls=true&tlsCertificateKeyFilePassword=***&w=1'
    );
  });

  it('leaves a URI without credentials unchanged', () => {
    expect(redactMongoDBUri('mongodb://localhost:27017/intlayer')).toBe(
      'mongodb://localhost:27017/intlayer'
    );
  });
});
