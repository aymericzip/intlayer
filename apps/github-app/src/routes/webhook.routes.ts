import type { FastifyInstance } from 'fastify';
import type { GitHubAppConfig } from '../config';
import {
  createGitHubClient,
  getInstallationAccess,
  type RepositoryReference,
} from '../github/installationAccess';
import { isValidWebhookSignature } from '../secrets';
import { openSetupPullRequest } from '../setupPullRequest/openSetupPullRequest';
import { getRepositoriesToSetUp, type WebhookPayload } from './webhookEvents';

/** GitHub sends payloads up to 25 MB. */
const WEBHOOK_BODY_LIMIT = 25 * 1024 * 1024;

/** Receives the events of GitHub on `POST /webhooks/github`. */
export const registerWebhookRoutes =
  (config: GitHubAppConfig) =>
  async (app: FastifyInstance): Promise<void> => {
    const setUpRepository = async (
      reference: RepositoryReference
    ): Promise<void> => {
      const repositoryName = `${reference.owner}/${reference.repository}`;

      try {
        const access = await getInstallationAccess(config, reference);

        if (!access) return;

        const result = await openSetupPullRequest(
          createGitHubClient(access.token),
          reference
        );

        app.log.info(`Setup of ${repositoryName}: ${result.status}`);
      } catch (error) {
        app.log.error(
          `Setup of ${repositoryName} failed: ${(error as Error).message}`
        );
      }
    };

    /** One at a time: GitHub limits the creation of content. */
    const setUpRepositories = async (
      references: RepositoryReference[]
    ): Promise<void> => {
      for (const reference of references) {
        await setUpRepository(reference);
      }
    };

    // Only in this plugin: the signature covers the raw body
    app.removeContentTypeParser('application/json');
    app.addContentTypeParser(
      'application/json',
      { parseAs: 'buffer', bodyLimit: WEBHOOK_BODY_LIMIT },
      (_request, body, done) => done(null, body)
    );

    app.post<{
      Body: Buffer;
      Headers: { 'x-github-event'?: string; 'x-hub-signature-256'?: string };
    }>('/webhooks/github', async (request, reply) => {
      const { body, headers } = request;

      if (
        !Buffer.isBuffer(body) ||
        !isValidWebhookSignature(
          body,
          headers['x-hub-signature-256'],
          config.webhookSecret
        )
      ) {
        return reply.code(401).send({ error: 'Invalid signature' });
      }

      const references = getRepositoriesToSetUp(
        headers['x-github-event'],
        JSON.parse(body.toString('utf-8')) as WebhookPayload
      );

      // Not awaited: GitHub drops a delivery unanswered after 10 seconds
      void setUpRepositories(references);

      return reply.code(202).send({ accepted: references.length });
    });
  };
