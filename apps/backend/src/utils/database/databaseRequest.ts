import { DatabaseError, isDatabaseError } from '@intlayer/db/core';
import type { Locale } from '@intlayer/types/allLocales';
import { logger } from '@logger';
import type { RecordOperationContext } from '@services/database/databaseRecord.service';
import { getStorageLimitBytes } from '@services/database/databaseStorage.service';
import { createTableResolver } from '@services/database/databaseTable.service';
import { createRecordStore } from '@services/database/recordStore';
import type {
  ProjectLocales,
  TableContext,
} from '@services/database/tableContext';
import { isEnvironmentAllowed } from '@utils/environmentAccess';
import {
  type AppError,
  ErrorHandler,
  type ErrorCodes,
  errorData,
  GenericError,
} from '@utils/errors';
import {
  type DatabaseRecordTarget,
  type DatabaseTableTarget,
  type DatabaseTranslationOnlyTarget,
  hasPermission,
  type Permission,
} from '@utils/permissions';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { Types } from 'mongoose';
import type { DatabaseActor, DatabaseScope } from '@/types/database.types';
import type { Session } from '@/types/session.types';

/** Session, scope and helpers of one database request (spec §10.2.4). */
export type DatabaseRequestContext = {
  session: Session;
  scope: DatabaseScope;
  locales: ProjectLocales;
  actor: DatabaseActor;
  /** Name of the environment, typed to confirm destructive actions; `production` when none is selected. */
  environmentName: string;
  isProduction: boolean;
  /** Checks a permission with its targets, or throws `PERMISSION_DENIED`. */
  assertPermission: (
    permission: Permission,
    target?: Partial<DatabaseTableTarget> &
      Partial<DatabaseRecordTarget> &
      DatabaseTranslationOnlyTarget
  ) => void;
  /** Checks a permission without throwing. */
  can: (
    permission: Permission,
    target?: DatabaseTranslationOnlyTarget
  ) => boolean;
  /** Record operations of the scope, the transaction joined when given. */
  createOperationContext: () => RecordOperationContext;
};

/** Default locale of a project that has not pushed its configuration yet. */
const FALLBACK_LOCALE = 'en' as Locale;

/** Locales of the project, from the environment or the project configuration. */
const getProjectLocales = (session: Session): ProjectLocales => {
  const environmentLocales =
    session.environment?.configuration?.internationalization;
  // Mongoose stores empty locales on an environment that only sets its URL
  const internationalization = environmentLocales?.locales?.length
    ? environmentLocales
    : session.project?.configuration?.internationalization;
  const defaultLocale =
    internationalization?.defaultLocale ??
    internationalization?.locales?.[0] ??
    FALLBACK_LOCALE;
  const locales = internationalization?.locales?.length
    ? internationalization.locales
    : [defaultLocale];

  return {
    locales: locales.includes(defaultLocale)
      ? locales
      : [defaultLocale, ...locales],
    defaultLocale,
  };
};

/**
 * Builds the context of a database request from the session: project and
 * environment always come from it, never from the request (spec §10.2.4 #1).
 *
 * @param request - Authenticated request.
 * @throws GenericError when the session has no user, organization or project,
 * or when its environment is not allowed.
 */
