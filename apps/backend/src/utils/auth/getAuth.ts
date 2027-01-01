import { passkey } from '@better-auth/passkey';
import { sso } from '@better-auth/sso';
import { sendVerificationUpdate } from '@controllers/user.controller';
import { logger } from '@logger';
import { ensureDefaultWorkspace } from '@services/defaultWorkspace.service';
import { sendEmail } from '@services/email.service';
import { resolveSessionEnvironment } from '@services/environment.service';
import { getOrganizationById } from '@services/organization.service';
import { getProjectById } from '@services/project.service';
import { bootstrapFirstSelfHostedUser } from '@services/selfHostedSetup.service';
import {
  clearZombieSessionContext,
  restoreSessionContext,
} from '@services/session.service';
import { getUserByEmail, getUserById } from '@services/user.service';
import { hasAccessLimits } from '@utils/environmentAccess';
import { TRUSTED_CLIENT_IP_HEADER } from '@utils/ipAccess';
import { mapOrganizationToAPI } from '@utils/mapper/organization';
import { mapProjectToAPI } from '@utils/mapper/project';
import { mapSessionToAPI } from '@utils/mapper/session';
import { mapUserToAPI } from '@utils/mapper/user';
import { getMemberAccessConstraints } from '@utils/memberAccess';
import {
  computeEffectivePermission,
  getSessionRoles,
  intersectPermissions,
  restrictAccessKeyPermissions,
} from '@utils/permissions';
import { getConfiguredOrigins } from '@utils/trustedOrigins';
import { betterAuth } from 'better-auth';
import { mongodbAdapter } from 'better-auth/adapters/mongodb';
import { createAuthMiddleware } from 'better-auth/api';
import {
  customSession,
  lastLoginMethod,
  multiSession,
  twoFactor,
} from 'better-auth/plugins';
import { genericOAuth } from 'better-auth/plugins/generic-oauth';
import { jwt } from 'better-auth/plugins/jwt';
import { magicLink } from 'better-auth/plugins/magic-link';
import type { MongoClient } from 'mongodb';
import { Types } from 'mongoose';
import type { Organization, OrganizationAPI } from '@/types/organization.types';
import type { Project, ProjectAPI } from '@/types/project.types';
import type {
  Session,
  SessionContext,
  SessionDataApi,
} from '@/types/session.types';
import type { UserAPI } from '@/types/user.types';
import { getAnalyticsTokenOptions } from './analyticsToken';
import { grantDemoProjectAdmin } from './demoProjectAccess';
import { isDemoSessionUsable } from './demoSession';
import { getForgeOAuthProviders } from './forgeOAuthProviders';
import { isDemoUserEmail } from './isDemoUser';
import { assertMailerConfiguredForAuthPath } from './mailerGuard';
import { normalizeSessionId } from './normalizeSessionId';
import { assertOAuthProviderConfiguredForAuthPath } from './oAuthProviderGuard';
import { assertSSOAllowedForAuthPath } from './ssoGuard';

export type Auth = ReturnType<typeof betterAuth>;

// Check if we are in production based on the domain or NODE_ENV
const isProd = process.env.DOMAIN !== 'localhost';

let _authSingleton: Auth | null = null;

export const initializeAuth = (dbClient: MongoClient): Auth => {
  _authSingleton = getAuth(dbClient);
  return _authSingleton;
};

export const getAuthSingleton = (): Auth => {
  if (!_authSingleton) {
    throw new Error('Auth not initialized. Call initializeAuth first.');
  }
  return _authSingleton;
};

/** Kept once found: the session of a super admin reads it on every request. */
let demoAdminId: string | null = null;

/** Id of the user owning the demo organization, `null` without a demo. */
const getDemoAdminId = async (): Promise<string | null> => {
  const demoAdminEmail = process.env.DEMO_ADMIN_EMAIL;

  if (!demoAdminEmail) return null;
  if (demoAdminId) return demoAdminId;

  const demoAdmin = await getUserByEmail(demoAdminEmail);

  demoAdminId = demoAdmin ? String(demoAdmin.id) : null;

  return demoAdminId;
};

