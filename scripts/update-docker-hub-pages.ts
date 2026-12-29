import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { rootDirectory } from './npm-release-utils.ts';
import type { RegistryOptions } from './npm-release-utils.ts';

type FetchRequest = NonNullable<RegistryOptions['fetchRequest']>;

/** Docker Hub page of one self-host image. */
export type DockerHubPage = {
  name: string;
  /** Short description, shown in the search results. */
  description: string;
  /** Markdown body of the page. */
  content: string;
};

const DOCKER_HUB_API_URL = 'https://hub.docker.com/v2';

/** Docker Hub limits, in bytes. */
const MAX_DESCRIPTION_BYTES = 100;
const MAX_CONTENT_BYTES = 25_000;

const imageDescriptions: Record<string, string> = {
  'cms-all':
    'Self-hosted Intlayer Studio in one container: dashboard, API, MongoDB, Redis and MinIO.',
  'cms-backend':
    'API of the self-hosted Intlayer Studio. Needs MongoDB; Redis and S3 are optional.',
  'cms-frontend':
    'Dashboard of the self-hosted Intlayer Studio. Needs intlayer/cms-backend.',
};

/** Reads the pages from `docker/selfhost/docker-hub/<image>.md`. */
export const readDockerHubPages = (): DockerHubPage[] =>
  Object.entries(imageDescriptions).map(([name, description]) => ({
    name,
    description,
    content: readFileSync(
      join(rootDirectory, 'docker/selfhost/docker-hub', `${name}.md`),
      'utf8'
    ),
  }));

/** Throws when Docker Hub would refuse the page for its size. */
export const validateDockerHubPage = ({
  name,
  description,
  content,
}: DockerHubPage) => {
  if (Buffer.byteLength(description) > MAX_DESCRIPTION_BYTES) {
    throw new Error(
      `${name}: the description exceeds ${MAX_DESCRIPTION_BYTES} bytes`
    );
  }
  if (Buffer.byteLength(content) > MAX_CONTENT_BYTES) {
    throw new Error(`${name}: the page exceeds ${MAX_CONTENT_BYTES} bytes`);
  }
};

const sendJson = async (
  fetchRequest: FetchRequest,
  path: string,
  method: 'POST' | 'PATCH',
  body: Record<string, string>,
  accessToken?: string
): Promise<Response> => {
  const response = await fetchRequest(`${DOCKER_HUB_API_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) {
    await response.body?.cancel();
    const hint =
      response.status === 403
        ? ' (the token needs the "Read, Write, Delete" scope)'
        : '';
    throw new Error(
      `Docker Hub refused ${method} ${path}: HTTP ${response.status}${hint}`
    );
  }
  return response;
};

/** Replaces the Docker Hub page of every image of the account. */
export const updateDockerHubPages = async ({
  username,
  token,
  pages,
  fetchRequest = fetch,
}: {
  username: string;
  token: string;
  pages: DockerHubPage[];
  fetchRequest?: FetchRequest;
}) => {
  pages.forEach(validateDockerHubPage);

  const loginResponse = await sendJson(fetchRequest, '/auth/token', 'POST', {
    identifier: username,
    secret: token,
  });
  const { access_token: accessToken } = (await loginResponse.json()) as {
    access_token: string;
  };

  for (const { name, description, content } of pages) {
    const response = await sendJson(
      fetchRequest,
      `/repositories/${username}/${name}/`,
      'PATCH',
      { description, full_description: content },
      accessToken
    );
    await response.body?.cancel();
    console.log(`Updated https://hub.docker.com/r/${username}/${name}`);
  }
};

if (import.meta.main) {
  const { DOCKERHUB_USERNAME: username, DOCKERHUB_TOKEN: token } = process.env;

  if (username && token) {
    await updateDockerHubPages({
      username,
      token,
      pages: readDockerHubPages(),
    });
  } else {
    console.warn(
      'DOCKERHUB_USERNAME / DOCKERHUB_TOKEN not set, Docker Hub pages skipped.'
    );
  }
}
