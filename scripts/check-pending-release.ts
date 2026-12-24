#!/usr/bin/env bun

/**
 * Reports whether the current version still has to be published, e.g. after a
 * failed release, whatever the commits pushed since. Promotion to `latest` is
 * ignored: a release waiting on `staging` is not published again.
 *
 * Usage: bun scripts/check-pending-release.ts
 */

import { appendFileSync } from 'node:fs';
import {
  getPublishedPackages,
  isVersionMissing,
  mapConcurrent,
  readWorkspacePackage,
} from './npm-release-utils.ts';

const { version } = readWorkspacePackage();
const packages = getPublishedPackages(process.env.RELEASE_TURBO_PATH);
const missingStatuses = await mapConcurrent(packages, (workspace) =>
  isVersionMissing(workspace)
);
const missingPackages = packages.filter((_, index) => missingStatuses[index]);

console.log(
  missingPackages.length > 0
    ? `Release ${version} is missing on npm for: ${missingPackages.map(({ name }) => name).join(', ')}`
    : `Release ${version} is already on npm.`
);

if (process.env.GITHUB_OUTPUT) {
  appendFileSync(
    process.env.GITHUB_OUTPUT,
    `changed=${missingPackages.length > 0}\n`
  );
}
