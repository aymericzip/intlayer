import { describe, expect, it } from 'bun:test';
import { mongo } from 'mongoose';
import { formatMongoDBConnection } from './logMongoDBConnection';

/** Options as the driver parses them; the constructor does not connect. */
const parseOptions = (uri: string): Readonly<mongo.MongoOptions> =>
  new mongo.MongoClient(uri).options;

describe('formatMongoDBConnection', () => {
  it('describes database, host, port, user and TLS without the password', () => {
    const line = formatMongoDBConnection(
      parseOptions(
        'mongodb://intlayer-dev:secret@10.0.0.1:27017/intlayer-dev?authSource=admin&directConnection=true&tls=true&tlsInsecure=true'
      ),
      { version: '8.0.4', isMongos: false }
    );

    expect(line).toBe(
      'MongoDB connected: database intlayer-dev | host 10.0.0.1:27017 | user intlayer-dev (authSource admin) | TLS on, certificate not verified | server 8.0.4, standalone (no transactions)'
    );
    expect(line).not.toContain('secret');
  });

  it('describes a replica set member and an unauthenticated connection', () => {
    expect(
      formatMongoDBConnection(
        parseOptions('mongodb://127.0.0.1:27017/intlayer?replicaSet=rs0'),
        {
          version: '8.0.4',
          replicaSetName: 'rs0',
          memberHost: 'mongo:27017',
          isMongos: false,
        }
      )
    ).toBe(
      'MongoDB connected: database intlayer | host 127.0.0.1:27017 | user none | TLS off | server 8.0.4, replica set rs0, member mongo:27017'
    );
  });

  it('reports the default database and an unknown server', () => {
    expect(
      formatMongoDBConnection(parseOptions('mongodb://localhost:27017'))
    ).toBe(
      'MongoDB connected: database test | host localhost:27017 | user none | TLS off | server unknown'
    );
  });
});

describe('formatMongoDBConnection with SRV', () => {
  it('omits unresolved hosts and shows the SRV name', () => {
    expect(
      formatMongoDBConnection(
        new mongo.MongoClient(
          'mongodb+srv://user:secret@cluster0.example.mongodb.net/intlayer'
        ).options
      )
    ).toBe(
      'MongoDB connected: database intlayer | SRV cluster0.example.mongodb.net | user user (authSource intlayer) | TLS on | server unknown'
    );
  });
});
