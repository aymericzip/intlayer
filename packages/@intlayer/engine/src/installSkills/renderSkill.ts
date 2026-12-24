import { getMarkdownMetadata } from '@intlayer/core/markdown';
import { readAsset } from 'utils:asset';
import type { Skill } from './index';

/** Main file of a skill, as defined by the "Agent Skills" standard. */
export const SKILL_FILE_NAME = 'SKILL.md';

const LICENCE_FILE_NAME = 'LICENCE.md';

/** Converts a CamelCase skill key to its kebab-case file name. */
const camelToKebabCase = (value: string): string =>
  value.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

/** Directory name of an installed skill (`NextJS` → `intlayer-next-js`). */
export const getSkillDirectoryName = (skill: Skill): string =>
  `intlayer-${camelToKebabCase(skill)}`;

/**
 * Reads the raw markdown content for a specific skill from the assets folder.
 */
const getSkillContent = (skill: Skill): string => {
  const fileName = `./skills/${camelToKebabCase(skill)}.md`;

  try {
    return readAsset(fileName);
  } catch {
    console.warn(
      `Warning: Could not read asset for skill: ${skill} at ${fileName}`
    );
    return '';
  }
};

/**
 * Reads the licence content from the assets folder.
 */
const getLicenceContent = (): string => {
  try {
    return readAsset('./LICENCE.md');
  } catch {
    console.warn('Warning: Could not read LICENCE.md asset');
    return '';
  }
};

const ALLOWED_FETCH_HOSTS = new Set(['intlayer.org']);

/** Upper bound on the redirect chain a reference URL may take. */
const MAX_FETCH_REDIRECTS = 5;

/** Time left to each reference request before it counts as failed. */
const FETCH_TIMEOUT_MS = 10_000;

/**
 * Parses a URL and rejects it unless it is an HTTPS address on an allowed host.
 *
 * @param url - Absolute URL to validate.
 * @returns The parsed URL.
 * @throws When the protocol or host is not allowed.
 */
const parseAllowedUrl = (url: string | URL): URL => {
  const parsed = new URL(url);

  if (
    parsed.protocol !== 'https:' ||
    !ALLOWED_FETCH_HOSTS.has(parsed.hostname)
  ) {
    throw new Error(`Blocked fetch to disallowed host: ${parsed.hostname}`);
  }

  return parsed;
};

/**
 * Fetches the content of a URL using native fetch.
 *
 * Redirects are followed manually so every hop is re-checked against the host
 * allowlist — a redirect off `intlayer.org` is refused rather than silently
 * followed. Letting `fetch` refuse them outright (`redirect: 'error'`) instead
 * reported an unhelpful `TypeError: fetch failed` for a documentation URL that
 * merely moved.
 *
 * @param url - Absolute URL to read.
 * @returns The response body as text.
 */
const fetchUrlContent = async (url: string): Promise<string> => {
  let target = parseAllowedUrl(url);

  for (let hop = 0; hop <= MAX_FETCH_REDIRECTS; hop++) {
    const response = await fetch(target, {
      redirect: 'manual',
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location');

      if (!location) {
        throw new Error(`Failed to fetch ${url}: redirect without a location`);
      }

      target = parseAllowedUrl(new URL(location, target));
      continue;
    }

    if (!response.ok) {
      throw new Error(`Failed to fetch ${url}: ${response.statusText}`);
    }

    return response.text();
  }

  throw new Error(`Failed to fetch ${url}: too many redirects`);
};

/** Path of a reference inside its skill, from the segments of its doc URL. */
const getReferencePath = (segments: string[]): string => {
  const fileName = segments
    .filter((segment) => segment && segment !== 'doc')
    .join('_')
    // Scoped package slugs (`@intlayer/babel`) must not create subfolders
    .replaceAll('/', '_');

  return `references/${fileName || 'index'}.md`;
};

/** Path of a reference whose content, hence its slugs, could not be read. */
const getReferencePathFromUrl = (url: string): string =>
  getReferencePath(new URL(url).pathname.replace(/\.md$/, '').split('/'));

/** Reference contents by URL, shared between skills citing the same doc. */
export type ReferenceCache = Map<string, Promise<string>>;

export type RenderSkillOptions = {
  /** Avoids downloading a reference twice across several renders. */
  referenceCache?: ReferenceCache;
  /**
   * Whether a reference is already installed. When its download fails, the
   * skill then keeps pointing at that local copy instead of the remote URL.
   */
  hasInstalledReference?: (referencePath: string) => boolean;
};

export type RenderedSkill = {
  /** File contents by path relative to the skill directory. */
  files: Map<string, string>;
  /** References that could not be downloaded. */
  failedReferences: { url: string; error: unknown }[];
};

/**
 * Builds every file of a skill: `SKILL.md`, its licence and the documentation
 * it references, downloaded locally. Returns `undefined` when the skill asset
 * is missing.
 */
export const renderSkill = async (
  skill: Skill,
  { referenceCache = new Map(), hasInstalledReference }: RenderSkillOptions = {}
): Promise<RenderedSkill | undefined> => {
  let skillContent = getSkillContent(skill);

  if (!skillContent) return undefined;

  const files: RenderedSkill['files'] = new Map();
  const failedReferences: RenderedSkill['failedReferences'] = [];
  const licenceContent = getLicenceContent();

  if (licenceContent) files.set(LICENCE_FILE_NAME, licenceContent);

  const urls = [
    ...new Set(skillContent.match(/https:\/\/intlayer\.org\/[^\s)]+\.md/g)),
  ];

  const references = await Promise.all(
    urls.map(async (url) => {
      const download = referenceCache.get(url) ?? fetchUrlContent(url);
      referenceCache.set(url, download);

      try {
        const content = await download;
        const { slugs } = getMarkdownMetadata<{ slugs?: string[] }>(content);

        return {
          url,
          content,
          referencePath: Array.isArray(slugs)
            ? getReferencePath(slugs)
            : getReferencePathFromUrl(url),
        };
      } catch (error) {
        return { url, error, referencePath: getReferencePathFromUrl(url) };
      }
    })
  );

  for (const { url, content, error, referencePath } of references) {
    if (content) {
      files.set(referencePath, content);
    } else {
      failedReferences.push({ url, error });

      if (!hasInstalledReference?.(referencePath)) continue;
    }

    skillContent = skillContent.replaceAll(url, referencePath);
  }

  files.set(SKILL_FILE_NAME, skillContent);

  return { files, failedReferences };
};
