import { describe, expect, it } from 'bun:test';
import fastifyCompress from '@fastify/compress';
import { DatabaseError } from '@intlayer/db/core';
import fastify from 'fastify';
import { handleDatabaseRequest } from './databaseRequest';

/** Answers a request compressed as in production, with the given handler body. */
const request = async (getData: () => string) => {
  const app = fastify();

  await app.register(fastifyCompress);
  app.get('/', async (_request, reply) =>
    handleDatabaseRequest(reply, async () => {
      reply.send({ data: getData() });
    })
  );

  const response = await app.inject({
    url: '/',
    headers: { 'accept-encoding': 'identity' },
  });
  const compressedResponse = await app.inject({
    url: '/',
    headers: { 'accept-encoding': 'br' },
  });

  await app.close();

  return { response, compressedResponse };
};

describe('handleDatabaseRequest', () => {
  it('sends the whole body of a large compressed response', async () => {
    const data = Array.from(
      { length: 5000 },
      (_, index) => `é漢${index}`
    ).join();
    const { response, compressedResponse } = await request(() => data);

    expect(response.json()).toEqual({ data });
    expect(compressedResponse.headers['content-encoding']).toBe('br');
    expect(compressedResponse.rawPayload.length).toBeGreaterThan(1000);
  });

  it('answers the errors with their code', async () => {
    const { response } = await request(() => {
      throw new DatabaseError('INVALID_ARGUMENTS', { field: 'where' }, 'Bad');
    });

    expect(response.statusCode).toBe(400);
    expect(response.json().error.code).toBe('INVALID_ARGUMENTS');
  });
});
