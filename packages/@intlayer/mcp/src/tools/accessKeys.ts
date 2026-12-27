import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { projectContract } from '@intlayer/backend-contract/project';
import { resolveProjectRoot } from '@intlayer/cli';
import { clearAllCache } from '@intlayer/config/utils';
import { findEnvFile, setupStudioCredentials } from '@intlayer/engine/cli';
import { z } from 'zod/mini';
import type { APIToolsOptions } from './apiAuth';
import type { McpServer } from './docs';
import {
  additive,
  createAPIToolRegistrar,
  destructive,
  readOnly,
} from './registerAPITool';

/** Options of {@link loadAccessKeyTools}. */
type AccessKeyToolsOptions = APIToolsOptions & {
  /** Whether the server can write the credentials to a local project. */
  isLocal?: boolean;
};

const { routes } = projectContract;

/** What `intlayer push`, `pull`, `fill` and `config push` need. */
export const DEFAULT_ACCESS_KEY_GRANTS: string[] = [
  'dictionary:read',
  'dictionary:write',
  'project:read',
  'project:write',
  'flag:read',
  'flag:write',
];

const { name, allowedEnvironmentIds, allowedLocales, allowedIpAddresses } =
  routes.addNewAccessKey.schemas.body.shape;

const accessKeyFields = {
  name,
  grants: z.optional(z.array(z.string())).register(z.globalRegistry, {
    description: `Rights of the key, as \`resource:action\` (actions: read, write, admin; resources: dictionary, project, tag, flag, experiment, analytics, databaseSchema, databaseRecord, organization, user). Rights the user does not have are dropped, and so are dictionary:write and dictionary:admin when \`allowedLocales\` is set: pushing dictionaries needs every locale. Default: ${DEFAULT_ACCESS_KEY_GRANTS.join(', ')}.`,
  }),
  expiresAt: z.optional(z.iso.datetime()).register(z.globalRegistry, {
    description: 'ISO date-time in UTC. Omit it for a key that never expires.',
  }),
  allowedEnvironmentIds,
  allowedLocales,
  allowedIpAddresses: z
    .optional(allowedIpAddresses)
    .register(z.globalRegistry, {
      description:
        'IPv4 or IPv6 addresses and CIDR ranges the key works from, ex: ["203.0.113.7", "198.51.100.0/24"]. Omit it to allow every address. Only for clients with a fixed address, which most CI runners do not have.',
    }),
};

/** Where a local server stores the credentials. */
const storageFields = {
  projectRoot: z.optional(z.string()).register(z.globalRegistry, {
    description:
      'Absolute path of the application to set up: writes INTLAYER_CLIENT_ID and INTLAYER_CLIENT_SECRET to its environment file (added to .gitignore) and enables them in the Intlayer configuration. The secret is then not returned. Omit it only when the user needs the secret elsewhere, ex: a CI secret.',
  }),
  overwrite: z.optional(z.boolean()).register(z.globalRegistry, {
    description:
      'Replace the credentials the environment file already has. Ask the user first: a replaced secret cannot be read again.',
  }),
};

/**
 * Checks that credentials can be stored in a project, before creating a key
 * nobody could use.
 *
 * @param projectRoot - Root directory of the project.
 * @param overwrite - Whether existing credentials may be replaced.
 */
const assertCanStoreCredentials = async (
  projectRoot: string,
  overwrite: boolean | undefined
): Promise<void> => {
  if (!existsSync(join(projectRoot, 'package.json'))) {
    throw new Error(`No package.json found in ${projectRoot}.`);
  }

  if (overwrite) return;

  const envFile = await findEnvFile(projectRoot);
  const envFilePath = join(projectRoot, envFile);

  if (!existsSync(envFilePath)) return;

  const hasCredentials = /^INTLAYER_CLIENT_(ID|SECRET)=[^\S\r\n]*\S/m.test(
    await readFile(envFilePath, 'utf8')
  );

  if (hasCredentials) {
    throw new Error(
      `${envFile} already has Intlayer credentials. Keep using them, or set \`overwrite\` once the user agrees to replace them.`
    );
  }
};

/**
 * Registers the access key tools of the selected project. All need
 * `project:read`, creating and deleting need `project:write`.
 *
 * @param server - MCP server.
 * @param options - Tool loader options.
 */
export const loadAccessKeyTools = (
  server: McpServer,
  { isLocal = false, ...options }: AccessKeyToolsOptions = {}
): void => {
  const register = createAPIToolRegistrar(server, options);

  register(
    'intlayer-access-key-list',
    'List the access keys of the selected project: name, client id, rights and expiry. Secrets are never returned.',
    {},
    readOnly,
    async (api) => {
      const { data } = await api.oAuth.getCliSessionMe();

      return {
        data: data?.project.oAuth2Access.map((accessKey) => ({
          name: accessKey.name,
          clientId: accessKey.clientId,
          grants: accessKey.grants,
          expiresAt: accessKey.expiresAt ?? null,
          allowedEnvironmentIds: accessKey.allowedEnvironmentIds ?? null,
          allowedLocales: accessKey.allowedLocales ?? null,
          allowedIpAddresses: accessKey.allowedIpAddresses ?? null,
        })),
      };
    }
  );

  register(
    'intlayer-access-key-create',
    `Create an access key for the selected project, so an application, the CLI or a CI can authenticate without the user. ${
      isLocal
        ? 'Pass `projectRoot` to store it in the application.'
        : 'The secret is only returned once: store it in the environment variables INTLAYER_CLIENT_ID and INTLAYER_CLIENT_SECRET, never in a committed file.'
    }`,
    isLocal ? { ...accessKeyFields, ...storageFields } : accessKeyFields,
    additive,
    async (api, input) => {
      const { projectRoot, overwrite, ...accessKeyInput } = input as z.output<
        z.ZodMiniObject<typeof accessKeyFields & typeof storageFields>
      >;
      const root = projectRoot ? resolveProjectRoot(projectRoot) : undefined;

      if (root) await assertCanStoreCredentials(root, overwrite);

      const { data: accessKey } = await api.project.addNewAccessKey({
        ...accessKeyInput,
        grants: accessKeyInput.grants ?? DEFAULT_ACCESS_KEY_GRANTS,
      });

      if (!accessKey) throw new Error('The access key was not created.');

      const { clientId, clientSecret, grants, expiresAt } = accessKey;
      const summary = {
        name: accessKey.name,
        clientId,
        grants,
        expiresAt: expiresAt ?? null,
      };

      if (!root) return { data: { ...summary, clientSecret } };

      try {
        await setupStudioCredentials(root, { clientId, clientSecret });
      } catch (error) {
        // Its secret is lost: a key nobody can use must not stay active
        await api.project.deleteAccessKey(clientId);
        throw error;
      }

      // The next commands must read the configuration with its credentials
      clearAllCache();

      return {
        data: { ...summary, storedIn: join(root, await findEnvFile(root)) },
      };
    }
  );

  register(
    'intlayer-access-key-delete',
    'Delete an access key of the selected project. Every application using it loses access immediately.',
    routes.deleteAccessKey.schemas.body.shape,
    destructive,
    (api, { clientId }) => api.project.deleteAccessKey(clientId)
  );
};
