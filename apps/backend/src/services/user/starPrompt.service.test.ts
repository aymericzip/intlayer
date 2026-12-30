import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import type { Session } from '@/types/session.types';

const dictionaryExistsMock = vi.fn();
const updateOneMock = vi.fn();
const getGitHubTokenFromUserMock = vi.fn();
const isRepositoryStarredMock = vi.fn();
const isSelfHostedMock = vi.fn();

vi.mock('@schemas/dictionary.schema', () => ({
  DictionaryModel: { exists: dictionaryExistsMock },
}));
vi.mock('@schemas/user.schema', () => ({
  UserModel: { updateOne: updateOneMock },
}));
vi.mock('@services/github.service', () => ({
  getGitHubTokenFromUser: getGitHubTokenFromUserMock,
  isRepositoryStarred: isRepositoryStarredMock,
}));
vi.mock('@utils/isSelfHosted', () => ({ isSelfHosted: isSelfHostedMock }));

const { shouldShowStarPrompt, STAR_PROMPT_INTERVAL_MS } =
  await import('./starPrompt.service');

const userId = '0123456789abcdef01234567';

const createSession = (
  user: object = {},
  overrides: object = {}
): Parameters<typeof shouldShowStarPrompt>[0] =>
  ({
    user: { id: userId, ...user },
    organization: { plan: { type: 'FREE', status: 'active' } },
    project: { id: 'aaaaaaaaaaaaaaaaaaaaaaaa' },
    ...overrides,
  }) as unknown as Session;

const premiumOrganization = {
  organization: { plan: { type: 'PREMIUM', status: 'active' } },
};

beforeEach(() => {
  dictionaryExistsMock.mockResolvedValue({ _id: 'dictionary' });
  getGitHubTokenFromUserMock.mockResolvedValue(null);
  isRepositoryStarredMock.mockResolvedValue(false);
  isSelfHostedMock.mockReturnValue(false);
});

afterEach(() => {
  vi.clearAllMocks();
});

describe('shouldShowStarPrompt', () => {
  it('asks a free user whose project has its first dictionary', async () => {
    expect(await shouldShowStarPrompt(createSession())).toBe(true);
  });

  it('waits for a dictionary that is not a generated sample', async () => {
    dictionaryExistsMock.mockResolvedValue(null);

    expect(await shouldShowStarPrompt(createSession())).toBe(false);
    expect(dictionaryExistsMock).toHaveBeenCalledWith(
      expect.objectContaining({ key: { $nin: ['demo-page', 'demo-common'] } })
    );
  });

  it('asks paid organizations on self-hosted instances only', async () => {
    const session = createSession({}, premiumOrganization);

    expect(await shouldShowStarPrompt(session)).toBe(false);

    isSelfHostedMock.mockReturnValue(true);
    expect(await shouldShowStarPrompt(session)).toBe(true);
  });

  it('never asks the demo account, nor without a project', async () => {
    expect(
      await shouldShowStarPrompt(createSession({}, { isDemo: true }))
    ).toBe(false);
    expect(
      await shouldShowStarPrompt(createSession({}, { project: null }))
    ).toBe(false);
  });

  it('comes back three months after a dismissal', async () => {
    const getSessionDismissedSince = (elapsedTime: number) =>
      createSession({
        starPrompt: {
          answer: 'dismissed',
          answeredAt: new Date(Date.now() - elapsedTime),
        },
      });

    expect(
      await shouldShowStarPrompt(
        getSessionDismissedSince(STAR_PROMPT_INTERVAL_MS - 60_000)
      )
    ).toBe(false);
    expect(
      await shouldShowStarPrompt(
        getSessionDismissedSince(STAR_PROMPT_INTERVAL_MS + 60_000)
      )
    ).toBe(true);
  });

  it('never comes back after a confirmed star', async () => {
    const session = createSession({
      starPrompt: { answer: 'starred', answeredAt: new Date(0) },
    });

    expect(await shouldShowStarPrompt(session)).toBe(false);
  });

  it('remembers a star found on the linked GitHub account', async () => {
    getGitHubTokenFromUserMock.mockResolvedValue('token');
    isRepositoryStarredMock.mockResolvedValue(true);

    expect(await shouldShowStarPrompt(createSession())).toBe(false);
    expect(updateOneMock).toHaveBeenCalledWith(
      { _id: userId },
      {
        $set: {
          starPrompt: { answer: 'starred', answeredAt: expect.any(Date) },
        },
      }
    );
  });

  it('comes back at once after a click without a star', async () => {
    getGitHubTokenFromUserMock.mockResolvedValue('token');
    const session = createSession({
      starPrompt: { answer: 'clicked', answeredAt: new Date() },
    });

    expect(await shouldShowStarPrompt(session)).toBe(true);

    isRepositoryStarredMock.mockResolvedValue(true);
    expect(await shouldShowStarPrompt(session)).toBe(false);
    expect(updateOneMock).toHaveBeenCalledTimes(1);
  });

  it('trusts a click for three months when the star is unknown', async () => {
    const getSessionClickedSince = (elapsedTime: number) =>
      createSession({
        starPrompt: {
          answer: 'clicked',
          answeredAt: new Date(Date.now() - elapsedTime),
        },
      });

    expect(await shouldShowStarPrompt(getSessionClickedSince(0))).toBe(false);
    expect(
      await shouldShowStarPrompt(
        getSessionClickedSince(STAR_PROMPT_INTERVAL_MS + 60_000)
      )
    ).toBe(true);

    // Linked account, but GitHub does not answer
    getGitHubTokenFromUserMock.mockResolvedValue('token');
    isRepositoryStarredMock.mockResolvedValue(null);
    expect(await shouldShowStarPrompt(getSessionClickedSince(0))).toBe(false);
    expect(updateOneMock).not.toHaveBeenCalled();
  });

  it('asks when the linked GitHub account has no star', async () => {
    getGitHubTokenFromUserMock.mockResolvedValue('token');

    expect(await shouldShowStarPrompt(createSession())).toBe(true);
    expect(updateOneMock).not.toHaveBeenCalled();
  });
});
