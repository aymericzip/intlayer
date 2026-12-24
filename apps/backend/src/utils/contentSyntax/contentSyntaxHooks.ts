import {
  INTLAYER_VERSION_HEADER,
  type RouteContentFields,
} from '@intlayer/backend-contract/defineRoute';
import { logger } from '@logger';
import type {
  FastifyReply,
  FastifyRequest,
  preSerializationAsyncHookHandler,
  preValidationAsyncHookHandler,
} from 'fastify';
import { getClientContentSyntax } from './clientContentSyntax';
import { toV9ContentFields, toV10ContentFields } from './convertContentFields';

/** Hooks converting the contents of a route for v9 clients. */
export type ContentSyntaxHooks = {
  preValidation?: preValidationAsyncHookHandler;
  preSerialization?: preSerializationAsyncHookHandler<unknown>;
};

/** Adds the version header to `Vary`: caches keep one response per syntax. */
const varyOnIntlayerVersion = (reply: FastifyReply): void => {
  const currentVary = reply.getHeader('vary');
  const varyValues = (
    Array.isArray(currentVary) ? currentVary : [String(currentVary ?? '')]
  )
    .flatMap((value) => value.split(','))
    .map((value) => value.trim())
    .filter(Boolean);

  if (
    varyValues.some(
      (value) =>
        value === '*' || value.toLowerCase() === INTLAYER_VERSION_HEADER
    )
  ) {
    return;
  }

  reply.header('vary', [...varyValues, INTLAYER_VERSION_HEADER].join(', '));
};

/**
 * Builds the hooks of a contract route carrying dictionary content. A v9
 * client (`x-intlayer-version` 9.x, or none) sends and reads the `nodeType`
 * syntax: its body is converted to the `$` syntax before validation, and the
 * response back to its syntax. Other clients go through untouched.
 *
 * @deprecated <=v9 compatibility (v7, v8, v9). Removed once the backend stops
 * serving these clients.
 */
export const getContentSyntaxHooks = (
  contentFields: RouteContentFields | undefined
): ContentSyntaxHooks => {
  const bodyPaths = contentFields?.body ?? [];
  const responsePaths = contentFields?.response ?? [];
  const hooks: ContentSyntaxHooks = {};

  if (bodyPaths.length > 0) {
    hooks.preValidation = async (request: FastifyRequest) => {
      if (getClientContentSyntax(request.headers) !== 'v9') return;

      request.body = toV10ContentFields(request.body, bodyPaths, (error) => {
        logger.warn(
          `${request.method} ${request.url}: v9 content kept as sent (${error.message})`
        );
      });
    };
  }

  if (responsePaths.length > 0) {
    hooks.preSerialization = async (
      request: FastifyRequest,
      reply: FastifyReply,
      payload: unknown
    ) => {
      varyOnIntlayerVersion(reply);

      if (getClientContentSyntax(request.headers) !== 'v9') return payload;

      return toV9ContentFields(payload, responsePaths);
    };
  }

  return hooks;
};
