import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
} from 'bun:test';
import type { RouteDefinition } from '@intlayer/backend-contract/defineRoute';
import { dictionaryContract } from '@intlayer/backend-contract/dictionary';
import {
  type ContractHandlers,
  registerContractRoutes,
} from '@utils/contract/registerContractRoutes';
import Fastify, { type FastifyInstance } from 'fastify';

type DictionaryRoutes = (typeof dictionaryContract)['routes'];

const dictionaryId = '0123456789abcdef01234567';

/** Content as stored (`$` syntax). */
const storedContent = {
  title: { $t: { en: 'Hi', fr: 'Salut' } },
  count: { $plural: { other: 'Items' }, $variable: 'n' },
  $$price: '10',
};

/** The same content in the v9 syntax. */
const v9Content = {
  title: { nodeType: 'translation', translation: { en: 'Hi', fr: 'Salut' } },
  count: { nodeType: 'plural', plural: { other: 'Items' }, variable: 'n' },
  $price: '10',
};

const storedDictionary = { id: dictionaryId, key: 'home', content: null };

let receivedBodies: unknown[] = [];

/** Every handler records its body and answers the stored dictionary. */
const createHandlers = (): ContractHandlers<DictionaryRoutes> =>
  Object.fromEntries(
    Object.entries(dictionaryContract.routes).map(([name, route]) => [
      name,
      async (
        request: { body: unknown },
        reply: { send: (payload: unknown) => void }
      ) => {
        receivedBodies.push(request.body);

        const dictionary = { ...storedDictionary, content: storedContent };
        const isList = (route as RouteDefinition).contentFields?.response?.some(
          (path) => path.includes('*')
        );

        reply.send({
          success: true,
          status: 200,
          data: isList ? [dictionary] : dictionary,
        });
      },
    ])
  ) as unknown as ContractHandlers<DictionaryRoutes>;

describe('content syntax hooks', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = Fastify();
    await app.register(
      async (scope) =>
        registerContractRoutes(scope, dictionaryContract, createHandlers()),
      { prefix: dictionaryContract.prefix }
    );
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    receivedBodies = [];
  });

  it('converts the content a v9 client sends to the $ syntax', async () => {
    const response = await app.inject({
      method: 'PUT',
      url: `/api/dictionary/${dictionaryId}`,
      headers: { 'x-intlayer-version': '9.4.2' },
      payload: { key: 'home', content: v9Content },
    });

    expect(response.statusCode).toBe(200);
    expect(receivedBodies).toEqual([{ key: 'home', content: storedContent }]);
  });

  it('serves a v9 client the v9 syntax', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/dictionary/home',
      headers: { 'x-intlayer-version': '9.0.0' },
    });

    expect(response.json().data).toEqual({
      ...storedDictionary,
      content: v9Content,
    });
    expect(response.headers.vary).toContain('x-intlayer-version');
  });

  it('takes a client without version header as v9', async () => {
    const pushResponse = await app.inject({
      method: 'PATCH',
      url: '/api/dictionary',
      payload: { dictionaries: [{ key: 'home', content: v9Content }] },
    });
    const listResponse = await app.inject({
      method: 'GET',
      url: '/api/dictionary/by-keys?keys=home',
    });

    expect(pushResponse.statusCode).toBe(200);
    expect(receivedBodies[0]).toEqual({
      dictionaries: [{ key: 'home', content: storedContent }],
    });
    expect(listResponse.json().data).toEqual([
      { ...storedDictionary, content: v9Content },
    ]);
  });

  it('leaves the content of a v10 client untouched', async () => {
    const updateResponse = await app.inject({
      method: 'PUT',
      url: `/api/dictionary/${dictionaryId}`,
      headers: { 'x-intlayer-version': '10.0.0-canary.0' },
      payload: { content: storedContent },
    });
    const listResponse = await app.inject({
      method: 'GET',
      url: '/api/dictionary',
      headers: { 'x-intlayer-version': '10.2.0' },
    });

    expect(receivedBodies[0]).toEqual({ content: storedContent });
    expect(updateResponse.json().data.content).toEqual(storedContent);
    expect(listResponse.json().data).toEqual([
      { ...storedDictionary, content: storedContent },
    ]);
  });

  it('keeps a v9 node it cannot convert as sent', async () => {
    const unknownNode = { label: { nodeType: 'unknown-node', value: 'x' } };

    const response = await app.inject({
      method: 'PUT',
      url: `/api/dictionary/${dictionaryId}`,
      headers: { 'x-intlayer-version': '9.4.2' },
      payload: { content: unknownNode },
    });

    expect(response.statusCode).toBe(200);
    expect(receivedBodies).toEqual([{ content: unknownNode }]);
  });

  it('does not touch the routes without content', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/dictionary/keys',
    });

    expect(response.headers.vary ?? '').not.toContain('x-intlayer-version');
  });
});
