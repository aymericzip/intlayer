import { appendFileSync } from 'node:fs';
import { setTimeout } from 'node:timers/promises';
import {
  getDistTagFromVersion,
  getPublishedPackages,
  getRegistryUrl,
  mapConcurrent,
  readWorkspacePackage,
  validateReleaseVersions,
} from './npm-release-utils.ts';
import type { PackageVersion, RegistryOptions } from './npm-release-utils.ts';

type FetchRequest = NonNullable<RegistryOptions['fetchRequest']>;

/** Vercel deploy hook of one template app. */
export type DeployHook = { name: string; url: string };

/** Outcome of one deploy hook request. */
export type DeployHookResult = {
  name: string;
  succeeded: boolean;
  detail: string;
};

/**
 * Parses `TEMPLATE_DEPLOY_HOOKS`: one `<name> <url>` per line, the URL last.
 * Blank lines and `#` comments are ignored. Errors never quote a line: each
 * holds a secret hook URL.
 */
export const parseDeployHooks = (value = ''): DeployHook[] =>
  value.split(/\r?\n/).flatMap((rawLine, index) => {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) return [];

    const urlStart = line.search(/\S+$/);
    const url = line.slice(urlStart);
    if (!URL.canParse(url) || new URL(url).protocol !== 'https:') {
      throw new Error(
        `TEMPLATE_DEPLOY_HOOKS line ${index + 1} must end with an https deploy hook URL`
      );
    }
    const name = line.slice(0, urlStart).trim() || `template ${index + 1}`;
    return [{ name, url }];
  });

/**
 * Reads `latest` the way `npm install` does (same path escaping and Accept
 * header, through the registry CDN cache), so it matches what a fresh
 * template build resolves.
 */
export const isServedAsLatest = async (
  { name, version }: PackageVersion,
  { registryUrl = getRegistryUrl(), fetchRequest = fetch }: RegistryOptions = {}
): Promise<boolean> => {
  try {
    const response = await fetchRequest(
      `${registryUrl}/${name.replace('/', '%2f')}`,
      {
        headers: {
          Accept:
            'application/vnd.npm.install-v1+json; q=1.0, application/json; q=0.8, */*',
        },
        signal: AbortSignal.timeout(30_000),
      }
    );
    if (!response.ok) {
      await response.body?.cancel();
      return false;
    }
    const metadata = (await response.json()) as {
      'dist-tags'?: Record<string, string>;
    };
    return metadata['dist-tags']?.latest === version;
  } catch {
    return false;
  }
};

type WaitForLatestOptions = {
  packages: PackageVersion[];
  maxAttempts?: number;
  retryDelayMilliseconds?: number;
  checkLatest?: (packageVersion: PackageVersion) => Promise<boolean>;
  wait?: (milliseconds: number) => Promise<void>;
};

/**
 * Polls until every package resolves `latest` to its release version. The
 * registry caches package metadata for up to five minutes after a promotion.
 */
export const waitForLatest = async ({
  packages,
  maxAttempts = 20,
  retryDelayMilliseconds = 30_000,
  checkLatest = isServedAsLatest,
  wait = setTimeout,
}: WaitForLatestOptions) => {
  let pending = packages;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const statuses = await mapConcurrent(pending, checkLatest);
    pending = pending.filter((_, index) => !statuses[index]);
    if (pending.length === 0) {
      console.log(`✅ npm serves latest for all ${packages.length} packages`);
      return;
    }
    console.log(
      `⏳ ${attempt}/${maxAttempts}: latest not served yet for ${pending.map(({ name }) => name).join(', ')}`
    );
    if (attempt < maxAttempts) await wait(retryDelayMilliseconds);
  }

  throw new Error(
    `npm still serves an older latest for: ${pending.map(({ name }) => name).join(', ')}`
  );
};

/**
 * Starts every deploy hook without the build cache, so each install resolves
 * `latest` again instead of reusing cached dependencies.
 */
export const triggerDeployHooks = (
  hooks: DeployHook[],
  fetchRequest: FetchRequest = fetch
): Promise<DeployHookResult[]> =>
  mapConcurrent(hooks, async ({ name, url }) => {
    const hookUrl = new URL(url);
    hookUrl.searchParams.set('buildCache', 'false');
    try {
      const response = await fetchRequest(hookUrl.toString(), {
        method: 'POST',
        signal: AbortSignal.timeout(30_000),
      });
      if (!response.ok) {
        await response.body?.cancel();
        return { name, succeeded: false, detail: `HTTP ${response.status}` };
      }
      const body = (await response.json().catch(() => ({}))) as {
        job?: { id?: string; state?: string };
      };
      return {
        name,
        succeeded: true,
        detail:
          `job ${body.job?.id ?? 'unknown'} ${body.job?.state ?? ''}`.trim(),
      };
    } catch (error) {
      return {
        name,
        succeeded: false,
        detail: error instanceof Error ? error.message : 'request failed',
      };
    }
  });

type DeployTemplateAppsOptions = {
  hooks: DeployHook[];
  version: string;
  getPackages: () => PackageVersion[];
  fetchRequest?: FetchRequest;
} & Omit<WaitForLatestOptions, 'packages'>;

/**
 * Redeploys the template apps, which install `latest` without a lockfile,
 * once npm serves the release under `latest`.
 */
export const deployTemplateApps = async ({
  hooks,
  version,
  getPackages,
  fetchRequest,
  ...waitOptions
}: DeployTemplateAppsOptions): Promise<DeployHookResult[]> => {
  if (hooks.length === 0) {
    console.log(
      '::warning::TEMPLATE_DEPLOY_HOOKS is empty: no template app was deployed'
    );
    return [];
  }
  const tag = getDistTagFromVersion(version);
  if (tag !== 'latest') {
    console.log(
      `⏭️ ${version} is published under "${tag}" and templates install "latest": skipping`
    );
    return [];
  }

  await waitForLatest({ packages: getPackages(), ...waitOptions });

  const results = await triggerDeployHooks(hooks, fetchRequest);
  for (const { name, succeeded, detail } of results) {
    console.log(`${succeeded ? '🚀' : '❌'} ${name}: ${detail}`);
  }
  return results;
};

/** Markdown job summary. Hook URLs are never included. */
export const formatDeploySummary = (
  version: string,
  results: DeployHookResult[]
) =>
  [
    `### Template apps redeployed for ${version}`,
    '',
    '| Template | Result |',
    '| --- | --- |',
    ...results.map(
      ({ name, succeeded, detail }) =>
        `| ${name} | ${succeeded ? '✅' : '❌'} ${detail} |`
    ),
    '',
  ].join('\n');

if (import.meta.main) {
  const hooks = parseDeployHooks(process.env.TEMPLATE_DEPLOY_HOOKS);
  if (process.env.GITHUB_ACTIONS) {
    for (const { url } of hooks) console.log(`::add-mask::${url}`);
  }

  const { version } = readWorkspacePackage();
  const results = await deployTemplateApps({
    hooks,
    version,
    getPackages: () => {
      const packages = getPublishedPackages(process.env.RELEASE_TURBO_PATH);
      validateReleaseVersions(packages, version);
      return packages;
    },
  });

  if (process.env.GITHUB_STEP_SUMMARY && results.length > 0) {
    appendFileSync(
      process.env.GITHUB_STEP_SUMMARY,
      formatDeploySummary(version, results)
    );
  }
  const failed = results.filter(({ succeeded }) => !succeeded);
  if (failed.length > 0) {
    throw new Error(
      `Deploy hooks failed for: ${failed.map(({ name }) => name).join(', ')}`
    );
  }
}