export const formatSession = (session: SessionContext): Session => {
  const roles = getSessionRoles(session);
  let permissions = computeEffectivePermission(roles);

  // Intersect in the case a Access Token try to override the permissions
  if (session.permissions) {
    permissions = intersectPermissions(permissions, session.permissions);
  }

  if (session.accessKeyId) {
    permissions = restrictAccessKeyPermissions(
      permissions,
      session.allowedLocales
    );
  }

  // The limits set while an admin was a member do not hold anymore
  const isLimited = hasAccessLimits({
    roles,
    accessKeyId: session.accessKeyId,
  });

  const resultSession: Session = {
    session: session.session as Session['session'],
    user: session.user as Session['user'],
    organization: (session.organization as Organization | null) ?? null,
    project: (session.project as Project | null) ?? null,
    environment: session.environment ?? null,
    authType: 'session',
    permissions,
    roles,
    allowedEnvironmentIds: isLimited
      ? (session.allowedEnvironmentIds ?? null)
      : null,
    allowedLocales: isLimited ? (session.allowedLocales ?? null) : null,
    ...(session.accessKeyId ? { accessKeyId: session.accessKeyId } : {}),
    isDemo: isDemoUserEmail(session.user?.email) ? true : undefined,
    ...(session.session?.id && {
      id: new Types.ObjectId(session.session.id),
    }),
  };

  return resultSession;
};

