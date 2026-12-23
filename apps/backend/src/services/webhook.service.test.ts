import { describe, expect, it, vi } from 'bun:test';
import type { Project } from '@/types/project.types';

const dispatchCodebergWorkflow = vi.fn();
const getProviderToken = vi.fn(async () => 'repository-token');

vi.mock('@logger', () => ({ logger: { info: vi.fn(), error: vi.fn() } }));
vi.mock('@services/codeberg.service', () => ({ dispatchCodebergWorkflow }));
vi.mock('@services/ci.service', () => ({ getProviderToken }));

const { triggerAll } = await import('./webhook.service');

describe('triggerAll', () => {
  it('runs the pipeline with the token of the repository', async () => {
    const repository = {
      provider: 'codeberg',
      owner: 'owner',
      repository: 'website',
    };

    await expect(
      triggerAll({
        id: 'project',
        repository,
        webhooks: { autoTriggerBuilds: true },
        // Always empty: the tokens of the access keys are stored elsewhere
        oAuth2Access: [{ accessToken: [] }],
      } as unknown as Project)
    ).resolves.toEqual([{ target: 'codeberg', success: true }]);

    expect(getProviderToken).toHaveBeenCalledWith('project', repository);
    expect(dispatchCodebergWorkflow).toHaveBeenCalledWith(
      'repository-token',
      'owner',
      'website',
      'main'
    );
  });
});
