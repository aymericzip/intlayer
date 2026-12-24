/** @module buildAiCatalog */

import {
  AuthMd_Path,
  LlmsTxt_Path,
  Website_Doc_Root,
  Website_Domain,
  Website_Origin,
  WellKnown_ApiCatalog_Path,
  WellKnown_McpServerCard_Path,
} from '../routes';

/** Version of the Agentic Resource Discovery format, as `Major.Minor`. */
const SPEC_VERSION = '1.0';

/**
 * A single capability advertised to agents and registries.
 *
 * The specification requires exactly one of `url` and `data`; every Intlayer
 * capability is a document served over HTTPS, so the type only models `url` and
 * the rule holds by construction.
 *
 * @see https://agenticresourcediscovery.org/
 */
export type AiCatalogEntry = {
  /** `urn:air:{publisher}:{namespace}:{name}`, stable across deployments. */
  readonly identifier: `urn:air:${typeof Website_Domain}:${string}:${string}`;
  /** Human-readable capability name. */
  readonly displayName: string;
  /** IANA media type of the artifact `url` resolves to. */
  readonly type: string;
  /** Absolute URL of the artifact. */
  readonly url: string;
  /** Short summary shown to a human reviewing a registry listing. */
  readonly description: string;
  /**
   * Natural-language utterances this capability answers. Registries embed them
   * to rank the entry semantically, so the specification asks for two to five.
   */
  readonly representativeQueries: readonly [string, string, ...string[]];
  /** Keywords a registry may filter on. */
  readonly tags?: readonly string[];
};

/**
 * Capabilities that are not agent skills: the MCP server, the API linkset and
 * the two documents describing the API to an agent.
 */
export const INTLAYER_AI_CATALOG_ENTRIES: readonly AiCatalogEntry[] = [
  {
    identifier: `urn:air:${Website_Domain}:mcp:intlayer`,
    displayName: 'Intlayer MCP Server',
    type: 'application/mcp-server-card+json',
    url: `${Website_Origin}${WellKnown_McpServerCard_Path}`,
    description:
      'Remote MCP server exposing Intlayer as tools: search the documentation, run CLI commands such as dictionary builds and translation fills, and manage Studio projects, environments and dictionaries.',
    representativeQueries: [
      'connect my IDE agent to the Intlayer MCP server',
      'search the Intlayer documentation from an MCP client',
      'run an Intlayer translation fill from an agent',
      'manage Intlayer Studio projects and dictionaries programmatically',
    ],
    tags: ['mcp', 'i18n', 'intlayer', 'tools'],
  },
  {
    identifier: `urn:air:${Website_Domain}:api:catalog`,
    displayName: 'Intlayer API Catalog',
    type: 'application/linkset+json',
    url: `${Website_Origin}${WellKnown_ApiCatalog_Path}`,
    description:
      'RFC 9727 API catalog linking every Intlayer API an agent may call, with its documentation, health and OAuth metadata.',
    representativeQueries: [
      'which APIs does Intlayer expose to agents',
      'where is the Intlayer REST API base URL',
      'find the Intlayer API health and documentation endpoints',
    ],
    tags: ['api', 'intlayer', 'linkset'],
  },
  {
    identifier: `urn:air:${Website_Domain}:api:auth-guide`,
    displayName: 'Intlayer API Authentication Guide',
    type: 'text/markdown',
    url: `${Website_Origin}${AuthMd_Path}`,
    description:
      'Machine-readable auth.md describing the OAuth 2.0 client_credentials flow an agent uses to call the Intlayer API with a project access key.',
    representativeQueries: [
      'how does an agent authenticate against the Intlayer API',
      'get an OAuth access token for Intlayer',
      'create an access key to call Intlayer programmatically',
    ],
    tags: ['auth', 'oauth2', 'api', 'intlayer'],
  },
  {
    identifier: `urn:air:${Website_Domain}:doc:llms-txt`,
    displayName: 'Intlayer Documentation Index for Agents',
    type: 'text/plain',
    url: `${Website_Origin}${LlmsTxt_Path}`,
    description:
      'llms.txt index listing every Intlayer documentation page in Markdown form, for retrieval and grounding.',
    representativeQueries: [
      'where is the Intlayer documentation in markdown',
      'list every Intlayer documentation page',
      'what is Intlayer and which frameworks does it support',
    ],
    tags: ['documentation', 'llms-txt', 'intlayer'],
  },
];

export type BuildAiCatalogParams = {
  /** Name of the site publishing the manifest. */
  displayName: string;
  /** HTTPS origin of the site publishing the manifest. */
  origin: string;
  /** Capabilities to advertise. */
  entries: readonly AiCatalogEntry[];
};

/**
 * Agentic Resource Discovery capability manifest.
 *
 * `host.identifier` is the site's HTTPS origin rather than a `did:web:` value:
 * the specification accepts either, and Intlayer publishes no DID document, so
 * advertising a DID that cannot be resolved would be worse for agents than an
 * identifier that dereferences.
 *
 * @see https://agenticresourcediscovery.org/
 * @see https://github.com/ards-project/ard-spec
 */
export const buildAiCatalog = ({
  displayName,
  origin,
  entries,
}: BuildAiCatalogParams) => ({
  specVersion: SPEC_VERSION,
  host: {
    displayName,
    identifier: origin,
    documentationUrl: Website_Doc_Root,
    logoUrl: `${origin}/logo.svg`,
  },
  entries,
});

/** Serves {@link buildAiCatalog} the way registries and scanners expect it. */
export const createAiCatalogResponse = (
  params: BuildAiCatalogParams
): Response =>
  new Response(JSON.stringify(buildAiCatalog(params), null, 2), {
    status: 200,
    headers: {
      // The registry scanner requires a plain JSON media type here, not the
      // `application/ai-catalog+json` artifact type.
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
      'Access-Control-Allow-Origin': '*',
      'X-Content-Type-Options': 'nosniff',
    },
  });
