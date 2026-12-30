import { DictionaryModel } from '@schemas/dictionary.schema';
import { UserModel } from '@schemas/user.schema';
import * as githubService from '@services/github.service';
import { DEMO_DICTIONARY_KEYS } from '@utils/demoDictionaries';
import { isSelfHosted } from '@utils/isSelfHosted';
import type { Session } from '@/types/session.types';
import type { StarPromptState, User } from '@/types/user.types';

const INTLAYER_REPOSITORY = { owner: 'aymericzip', name: 'intlayer' } as const;

/** Time before a dismissed prompt is shown again: three months. */
export const STAR_PROMPT_INTERVAL_MS = 90 * 24 * 60 * 60 * 1000;

/** Whether it is too early to ask again after an answer. */
const isRecentAnswer = ({ answeredAt }: StarPromptState): boolean =>
  Date.now() - new Date(answeredAt).getTime() < STAR_PROMPT_INTERVAL_MS;

/** Whether the project holds a dictionary besides the generated samples. */
const hasOwnDictionary = async (
  projectId: NonNullable<Session['project']>['id']
): Promise<boolean> => {
  const dictionary = await DictionaryModel.exists({
    projectIds: projectId,
    key: { $nin: DEMO_DICTIONARY_KEYS },
  });

  return dictionary !== null;
};

/**
 * Remembers the answer of a user to the star prompt.
 *
 * @param userId - Id of the user.
 * @param answer - `starred` is final and set only once GitHub confirmed it.
 */
export const saveStarPromptAnswer = async (
  userId: User['id'],
  answer: StarPromptState['answer']
): Promise<void> => {
  await UserModel.updateOne(
    { _id: userId },
    { $set: { starPrompt: { answer, answeredAt: new Date() } } }
  );
};

/**
 * Whether the user starred Intlayer, read from their linked GitHub account.
 *
 * @returns `null` without a linked account, or when GitHub cannot tell.
 */
const hasStarredIntlayer = async (
  userId: User['id']
): Promise<boolean | null> => {
  const accessToken = await githubService.getGitHubTokenFromUser(
    String(userId)
  );

  if (!accessToken) return null;

  return await githubService.isRepositoryStarred(
    accessToken,
    INTLAYER_REPOSITORY.owner,
    INTLAYER_REPOSITORY.name
  );
};

/**
 * Whether to ask the user to star Intlayer on GitHub: on a self-hosted
 * instance or a free plan, once the project has its first own dictionary, and
 * unless they dismissed it lately or already starred it.
 *
 * A click is not a star: GitHub is asked, and the prompt comes back when the
 * star is missing. Without a linked GitHub account the click is trusted, for
 * as long as a dismissal.
 *
 * @param session - Session of the user.
 */
export const shouldShowStarPrompt = async ({
  user,
  organization,
  project,
  isDemo,
}: Pick<
  Session,
  'user' | 'organization' | 'project' | 'isDemo'
>): Promise<boolean> => {
  const { starPrompt } = user;

  if (isDemo || !project || starPrompt?.answer === 'starred') return false;

  if (starPrompt?.answer === 'dismissed' && isRecentAnswer(starPrompt)) {
    return false;
  }

  const plan = organization?.plan;
  const isPaidPlan = plan?.status === 'active' && plan.type !== 'FREE';

  if (isPaidPlan && !isSelfHosted()) return false;

  if (!(await hasOwnDictionary(project.id))) return false;

  const isStarred = await hasStarredIntlayer(user.id);

  if (isStarred) {
    // Saved so that GitHub is not asked again
    await saveStarPromptAnswer(user.id, 'starred');
    return false;
  }

  const isUnverifiedClick = isStarred === null && starPrompt !== undefined;

  return !(isUnverifiedClick && isRecentAnswer(starPrompt));
};
