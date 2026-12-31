/// Controllers
import {
  createCliSessionTokenHandler,
  getCliSessionMeHandler,
  revokeCliSessionHandler,
} from '@controllers/cliSessionToken.controller';
import { resetDemoResources } from '@controllers/demo.controller';
import {
  extendOAuth2Token,
  getOAuth2AccessToken,
} from '@controllers/oAuth2.controller';
import fastifyCompress from '@fastify/compress';
import fastifyCookie from '@fastify/cookie';
import fastifyCors from '@fastify/cors';
import fastifyFormbody from '@fastify/formbody';
import fastifyHelmet from '@fastify/helmet';
import fastifyRateLimit from '@fastify/rate-limit';
import { cliSessionTokenContract } from '@intlayer/backend-contract/cliSessionToken';
import { oAuth2Contract } from '@intlayer/backend-contract/oAuth2';
import { csrfMiddleware } from '@middlewares/csrf.middleware';
// Middlewares
import {
  attachOAuthInstance,
  oAuth2Middleware,
} from '@middlewares/oAuth2.middleware';
import { authMiddleware } from '@middlewares/sessionAuth.middleware';
// Routes
import { aiRoute, aiRouter } from '@routes/ai.routes';
import { analyticsRoute, analyticsRouter } from '@routes/analytics.routes';
import { assetRoute, assetRouter } from '@routes/asset.routes';
import { auditRoute, auditRouter } from '@routes/audit.routes';
import { bitbucketRoute, bitbucketRouter } from '@routes/bitbucket.routes';
import {
  blogCommentRoute,
  blogCommentRouter,
} from '@routes/blogComment.routes';
import { codebergRoute, codebergRouter } from '@routes/codeberg.routes';
import {
  databaseRoute,
  databaseRouter,
  organizationStorageRoute,
  organizationStorageRouter,
  publicDatabaseRoute,
  publicDatabaseRouter,
} from '@routes/database.routes';
import {
  deletedItemRoute,
  deletedItemRouter,
} from '@routes/deletedItem.routes';
import { demoRoute, demoRouter } from '@routes/demo.routes';
import { dictionaryRoute, dictionaryRouter } from '@routes/dictionary.routes';
import {
  environmentRoute,
  environmentRouter,
} from '@routes/environment.routes';
import {
  eventListenerRoute,
  eventListenerRouter,
} from '@routes/eventListener.routes';
import { experimentRoute, experimentRouter } from '@routes/experiment.routes';
import { flagRoute, flagRouter } from '@routes/flag.routes';
import { giteeRoute, giteeRouter } from '@routes/gitee.routes';
import { githubRoute, githubRouter } from '@routes/github.routes';
import { gitlabRoute, gitlabRouter } from '@routes/gitlab.routes';
import { glossaryRoute, glossaryRouter } from '@routes/glossary.routes';
import { instanceRoute, instanceRouter } from '@routes/instance.routes';
import { newsletterRoute, newsletterRouter } from '@routes/newsletter.routes';
import {
  organizationRoute,
  organizationRouter,
} from '@routes/organization.routes';
import { projectRoute, projectRouter } from '@routes/project.routes';
import { publicRoute, publicRouter } from '@routes/public.routes';
import { s3Route, s3Router } from '@routes/s3.routes';
import { searchRoute, searchRouter } from '@routes/search.routes';
import {
  siteFeaturesRoute,
  siteFeaturesRouter,
} from '@routes/siteFeatures.routes';
import { stripeRoute, stripeRouter } from '@routes/stripe.routes';
import { tagRoute, tagRouter } from '@routes/tags.routes';
import { translateRoute, translationRouter } from '@routes/translate.routes';
import { userRoute, userRouter } from '@routes/user.routes';
import { registerWellKnownRoutes } from '@routes/wellKnown.routes';
import { processAuditJobs } from '@services/audit/recursiveAudit.service';
import { startDatabaseWorker } from '@services/database/databaseWorker';
import { migrateDictionaryContentSyntax } from '@services/dictionaryContentSyntaxMigration.service';
import { startSourceSyncWorker } from '@services/sourceSync/sourceSyncQueue';
import { startTranslationWorker } from '@services/translationWorker.service';
// Utils
import { initializeAuth } from '@utils/auth/getAuth';
import { registerContractRoutes } from '@utils/contract/registerContractRoutes';
import { registerOpenAPI } from '@utils/contract/registerOpenAPI';
import { corsOptions } from '@utils/cors';
import { setTrustedClientIpHeader } from '@utils/ipAccess';
import { startIpGeolocation } from '@utils/ipGeolocation';
import { isSelfHosted } from '@utils/isSelfHosted';
import { connectDB } from '@utils/mongoDB/connectDB';
import { ipLimiter, sessionReadLimiter } from '@utils/rateLimiter';
import { connectRedis } from '@utils/redis/connectRedis';
import { rewriteS3UrlsOnSend } from '@utils/s3/s3Url';
// Webhooks
import { stripeWebhook } from '@webhooks/stripe.webhook';
// Libraries
import dotenv from 'dotenv';
import Fastify, {
  type FastifyInstance,
  type FastifyReply,
  type FastifyRequest,
  LogController,
} from 'fastify';
import { intlayer, t } from 'fastify-intlayer';
import { z } from 'zod/mini';
import englishLocale from 'zod/v4/locales/en.js';
/// Logger
import { logger } from './logger/index';

