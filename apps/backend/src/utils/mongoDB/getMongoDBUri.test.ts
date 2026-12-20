import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import {
  getMongoDBUri,
  getMongoDBUriSource,
  redactMongoDBUri,
  withDatabaseName,
} from './getMongoDBUri';

const ENVIRONMENT_KEYS = [
  'MONGODB_URI',
  'DB_ID',
  'DB_MDP',
  'DB_CLUSTER',
  'DB_NAME',
  'DB_OPTIONS',
] as const;

let savedEnvironment: Partial<
  Record<(typeof ENVIRONMENT_KEYS)[number], string>
>;

beforeEach(() => {
  savedEnvironment = Object.fromEntries(
    ENVIRONMENT_KEYS.map((key) => [key, process.env[key]])
  );
  for (const key of ENVIRONMENT_KEYS) delete process.env[key];
});

afterEach(() => {
  for (const key of ENVIRONMENT_KEYS) {
    const value = savedEnvironment[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

describe('getMongoDBUri', () => {
  it('assembles an SRV URI for a cluster name without port', () => {
    process.env.DB_ID = 'user';
    process.env.DB_MDP = 'secret';
    process.env.DB_CLUSTER = 'cluster0.abcde.mongodb.net';

    expect(getMongoDBUri()).toBe(
      'mongodb+srv://user:secret@cluster0.abcde.mongodb.net/?retryWrites=true&w=majority'
    );
  });

  it('assembles a standard URI for a host with port, with DB_OPTIONS', () => {
    process.env.DB_ID = 'user';
    process.env.DB_MDP = 'secret';
    process.env.DB_CLUSTER = '10.0.0.1:27017';
    process.env.DB_OPTIONS = 'directConnection=true&tls=true';

    expect(getMongoDBUri()).toBe(
      'mongodb://user:secret@10.0.0.1:27017/?directConnection=true&tls=true'
    );
  });

  it('uses the standard scheme for several hosts with ports', () => {
    process.env.DB_ID = 'user';
    process.env.DB_MDP = 'secret';
    process.env.DB_CLUSTER = 'first:27017,second:27017';

    expect(getMongoDBUri()).toMatch(
      /^mongodb:\/\/user:secret@first:27017,second:27017\//
    );
  });

  it('percent-encodes the credentials', () => {
    process.env.DB_ID = 'user';
    process.env.DB_MDP = 'p@ss/w:rd';
    process.env.DB_CLUSTER = '10.0.0.1:27017';

    expect(getMongoDBUri()).toStartWith(
      'mongodb://user:p%40ss%2Fw%3Ard@10.0.0.1:27017/'
    );
  });

  it('places DB_NAME in the path and keeps authentication on admin', () => {
    process.env.DB_ID = 'user';
    process.env.DB_MDP = 'secret';
    process.env.DB_CLUSTER = '10.0.0.1:27017';
    process.env.DB_OPTIONS = 'directConnection=true';
    process.env.DB_NAME = 'intlayer-dev';

    expect(getMongoDBUri()).toBe(
      'mongodb://user:secret@10.0.0.1:27017/intlayer-dev?directConnection=true&authSource=admin'
    );
  });

  it('prefers MONGODB_URI over the credentials', () => {
    process.env.DB_ID = 'user';
    process.env.DB_MDP = 'secret';
    process.env.DB_CLUSTER = 'cluster0.abcde.mongodb.net';
    process.env.MONGODB_URI = 'mongodb://mongo:27017/intlayer?replicaSet=rs0';

    expect(getMongoDBUri()).toBe(
      'mongodb://mongo:27017/intlayer?replicaSet=rs0'
    );
  });

  it('ignores blank values', () => {
    process.env.MONGODB_URI = '   ';
    process.env.DB_NAME = ' ';
    process.env.DB_ID = 'user';
    process.env.DB_MDP = 'secret';
    process.env.DB_CLUSTER = 'cluster0.abcde.mongodb.net';

    expect(getMongoDBUri()).toMatch(/^mongodb\+srv:\/\/user:secret@[^/]+\/\?/);
  });

  it('names the missing credentials', () => {
    process.env.DB_ID = 'user';

    expect(() => getMongoDBUri()).toThrow('set DB_MDP, DB_CLUSTER');
  });
});

describe('withDatabaseName', () => {
  it('adds the database to a URI without path or options', () => {
    expect(withDatabaseName('mongodb://localhost:27017', 'intlayer-dev')).toBe(
      'mongodb://localhost:27017/intlayer-dev'
    );
  });

  it('keeps an explicit authSource', () => {
    expect(
      withDatabaseName(
        'mongodb://user:secret@host:27017/?authSource=users',
        'intlayer-dev'
      )
    ).toBe('mongodb://user:secret@host:27017/intlayer-dev?authSource=users');
  });

  it('replaces a database already in the path without adding authSource', () => {
    expect(
      withDatabaseName(
        'mongodb://user:secret@host:27017/intlayer?replicaSet=rs0',
        'intlayer-staging'
      )
    ).toBe('mongodb://user:secret@host:27017/intlayer-staging?replicaSet=rs0');
  });

  it('rejects a string that is not a MongoDB URI', () => {
    expect(() => withDatabaseName('postgres://host/db', 'intlayer')).toThrow(
      'not a valid'
    );
  });
});

describe('getMongoDBUriSource', () => {
  it('names the DB_* credentials and DB_NAME', () => {
    process.env.DB_NAME = 'intlayer-dev';

    expect(getMongoDBUriSource()).toBe('DB_ID/DB_MDP/DB_CLUSTER + DB_NAME');
  });

  it('names MONGODB_URI when it is set', () => {
    process.env.MONGODB_URI = 'mongodb://localhost:27017/intlayer';

    expect(getMongoDBUriSource()).toBe('MONGODB_URI');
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
