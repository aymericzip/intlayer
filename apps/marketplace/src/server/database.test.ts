import { afterEach, describe, expect, it } from 'bun:test';
import { getMarketplaceMongoDBUri } from './database';

const originalUri = process.env.MARKETPLACE_MONGODB_URI;

afterEach(() => {
  process.env.MARKETPLACE_MONGODB_URI = originalUri;
});

describe('getMarketplaceMongoDBUri', () => {
  it('refuses a missing URI', () => {
    delete process.env.MARKETPLACE_MONGODB_URI;

    expect(() => getMarketplaceMongoDBUri()).toThrow('MARKETPLACE_MONGODB_URI');
  });

  it('refuses a URI without a database, without echoing the password', () => {
    process.env.MARKETPLACE_MONGODB_URI =
      'mongodb://user:secret-password@db.example.com:27017/?tls=true';

    expect(() => getMarketplaceMongoDBUri()).toThrow('must name its database');
    expect(() => getMarketplaceMongoDBUri()).not.toThrow('secret-password');
  });

  it('accepts a URI naming its database', () => {
    process.env.MARKETPLACE_MONGODB_URI =
      'mongodb://user:password@db.example.com:27017/intlayer-marketplace?tls=true';

    expect(getMarketplaceMongoDBUri()).toBe(
      process.env.MARKETPLACE_MONGODB_URI
    );
  });
});
