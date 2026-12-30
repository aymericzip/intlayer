import { beforeEach, describe, expect, it, vi } from 'bun:test';

const build = vi.fn();
const fill = vi.fn();
const getConfiguration = vi.fn(
  (options?: { baseDir?: string }): { ai: { model: string } } => ({
    ai: { model: `model of ${options?.baseDir ?? 'the working directory'}` },
  })
);

vi.mock('./build', () => ({ build }));
vi.mock('./fill/fill', () => ({ fill }));
vi.mock('@intlayer/config/node', () => ({
  getConfiguration,
  pauseConfigurationValidation: vi.fn(),
}));

const { createProgram } = await import('./cli');

const run = (...commandArguments: string[]) =>
  createProgram().parseAsync(['node', 'intlayer', ...commandArguments]);

describe('command options', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('disables the cache with --no-cache only', async () => {
    await run('build', '--no-cache');
    expect(build.mock.calls[0]?.[0].configOptions).toEqual({ cache: false });

    await run('build');
    expect(build.mock.calls[1]?.[0].configOptions?.cache).toBeUndefined();
  });

  it('reads the AI options of the project given by --base-dir', async () => {
    await run('fill', '--base-dir', '/apps/web');

    expect(fill.mock.calls[0]?.[0].aiOptions).toEqual({
      model: 'model of /apps/web',
    });
  });

  it('turns the memory and the journal of the fill off on demand', async () => {
    await run('fill');
    expect(fill.mock.calls[0]?.[0]).toMatchObject({
      memory: true,
      journal: true,
    });

    await run('fill', '--no-memory', '--no-journal');
    expect(fill.mock.calls[1]?.[0]).toMatchObject({
      memory: false,
      journal: false,
    });
  });

  it('drops the configured model when --provider switches to a coding agent', async () => {
    await run('fill', '--provider', 'claude-code');
    expect(fill.mock.calls[0]?.[0].aiOptions).toEqual({
      provider: 'claude-code',
    });

    await run('fill', '--provider', 'claude-code', '--model', 'sonnet');
    expect(fill.mock.calls[1]?.[0].aiOptions).toEqual({
      provider: 'claude-code',
      model: 'sonnet',
    });
  });
});
