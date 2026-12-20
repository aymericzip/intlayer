import { describe, expect, it } from 'bun:test';
import { extractComparedNames } from './update-repository-stats.ts';

describe('extractComparedNames', () => {
  it('lists the names of every comparison tag, whatever its attribute order', () => {
    const markdown = [
      '<NpmDownloads packages="intlayer, next-intl" period="last-6-months" />',
      'Some text',
      '<GithubCommits repositories="aymericzip/intlayer,amannn/next-intl" />',
      '<NpmDownloads period="last-week" packages="@lingui/core" />',
    ].join('\n');

    expect(extractComparedNames(markdown)).toEqual({
      packageNames: ['intlayer', 'next-intl', '@lingui/core'],
      repositories: ['aymericzip/intlayer', 'amannn/next-intl'],
    });
  });

  it('ignores other tags and docs without comparison', () => {
    expect(
      extractComparedNames('<I18nBenchmark packages="next-intl" />\n# Title')
    ).toEqual({ packageNames: [], repositories: [] });
  });
});
