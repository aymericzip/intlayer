import { describe, expect, it } from 'bun:test';
import { spawnSync } from 'node:child_process';
import { CI_PROVIDERS, getCIPipelines } from './ciPipelines';
import type { CIPipelineOptions } from './ciScripts';
import type { PackageManager } from './packageManager';

const PACKAGE_MANAGERS: PackageManager[] = ['npm', 'yarn', 'pnpm', 'bun'];
const OPTIONS: CIPipelineOptions[] = [
  {},
  { isMonorepo: true },
  { workingDirectory: 'apps/web' },
];

/** Every shell command of a parsed pipeline (`run` steps, `script` items). */
const collectCommands = (node: unknown): string[] => {
  if (Array.isArray(node)) return node.flatMap(collectCommands);
  if (typeof node !== 'object' || node === null) return [];

  return Object.entries(node).flatMap(([key, value]) => {
    if (key === 'run' && typeof value === 'string') return [value];
    if (key === 'script') return value as string[];
    return collectCommands(value);
  });
};

describe.each([...CI_PROVIDERS])('%s pipelines', (provider) => {
  const getCommands = (
    packageManager: PackageManager,
    options?: CIPipelineOptions
  ): string[] =>
    getCIPipelines(provider, packageManager, options).flatMap(({ content }) =>
      collectCommands(Bun.YAML.parse(content))
    );

  it('are valid YAML made of valid shell commands', () => {
    for (const packageManager of PACKAGE_MANAGERS) {
      for (const options of OPTIONS) {
        const commands = getCommands(packageManager, options);

        expect(commands.length).toBeGreaterThan(0);

        for (const command of commands) {
          expect(typeof command).toBe('string');
          expect(spawnSync('sh', ['-n', '-c', command]).status).toBe(0);
        }
      }
    }
  });

  it('build, fill, push and test', () => {
    const script = getCommands('pnpm').join('\n');

    expect(script).toContain('pnpm install --frozen-lockfile');
    expect(script).toContain('pnpm exec intlayer build --ci');
    expect(script).toContain('pnpm exec intlayer fill --ci --git-diff');
    expect(script).toContain('git push');
    expect(script).toContain('pnpm exec intlayer test --ci');
  });

  it('only pass the AI flags with an AI key', () => {
    const fillCommand = getCommands('npm')
      .flatMap((command) => command.split('\n'))
      .find((line) => line.includes('intlayer fill'))
      ?.trim()
      .replace('npx intlayer', 'printf "[%s]"');

    const run = (environment: Record<string, string>): string =>
      spawnSync('sh', ['-c', fillCommand ?? ''], {
        env: { PATH: process.env.PATH, ...environment },
        encoding: 'utf8',
      }).stdout;

    expect(
      run({ AI_API_KEY: 'key', AI_PROVIDER: 'openai', AI_MODEL: 'model' })
    ).toContain('[--provider][openai][--model][model][--api-key][key]');
    expect(run({ AI_PROVIDER: 'openai' })).not.toContain('--provider');
  });
});