export const getAuth = (dbClient: MongoClient): Auth => {
  if (!dbClient) {
    throw new Error('MongoDB connection not established');
  }

  const auth = betterAuth({
    appName: 'Intlayer',

    baseURL: process.env.BACKEND_URL,

    database: mongodbAdapter(dbClient.db()),

    /**
     * User model
     */
    user: {
      modelName: 'users',
    },

    databaseHooks: {
      user: {
        create: {
          // Runs once, immediately after the INSERT
          after: async (user, context) => {
            // Self-hosted first run: super admin + workspace for the first user
            await bootstrapFirstSelfHostedUser(user);

            // Onboarding opens the new account's workspace. Email sign-ups get
            // it once verified (`/verify-email` below); OAuth, SSO and magic
            // link accounts are usable now, even when the provider reports an
            // unverified email.
            const isAwaitingEmailVerification =
              !user?.emailVerified && context?.path === '/sign-up/email';

            if (!isAwaitingEmailVerification) {
              await ensureDefaultWorkspace(user);
            }

            if (!user?.emailVerified) return;

            await sendEmail({
              type: 'welcome',
              to: user.email,
              username: user.name ?? user.email.split('@')[0],
              loginLink: `${process.env.STUDIO_URL}/auth/login`,
              locale: (user as any).lang,
            });
            logger.info('Welcome e‑mail delivered', {
              email: user.email,
            });
          },
        },
      },
    },

    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        assertMailerConfiguredForAuthPath(ctx.path);
        assertOAuthProviderConfiguredForAuthPath(ctx.path, ctx.body);
        await assertSSOAllowedForAuthPath(ctx.path, ctx.body);
      }),
      after: createAuthMiddleware(async (ctx) => {
        const { path, context } = ctx;

        const newUser = context.newSession?.user;
        const existingUser = context.session?.user;
        const user = newUser ?? existingUser;

        if (!user) return;

        if (path.includes('/verify-email')) {
          // Fetch fresh user from DB so emailVerified is definitely up-to-date
          // (the hook context user may be a stale snapshot from before the DB write).
          const freshUser = await getUserById(user.id);

          if (freshUser) {
            sendVerificationUpdate(freshUser);
          }

          logger.info('SSE verification update sent', {
            email: user.email,
            userId: user.id,
          });

          // Email sign-up now active: onboarding opens its workspace. Runs
          // before the redirect, so the new session already has it.
          await ensureDefaultWorkspace(user);

          await sendEmail({
            type: 'welcome',
            to: user.email,
            username: user.name ?? user.email.split('@')[0],
            loginLink: `${process.env.STUDIO_URL}/auth/login`,
            locale: (user as any).lang,
          });
          logger.info('Welcome e‑mail delivered', {
            email: user.email,
          });
        }
      }),
    },

    advanced: {
      // Set by the auth route handler, never by the client
      ipAddress: { ipAddressHeaders: [TRUSTED_CLIENT_IP_HEADER] },
      crossSubDomainCookies: {
        enabled: isProd,
        domain: isProd ? process.env.DOMAIN : undefined,
        additionalCookies: ['session_token'],
      },
      cookiePrefix: 'intlayer',
      cookies: {
        session_token: {
          name: 'session_token',
          attributes: {
            httpOnly: true,
            secure: isProd,
            sameSite: 'lax',
          },
        },
      },
    },

    secret: process.env.BETTER_AUTH_SECRET as string,
    session: {
      modelName: 'sessions',
      id: 'id',

      // Session lives for 30 days; each access made more than 1 day after the
      // last refresh slides the expiry forward, so an active user effectively
      // stays signed in indefinitely.
      expiresIn: 60 * 60 * 24 * 30,
      updateAge: 60 * 60 * 24,

      // Cache the session in a signed cookie for 5 minutes to avoid hitting
      // Mongo on every request while still picking up updateAge refreshes.
      cookieCache: {
        enabled: false,
        maxAge: 5 * 60,
      },

      additionalFields: {
        activeOrganizationId: { type: 'string', nullable: true, input: false },
        activeProjectId: { type: 'string', nullable: true, input: false },
        activeEnvironmentId: { type: 'string', nullable: true, input: false },
      },
    },

    plugins: [
      multiSession(),
      // Codeberg / Gitee: no built-in better-auth provider
      genericOAuth({ config: getForgeOAuthProviders() }),
      customSession(async ({ session, user }, context) => {
        if (
          isDemoUserEmail(user.email) &&
          !isDemoSessionUsable({
            createdAt: session.createdAt,
            origin: context.headers?.get('origin'),
          })
        ) {
          return null;
        }

        const typedSession = session as unknown as SessionDataApi;

        const storedOrganizationId = normalizeSessionId(
          typedSession.activeOrganizationId
        );
        const storedProjectId = normalizeSessionId(
          typedSession.activeProjectId
        );
        // null = production (default env); ObjectId string = non-default env
        const storedEnvironmentId = normalizeSessionId(
          typedSession.activeEnvironmentId
        );

        const [userData, storedOrganizationData, storedProjectData] =
          await Promise.all([
            typedSession.userId ? getUserById(typedSession.userId) : null,
            storedOrganizationId
              ? getOrganizationById(storedOrganizationId)
              : null,
            storedProjectId ? getProjectById(storedProjectId) : null,
          ]);

        // Restore org/project context from user document when the session lacks it
        const { organizationId, projectId } = await restoreSessionContext({
          sessionId: typedSession.id,
          currentOrganizationId: storedOrganizationId,
          currentProjectId: storedProjectId,
          lastActiveOrganizationId: userData?.lastActiveOrganizationId,
          lastActiveProjectId: userData?.lastActiveProjectId,
        });

        typedSession.activeOrganizationId = organizationId ?? undefined;
        typedSession.activeProjectId = projectId ?? undefined;

        // Only a context restored from the user document is still to be read
        const [organizationData, projectData] = await Promise.all([
          storedOrganizationData ??
            (organizationId ? getOrganizationById(organizationId) : null),
          storedProjectData ?? (projectId ? getProjectById(projectId) : null),
        ]);

        const userAPI: UserAPI | null = userData
          ? mapUserToAPI(userData)
          : null;
        let organizationAPI: OrganizationAPI | null = organizationData
          ? mapOrganizationToAPI(organizationData)
          : null;
        // Own secrets kept here: `mapSessionToAPI` masks them unless the
        // session may manage the project's access keys
        let projectAPI: ProjectAPI | null = projectData
          ? mapProjectToAPI(projectData, {
              revealAccessKeySecretsOf: userData
                ? String(userData.id)
                : undefined,
            })
          : null;

        // Resolve granular access constraints for this user in this project
        const { allowedEnvironmentIds, allowedLocales } =
          getMemberAccessConstraints(
            projectData,
            userData ? String(userData.id) : undefined
          );

        // Resolve the active environment; null resolvedEnvironmentId = production
        const {
          environmentAPI: resolvedEnvironmentAPI,
          resolvedEnvironmentId,
        } = await resolveSessionEnvironment({
          projectData,
          sessionId: typedSession.id,
          sessionEnvironmentId: storedEnvironmentId,
          limits: {
            allowedEnvironmentIds,
            roles: getSessionRoles({
              user: userAPI,
              organization: organizationAPI,
              project: projectAPI,
            }),
          },
        });
        let environmentAPI = resolvedEnvironmentAPI;

        typedSession.activeEnvironmentId = resolvedEnvironmentId ?? undefined;

        // Clear stale session references whose documents no longer exist
        const zombieCleanup = await clearZombieSessionContext({
          sessionId: typedSession.id,
          userId: userData?.id ?? null,
          storedOrganizationId: organizationId,
          organizationExists: Boolean(organizationData),
          storedProjectId: projectId,
          projectExists: Boolean(projectData),
        });

        if (zombieCleanup) {
          if (zombieCleanup.organizationCleared) {
            typedSession.activeOrganizationId = undefined;
            organizationAPI = null;
          }
          if (zombieCleanup.projectCleared) {
            typedSession.activeProjectId = undefined;
            typedSession.activeEnvironmentId = undefined;
            projectAPI = null;
            environmentAPI = null;
          }
        }

        // Super admins edit the demo projects; customer ones stay read-only
        if (userAPI?.role === 'admin') {
          projectAPI = grantDemoProjectAdmin({
            user: userAPI,
            organization: organizationAPI,
            project: projectAPI,
            demoAdminId: await getDemoAdminId(),
          });
        }

        return mapSessionToAPI(
          formatSession({
            session: typedSession,
            user: userAPI!,
            organization: organizationAPI,
            project: projectAPI,
            environment: environmentAPI,
            authType: 'session',
            allowedEnvironmentIds,
            allowedLocales,
          })
        );
      }),
      lastLoginMethod({
        storeInDatabase: true, // adds user.lastLoginMethod in DB and session
        schema: {
          user: {
            lastLoginMethod: 'lastLoginMethod', // Custom field name
          },
        },
        customResolveMethod: (context) => {
          // When user clicks the magic link
          if (context.path === '/magic-link/verify') {
            return 'magic-link';
          }

          // Fallback to default behavior for everything else
          return null;
        },
      }),
      passkey({
        rpID: process.env.DOMAIN,
        rpName: 'Intlayer',
      }),
      twoFactor(),
      // `GET /api/auth/token` and `/jwks`: our apps identify their users
      jwt(getAnalyticsTokenOptions(process.env.BACKEND_URL)),
      magicLink({
        sendMagicLink: async ({ email, url }) => {
          // Never the URL: it signs the user in
          logger.info('sending magic link', { email });
          await sendEmail({
            type: 'magicLink',
            to: email,
            username: email.split('@')[0]!,
            magicLink: url,
          });
        },
      }),
      sso({
        organizationProvisioning: {},
      }),
    ],

    emailAndPassword: {
      enabled: true,
      disableSignUp: false,
      requireEmailVerification: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
      autoSignIn: true,
      sendResetPassword: async ({ user, token }) => {
        logger.info('sending reset password email', { email: user.email });
        await sendEmail({
          type: 'resetPassword',
          to: user.email,
          username: user.name ?? user.email.split('@')[0],
          resetLink: `${process.env.STUDIO_URL}/auth/password/reset?token=${token}`,
        });
      },
      resetPasswordTokenExpiresIn: 3600,
    },

    emailVerification: {
      autoSignInAfterVerification: true,
      sendOnSignIn: true,
      sendVerificationEmail: async ({ user, url }) => {
        logger.info('sending verification email', { email: user.email });
        // Override callbackURL so the link redirects to the app after verification,
        // not to the backend root which just shows the raw API response.
        const verificationUrl = new URL(url);
        verificationUrl.searchParams.set(
          'callbackURL',
          process.env.STUDIO_URL ?? '/'
        );
        await sendEmail({
          type: 'validate',
          to: user.email,
          username: user.name ?? user.email.split('@')[0],
          validationLink: verificationUrl.toString(),
        });
      },
    },

    trustedOrigins: getConfiguredOrigins(),

    account: {
      // better-auth only reads account linking options under `account`
      accountLinking: {
        enabled: true,
        // A repository provider account (GitHub, GitLab…) linked from the
        // dashboard often uses another email than the Intlayer account
        allowDifferentEmails: true,
      },
    },

    // Failed OAuth callbacks without their own error URL land on the login
    // page (which displays the error) instead of the backend root
    onAPIError: {
      errorURL: `${process.env.STUDIO_URL}/auth/login`,
    },

    socialProviders: {
      google: {
        clientId: process.env.GOOGLE_CLIENT_ID as string,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
      },
      github: {
        clientId: process.env.GITHUB_CLIENT_ID as string,
        clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
      },
      atlassian: {
        clientId: process.env.ATLASSIAN_CLIENT_ID as string,
        clientSecret: process.env.ATLASSIAN_CLIENT_SECRET as string,
      },
      gitlab: {
        clientId: process.env.GITLAB_CLIENT_ID as string,
        clientSecret: process.env.GITLAB_CLIENT_SECRET as string,
      },
      linkedin: {
        clientId: process.env.LINKEDIN_CLIENT_ID as string,
        clientSecret: process.env.LINKEDIN_CLIENT_SECRET as string,
      },
      microsoft: {
        clientId: process.env.MICROSOFT_CLIENT_ID as string,
        clientSecret: process.env.MICROSOFT_CLIENT_SECRET as string,
      },
      // socialProviders: {
      //   apple: {
      //     clientId: process.env.APPLE_CLIENT_ID as string,
      //     clientSecret: process.env.APPLE_CLIENT_SECRET as string,
      //     // Optional
      //     appBundleIdentifier: process.env
      //       .APPLE_APP_BUNDLE_IDENTIFIER as string,
      //   },
      // },
      // // Add appleid.apple.com to trustedOrigins for Sign In with Apple flows
      // trustedOrigins: ['https://appleid.apple.com'],
    },

    logger: {
      log: (level, message, ...args) => logger[level](message, ...args),
    },
  });

  return auth as unknown as Auth;
};
