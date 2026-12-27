import Fastify, { type FastifyInstance } from 'fastify';
import type { GitHubAppConfig } from './config';
import { registerInstallationTokenRoutes } from './routes/installationToken.routes';
import { registerWebhookRoutes } from './routes/webhook.routes';

/** Creates the HTTP server, without listening. */
export const createServer = async (
  config: GitHubAppConfig,
  { isLoggerEnabled = true }: { isLoggerEnabled?: boolean } = {}
): Promise<FastifyInstance> => {
  const app = Fastify({ logger: isLoggerEnabled });

  app.get('/health', async () => ({ status: 'ok' }));

  await app.register(registerWebhookRoutes(config));
  await app.register(registerInstallationTokenRoutes(config));

  return app;
};
