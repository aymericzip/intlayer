import type { FastifyInstance } from 'fastify';
import type { GitHubAppConfig } from '../config';
import {
  getInstallationAccess,
  type RepositoryReference,
} from '../github/installationAccess';
import { isSameSecret } from '../secrets';

/** Characters GitHub allows in the names of owners and repositories. */
const NAME_SCHEMA = { type: 'string', pattern: '^[\\w.-]+$' } as const;

/**
 * Gives the Intlayer backend the token of a repository, on
 * `POST /installation-tokens`. The backend must have checked that the project
 * asking for it may access the repository.
 */
export const registerInstallationTokenRoutes =
  (config: GitHubAppConfig) =>
  async (app: FastifyInstance): Promise<void> => {
    app.addHook('onRequest', async (request, reply) => {
      const { authorization = '' } = request.headers;

      if (!isSameSecret(authorization, `Bearer ${config.serviceSecret}`)) {
        return reply.code(401).send({ error: 'Unauthorized' });
      }
    });

    app.post<{ Body: RepositoryReference }>(
      '/installation-tokens',
      {
        schema: {
          body: {
            type: 'object',
            required: ['owner', 'repository'],
            properties: { owner: NAME_SCHEMA, repository: NAME_SCHEMA },
          },
        },
      },
      async ({ body }, reply) => {
        const access = await getInstallationAccess(config, body);

        if (!access) {
          return reply.code(404).send({ error: 'App not installed' });
        }

        return access;
      }
    );
  };