// `zod/mini` ships no default locale: restore English issue messages for the whole process.
z.config(englishLocale());

const startServer = async () => {
  const app: FastifyInstance = Fastify({
    logController: new LogController({
      disableRequestLogging: true,
    }),
    trustProxy: true,
    routerOptions: {
      ignoreTrailingSlash: true,
    },
  });

  // Environment variables
  const env = process.env.NODE_ENV || 'development';

  logger.info(`run as ${env}`);

  dotenv.config({
    path: [`.env.${env}.local`, `.env.${env}`, '.env.local', '.env'],
    quiet: true,
  });

  // Security Headers
  await app.register(fastifyHelmet, {
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    global: true,
  });

  // CORS
  await app.register(fastifyCors, corsOptions);

  // Bucket URLs stay stored as they are and are renamed to the backend's
  // `/s3` route on the way out (before compression)
  app.addHook('onSend', rewriteS3UrlsOnSend);

  // Compression
  await app.register(fastifyCompress);

  // Cookie Parser
  await app.register(fastifyCookie);

  // CSRF: reject cookie-authenticated writes from untrusted origins.
  // Registered before every route (including the Stripe webhook plugin and all
  // routers below) so a forged request never reaches a handler. Bearer-token
  // clients — CLI, intlayer-editor, OAuth2 access keys — are unaffected.
  app.addHook('onRequest', csrfMiddleware);

  // Parse application/x-www-form-urlencoded
  await app.register(fastifyFormbody);

  // Parse text/plain as JSON when possible (falling back to the raw string).
  // Analytics payloads of a page being closed are sent as
  // text/plain because a JSON content type would require a CORS preflight
  // that browsers handle inconsistently during page unload.
  app.addContentTypeParser(
    'text/plain',
    { parseAs: 'string' },
    (_request, body, done) => {
      try {
        done(null, JSON.parse(body as string));
      } catch {
        done(null, body);
      }
    }
  );

  // Load internationalization request handler
  await app.register(intlayer);

  // Rate limiter
  await app.register(fastifyRateLimit, ipLimiter);

  // OpenAPI document + Swagger UI (collects every route registered below)
  await registerOpenAPI(app);

  // Live map: IP → city database, loaded in the background.
  startIpGeolocation();

  // Connect to MongoDB
  const dbClient = await connectDB();

  // Self-hosted: convert the dictionaries a v9 backend stored to the `$`
  // content syntax before serving them (the hosted database starts empty).
  if (isSelfHosted()) {
    await migrateDictionaryContentSyntax().catch((error) => {
      logger.error('[content syntax] dictionary migration failed:', error);
    });
  }

  // Connect to Redis (optional: live translations are disabled without it)
  const redisClient = await connectRedis();

  // Intlayer Database background work: BullMQ with Redis, in process without
  startDatabaseWorker();

  // Start Translation and source sync workers
  if (redisClient) {
    startTranslationWorker();
    startSourceSyncWorker();
  }

  // Resume any pending recursive audits
  processAuditJobs().catch((err) => logger.error(err));

  // Stripe webhook (needs raw body)
  // Register as an async plugin to prevent Fastify load errors.
  // Skipped in self-hosted mode where all billing is disabled.
  if (!isSelfHosted())
    await app.register(async (stripeScope) => {
      stripeScope.addContentTypeParser(
        'application/json',
        { parseAs: 'buffer' },
        (request, body, done) => {
          // Attach the raw buffer to the Fastify request for Stripe
          (request as any).rawBody = body;

          // Parse the body to JSON so request.body behaves normally
          try {
            done(null, JSON.parse(body.toString()));
          } catch (err) {
            done(err as Error, undefined);
          }
        }
      );

      stripeScope.post('/webhook/stripe', async (request, reply) => {
        await stripeWebhook(request, reply);
      });
    });

  // Liveness check
  app.get('/', async (_request, reply) => {
    return reply.send(
      t({
        en: 'Ok - locale: en',
        ru: 'Ok - locale: ru',
        ja: 'Ok - locale: ja',
        fr: 'Ok - locale: fr',
        ko: 'Ok - locale: ko',
        zh: 'Ok - locale: zh',
        es: 'Ok - locale: es',
        de: 'Ok - locale: de',
        ar: 'Ok - locale: ar',
        it: 'Ok - locale: it',
        'en-GB': 'Ok - locale: en-GB',
        pt: 'Ok - locale: pt',
        hi: 'Ok - locale: hi',
        tr: 'Ok - locale: tr',
        pl: 'Ok - locale: pl',
        id: 'Ok - locale: id',
        vi: 'Ok - locale: vi',
        uk: 'Ok - locale: uk',
        'he-IL': 'Ok - locale: he-IL',
      })
    );
  });

  // Health check endpoint, never limited: a refused probe looks like an outage
  app.get(
    '/health',
    { config: { rateLimit: false } },
    async (_request, reply) => {
      return reply.status(200).send({ status: 'ok' });
    }
  );

  // OAuth discovery documents. Registered before the auth hooks below so they
  // stay publicly readable — a client must be able to read them precisely
  // because it does not yet hold a token.
  registerWellKnownRoutes(app);

  // Session Auth
  const auth = initializeAuth(dbClient as any);

  // Better Auth handler - Using Fetch API approach for Fastify compatibility
  const handleAuthRequest = async (
    request: FastifyRequest,
    reply: FastifyReply
  ) => {
    try {
      // This respects the X-Forwarded-Proto header from Coolify
      const protocol = request.protocol;
      const host = request.headers.host;

      // Construct request URL using the detected protocol
      const url = new URL(request.url, `${protocol}://${host}`);

      const headers = new Headers();
      Object.entries(request.headers).forEach(([key, value]) => {
        if (value) headers.append(key, String(value));
      });
      setTrustedClientIpHeader(headers, request);

      // Create Fetch API-compatible request
      const req = new Request(url.toString(), {
        method: request.method,
        headers,
        ...(request.body ? { body: JSON.stringify(request.body) } : {}),
      });

      // Process authentication request
      const response = await auth.handler(req);

      // Forward response to client
      reply.status(response.status);

      // Forward headers, specifically handling multiple Set-Cookie headers
      // which response.headers.forEach would otherwise mangle into a single
      // comma-separated string.
      if (typeof response.headers.getSetCookie === 'function') {
        const setCookies = response.headers.getSetCookie();
        if (setCookies.length > 0) {
          reply.header('set-cookie', setCookies);
        }
      }

      response.headers.forEach((value, key) => {
        if (key.toLowerCase() !== 'set-cookie') {
          reply.header(key, value);
        } else if (typeof response.headers.getSetCookie !== 'function') {
          // Fallback for environments where getSetCookie is unavailable
          reply.header(key, value);
        }
      });

      const responseBody = response.body ? await response.text() : null;
      return reply.send(responseBody);
    } catch (error) {
      logger.error('Authentication Error:', error);
      return reply.status(500).send({
        error: 'Internal authentication error',
        code: 'AUTH_FAILURE',
      });
    }
  };

  app.route({
    method: ['GET', 'POST'],
    url: '/api/auth/*',
    handler: handleAuthRequest,
  });

  // Counted apart: see `sessionReadLimiter`
  app.route({
    method: ['GET', 'POST'],
    url: '/api/auth/get-session',
    config: { rateLimit: sessionReadLimiter },
    handler: handleAuthRequest,
  });

  // Register session decorator so Fastify can pre-shape the request object (V8 optimisation)
  app.decorateRequest('session', null);

  // Register auth middleware as a hook
  app.addHook('onRequest', authMiddleware(auth));

  // oAuth2 Auth
  app.addHook('onRequest', attachOAuthInstance);
  // Registered before the oAuth2 preHandler: the token exchange itself is
  // authenticated by the client credentials, not by a bearer token
  await app.register(
    async (scope) =>
      registerContractRoutes(scope, oAuth2Contract, {
        getOAuth2AccessToken,
        extendOAuth2Token,
      }),
    { prefix: oAuth2Contract.prefix }
  );
  app.addHook('preHandler', oAuth2Middleware);

  // CLI session tokens (two-week tokens for authenticated users)
  await app.register(
    async (scope) =>
      registerContractRoutes(scope, cliSessionTokenContract, {
        createCliSessionToken: createCliSessionTokenHandler,
        revokeCliSession: revokeCliSessionHandler,
        getCliSessionMe: getCliSessionMeHandler,
      }),
    { prefix: cliSessionTokenContract.prefix }
  );

  // // debug
  const isDev = env === 'development';
  if (isDev) {
    app.addHook('onRequest', async (request) => {
      // The URL already holds the params and the query
      logger.info(`${request.method} ${request.url}`, {
        user: request.session?.user?.email,
        organization: request.session?.organization?.name,
        project: request.session?.project?.name,
      });
    });
  }

  // Routes
  await app.register(userRouter, { prefix: userRoute });
  await app.register(organizationRouter, { prefix: organizationRoute });
  await app.register(projectRouter, { prefix: projectRoute });
  await app.register(environmentRouter, { prefix: environmentRoute });
  await app.register(tagRouter, { prefix: tagRoute });
  await app.register(glossaryRouter, { prefix: glossaryRoute });
  await app.register(flagRouter, { prefix: flagRoute });
  await app.register(experimentRouter, { prefix: experimentRoute });
  await app.register(dictionaryRouter, { prefix: dictionaryRoute });
  await app.register(deletedItemRouter, { prefix: deletedItemRoute });
  await app.register(databaseRouter, { prefix: databaseRoute });
  await app.register(organizationStorageRouter, {
    prefix: organizationStorageRoute,
  });
  await app.register(publicDatabaseRouter, { prefix: publicDatabaseRoute });
  await app.register(aiRouter, { prefix: aiRoute });
  await app.register(eventListenerRouter, { prefix: eventListenerRoute });
  await app.register(newsletterRouter, { prefix: newsletterRoute });
  await app.register(analyticsRouter, { prefix: analyticsRoute });
  await app.register(publicRouter, { prefix: publicRoute });
  await app.register(siteFeaturesRouter, { prefix: siteFeaturesRoute });
  await app.register(githubRouter, { prefix: githubRoute });
  await app.register(gitlabRouter, { prefix: gitlabRoute });
  await app.register(bitbucketRouter, { prefix: bitbucketRoute });
  await app.register(codebergRouter, { prefix: codebergRoute });
  await app.register(giteeRouter, { prefix: giteeRoute });
  await app.register(translationRouter, { prefix: translateRoute });
  await app.register(auditRouter, { prefix: auditRoute });
  await app.register(assetRouter, { prefix: assetRoute });
  await app.register(s3Router, { prefix: s3Route });

  if (isSelfHosted()) {
    await app.register(instanceRouter, { prefix: instanceRoute });
  } else {
    await app.register(searchRouter, { prefix: searchRoute });
    await app.register(stripeRouter, { prefix: stripeRoute });
    await app.register(demoRouter, { prefix: demoRoute });

    // Undo whatever visitors changed through the shared demo account.
    resetDemoResources().catch((error) => {
      logger.error('[demo] reset failed:', error);
    });
    await app.register(blogCommentRouter, { prefix: blogCommentRoute });

    // Agent payments (MPP). Imported here so a self-hosted process never
    // loads it; it stays off until Stripe holds a business profile.
    const { registerMachinePaymentRoutes } =
      await import('@routes/machinePayment.routes');
    registerMachinePaymentRoutes(app);
  }

  // Server
  await app.listen({
    port: Number(process.env.PORT) || 3100,
    host: '0.0.0.0',
  });
  logger.info(`Listening on port ${process.env.PORT || 3100}`);
};

startServer();