export const getDatabaseRequestContext = (
  request: Pick<FastifyRequest, 'session'>
): DatabaseRequestContext => {
  const session = request.session;

  if (!session?.user) throw new GenericError('USER_NOT_DEFINED');
  if (!session.organization) throw new GenericError('ORGANIZATION_NOT_DEFINED');
  if (!session.project) throw new GenericError('PROJECT_NOT_DEFINED');

  const activeEnvironmentId = session.session?.activeEnvironmentId;
  const isProduction =
    !activeEnvironmentId || Boolean(session.environment?.isDefault);
  const environmentId = isProduction
    ? null
    : new Types.ObjectId(String(activeEnvironmentId));
  const roles = session.roles ?? [];

  if (!isEnvironmentAllowed(session, environmentId)) {
    throw new GenericError('ENVIRONMENT_NOT_ALLOWED');
  }

  const scope: DatabaseScope = {
    organizationId: new Types.ObjectId(String(session.organization.id)),
    projectId: new Types.ObjectId(String(session.project.id)),
    environmentId,
  };
  const locales = getProjectLocales(session);
  // A write with an access key is traced by the key, not by its creator
  const actor: DatabaseActor = session.accessKeyId
    ? { kind: 'accessKey', id: session.accessKeyId }
    : { kind: 'user', id: String(session.user.id) };

  const checkPermission = (
    permission: Permission,
    target: object = {}
  ): boolean =>
    Boolean(
      hasPermission(
        roles,
        permission
      )({
        ...session,
        environment: isProduction ? null : session.environment,
        ...target,
      } as never)
    );

  return {
    session,
    scope,
    locales,
    actor,
    environmentName: session.environment?.name ?? 'production',
    isProduction,
    assertPermission: (permission, target = {}) => {
      if (
        !checkPermission(permission, {
          ...target,
          projectId: scope.projectId.toHexString(),
          environmentId: environmentId?.toHexString() ?? null,
        })
      ) {
        throw new GenericError('PERMISSION_DENIED', { permission });
      }
    },
    can: (permission, target = {}) => checkPermission(permission, target),
    createOperationContext: () => ({
      store: createRecordStore(scope),
      getTable: createTableResolver(scope, locales),
      actor,
      storageLimitBytes: getStorageLimitBytes(
        session.organization as Parameters<typeof getStorageLimitBytes>[0]
      ),
    }),
  };
};

/** Whether a string is an error code of the backend. */
const isErrorCode = (code: string): code is ErrorCodes =>
  Object.hasOwn(errorData, code);

/**
 * Answers an error with the backend envelope: a `DatabaseError` of
 * `@intlayer/db` keeps its code, so the SDK maps it back.
 *
 * @param reply - Fastify reply.
 * @param error - Error thrown by a handler.
 */
export const sendDatabaseError = (
  reply: FastifyReply,
  error: unknown
): void => {
  if (!isDatabaseError(error)) {
    ErrorHandler.handleAppErrorResponse(reply, error as AppError);
    return;
  }

  const { status: _status, ...details } = error.details;

  if (!isErrorCode(error.code)) logger.error('Unmapped database error', error);

  ErrorHandler.handleGenericErrorResponse(
    reply,
    isErrorCode(error.code) ? error.code : 'INVALID_ARGUMENTS',
    { ...details, reason: error.message }
  );
};

/**
 * Runs a database handler, answers its errors, and waits for the response to
 * leave. Fastify sends an empty body when an async handler ends before the
 * headers are written, which compression delays for all but short responses.
 *
 * @param reply - Fastify reply.
 * @param work - Handler body. It must send the reply, or throw.
 */
export const handleDatabaseRequest = async (
  reply: FastifyReply,
  work: () => Promise<void>
): Promise<void> => {
  try {
    await work();
  } catch (error) {
    sendDatabaseError(reply, error);
  }

  await reply;
};

/** Parses a JSON value of the query string, or answers `INVALID_ARGUMENTS`. */
export const parseQueryJson = <Value>(
  field: string,
  value: string | undefined
): Value | undefined => {
  if (value === undefined || value === '') return undefined;

  try {
    return JSON.parse(value) as Value;
  } catch {
    throw new DatabaseError(
      'INVALID_ARGUMENTS',
      { field },
      `"${field}" must be JSON.`
    );
  }
};

/** Date fields of the tables of a response, revived by the SDK. */
export const getDateFields = (
  ...contexts: TableContext[]
): Record<string, string[]> =>
  Object.fromEntries(
    contexts.map((context) => [context.definition.name, context.dateFields])
  );
