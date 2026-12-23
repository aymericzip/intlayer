import { beforeEach, describe, expect, it, vi } from 'bun:test';
import type { Project, RepositoryProvider } from '@/types/project.types';

const mocks = vi.hoisted(() => ({
  getProviderToken: vi.fn(),
  getGitRepositoryClient: vi.fn(),
  readFile: vi.fn(),
}));

vi.mock('@logger', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));
vi.mock('@services/ci.service', () => ({
  getProviderToken: mocks.getProviderToken,
}));
vi.mock('@services/sourceSync/gitRepository', () => ({
  getGitRepositoryClient: mocks.getGitRepositoryClient,
}));

const { createComponentContextLoader } =
  await import('./componentContext.service');

const createProject = (
  provider: RepositoryProvider = 'github',
  webhooks?: Project['webhooks']
): Project =>
  ({
    id: 'project-id',
    repository: {
      provider,
      branch: 'develop',
      configFilePath: 'apps/web/intlayer.config.ts',
    },
    webhooks,
  }) as unknown as Project;

const dictionary = { componentFilePath: 'src/Header.tsx' };

describe('createComponentContextLoader', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getProviderToken.mockResolvedValue('token');
    mocks.getGitRepositoryClient.mockReturnValue({ readFile: mocks.readFile });
    mocks.readFile.mockResolvedValue(
      `const key = "sk_live_${'a1B2'.repeat(6)}";\n<h1 className="flex p-4">Hi</h1>;`
    );
  });

  it.each<RepositoryProvider>([
    'github',
    'gitlab',
    'bitbucket',
    'codeberg',
    'gitee',
  ])('reads the cleaned component from %s', async (provider) => {
    const project = createProject(provider);
    const context = await createComponentContextLoader(
      project,
      'user-id'
    )(dictionary);

    expect(mocks.getGitRepositoryClient).toHaveBeenCalledWith(
      project.repository,
      'token'
    );
    expect(mocks.readFile).toHaveBeenCalledWith(
      'apps/web/src/Header.tsx',
      'develop'
    );
    expect(context).toEqual({
      filePath: 'src/Header.tsx',
      sourceCode: 'const key = "[REDACTED]";\n<h1>Hi</h1>;',
    });
  });

  it('fetches a component once', async () => {
    const loadComponentContext = createComponentContextLoader(createProject());
    await Promise.all([
      loadComponentContext(dictionary),
      loadComponentContext(dictionary),
    ]);

    expect(mocks.readFile).toHaveBeenCalledTimes(1);
    expect(mocks.getProviderToken).toHaveBeenCalledTimes(1);
  });

  it.each(['.env', 'secrets.json', '../../../Header.tsx'])(
    'never reads %s',
    async (componentFilePath) => {
      const loadComponentContext =
        createComponentContextLoader(createProject());

      await expect(
        loadComponentContext({ componentFilePath })
      ).resolves.toBeUndefined();
      expect(mocks.readFile).not.toHaveBeenCalled();
    }
  );

  it('reads nothing when disabled, or without component or repository', async () => {
    const results = await Promise.all([
      createComponentContextLoader(
        createProject('github', { includeComponentContext: false })
      )(dictionary),
      createComponentContextLoader(createProject())({}),
      createComponentContextLoader({ id: 'project-id' } as unknown as Project)(
        dictionary
      ),
    ]);

    expect(results).toEqual([undefined, undefined, undefined]);
    expect(mocks.getProviderToken).not.toHaveBeenCalled();
  });

  it('translates without context when the repository is unreachable', async () => {
    mocks.readFile.mockRejectedValue(new Error('rate limited'));
    await expect(
      createComponentContextLoader(createProject())(dictionary)
    ).resolves.toBeUndefined();

    mocks.getProviderToken.mockResolvedValue(null);
    await expect(
      createComponentContextLoader(createProject())(dictionary)
    ).resolves.toBeUndefined();
  });
});
