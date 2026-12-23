import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { getShowcaseMongoDBUri } from './database';

let savedUri: string | undefined;

beforeEach(() => {
  savedUri = process.env.SHOWCASE_MONGODB_URI;
  delete process.env.SHOWCASE_MONGODB_URI;
});

afterEach(() => {
  if (savedUri === undefined) delete process.env.SHOWCASE_MONGODB_URI;
  else process.env.SHOWCASE_MONGODB_URI = savedUri;
});

describe('getShowcaseMongoDBUri', () => {
  it('returns the URI, trimmed', () => {
    process.env.SHOWCASE_MONGODB_URI =
      ' mongodb://user:secret@db.example.com:27017/intlayer-showcase?tls=true ';

    expect(getShowcaseMongoDBUri()).toBe(
      'mongodb://user:secret@db.example.com:27017/intlayer-showcase?tls=true'
    );
  });

  it('throws when unset or blank', () => {
    expect(() => getShowcaseMongoDBUri()).toThrow('set SHOWCASE_MONGODB_URI');

    process.env.SHOWCASE_MONGODB_URI = ' ';

    expect(() => getShowcaseMongoDBUri()).toThrow('set SHOWCASE_MONGODB_URI');
  });

  it('refuses a URI without a database, without echoing it', () => {
    process.env.SHOWCASE_MONGODB_URI =
      'mongodb://user:secret@db.example.com:27017/?tls=true';

    expect(() => getShowcaseMongoDBUri()).toThrow('name its database');
    expect(() => getShowcaseMongoDBUri()).not.toThrow('secret');
  });
});
