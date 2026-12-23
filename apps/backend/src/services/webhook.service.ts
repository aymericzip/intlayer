import { createHmac } from 'node:crypto';
import { logger } from '@logger';
import { Octokit } from '@octokit/rest';
import { getProviderToken } from '@services/ci.service';
import { dispatchCodebergWorkflow } from '@services/codeberg.service';
import { fetchPublicHttpUrl } from '@utils/isPublicUrl';
import type { Project } from '@/types/project.types';

export type TriggerResult = {
  target: string;
  success: boolean;
  message?: string;
};

export type TriggerAllOptions = {
  /**
   * Skip the git provider pipeline, e.g. when the change is about to be
   * committed to the repository, which runs the pipeline anyway
   */
  skipGitPipeline?: boolean;
};

/**
 * Main entry point to trigger all configured CI pipelines for a project
 */
export const triggerAll = async (
  project: Project,
  { skipGitPipeline = false }: TriggerAllOptions = {}
): Promise<TriggerResult[]> => {
  const results: TriggerResult[] = [];

  // Trigger Git Provider Pipeline (if configured)
  if (
    !skipGitPipeline &&
    project.repository &&
    project.webhooks?.autoTriggerBuilds
  ) {
    try {
      await triggerGitPipeline(project);
      results.push({
        target: project.repository.provider,
        success: true,
      });
    } catch (error: any) {
      logger.error(`Failed to trigger ${project.repository.provider}`, error);
      results.push({
        target: project.repository.provider,
        success: false,
        message: error.message || String(error),
      });
    }
  }

  // Trigger Generic Webhooks (Vercel, etc.) — run in parallel to avoid timeouts
  const webhooks = (project.webhooks?.webhooks || []).filter(
    (hook) => hook.enabled
  );

  const webhookResults = await Promise.allSettled(
    webhooks.map((hook) => triggerGenericWebhook(hook))
  );

  webhooks.forEach((hook, i) => {
    const outcome = webhookResults[i];
    if (outcome.status === 'fulfilled') {
      results.push({ target: hook.name, success: true });
    } else {
      const error = outcome.reason as Error;
      logger.error(`Failed to trigger webhook ${hook.name}`, error);
      results.push({
        target: hook.name,
        success: false,
        message: error.message || String(error),
      });
    }
  });

  return results;
};

/**
 * Triggers a single webhook by index
 */
export const triggerSingleWebhook = async (
  project: Project,
  webhookIndex: number
): Promise<TriggerResult> => {
  const webhooks = project.webhooks?.webhooks || [];

  if (webhookIndex < 0 || webhookIndex >= webhooks.length) {
    throw new Error(`Webhook index ${webhookIndex} is out of range`);
  }

  const hook = webhooks[webhookIndex];

  if (!hook.enabled) {
    throw new Error(`Webhook "${hook.name}" is disabled`);
  }

  try {
    await triggerGenericWebhook(hook);
    return { target: hook.name, success: true };
  } catch (error: any) {
    logger.error(`Failed to trigger webhook ${hook.name}`, error);
    return {
      target: hook.name,
      success: false,
      message: error.message || String(error),
    };
  }
};

// Internal Helper Functions (equivalent to private static methods)

const triggerGitPipeline = async (project: Project) => {
  const { repository } = project;

  if (!repository) throw new Error('No repository configured');

  const token = await getProviderToken(project.id, repository);

  if (!token) throw new Error('No repository token found');

  const { provider } = repository;

  switch (provider) {
    case 'github':
      return triggerGithub(repository, token);
    case 'gitlab':
      return triggerGitlab(repository, token);
    case 'bitbucket':
      return triggerBitbucket(repository, token);
    case 'codeberg':
      return dispatchCodebergWorkflow(
        token,
        repository.owner,
        repository.repository,
        repository.branch || 'main'
      );
    case 'gitee':
      throw new Error(
        'Gitee does not expose an API to trigger pipelines. Run the Intlayer pipeline from Gitee Go.'
      );
    default:
      throw new Error(`Unknown provider: ${provider as string}`);
  }
};

const triggerGithub = async (repo: any, token: string) => {
  const octokit = new Octokit({
    auth: token,
    headers: {
      'X-GitHub-Api-Version': '2026-03-10',
    },
  });

  // Triggers a 'repository_dispatch' event
  // Workflow must listen to: types: [intlayer_cms_update]
  await octokit.repos.createDispatchEvent({
    owner: repo.owner,
    repo: repo.repository,
    event_type: 'intlayer_cms_update',
    client_payload: {
      timestamp: new Date().toISOString(),
      source: 'intlayer-cms',
    },
    headers: {
      'X-GitHub-Api-Version': '2026-03-10',
    },
  });

  logger.info(
    `Successfully triggered GitHub Action for ${repo.owner}/${repo.repository}`
  );
};

// GitLab
const triggerGitlab = async (repo: any, token: string) => {
  // GitLab needs Project ID (int) or URL-encoded path "owner/repo"
  const projectId = encodeURIComponent(`${repo.owner}/${repo.repository}`);
  const branch = repo.branch || 'main';
  const baseUrl = repo.instanceUrl || 'https://gitlab.com';

  const url = `${baseUrl}/api/v4/projects/${projectId}/trigger/pipeline`;

  const formData = new FormData();
  formData.append('token', token); // Or a specific trigger token if stored separately
  formData.append('ref', branch);
  formData.append('variables[INTLAYER_UPDATE]', 'true');

  const res = await fetchPublicHttpUrl(url, { method: 'POST', body: formData });
  if (!res.ok) {
    // The body stays in the logs: the instance URL is user-chosen
    logger.error(`GitLab pipeline trigger failed: ${await res.text()}`);
    throw new Error(`GitLab error: ${res.status}`);
  }

  logger.info(
    `Successfully triggered GitLab pipeline for ${repo.owner}/${repo.repository}`
  );
};

// Bitbucket
const triggerBitbucket = async (repo: any, token: string) => {
  const workspace = repo.workspace || repo.owner; // Bitbucket uses 'workspace'
  const branch = repo.branch || 'main';
  const url = `https://api.bitbucket.org/2.0/repositories/${workspace}/${repo.repository}/pipelines/`;

  const body = {
    target: {
      ref_type: 'branch',
      type: 'pipeline_ref_target',
      ref_name: branch,
      // Optional: Target a custom pipeline for security
      // selector: { type: 'custom', pattern: 'intlayer-update' }
    },
    variables: [{ key: 'INTLAYER_UPDATE', value: 'true', secured: false }],
  };

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Bitbucket error: ${res.status} - ${errorText}`);
  }

  logger.info(
    `Successfully triggered Bitbucket pipeline for ${workspace}/${repo.repository}`
  );
};

// Generic Webhook
const triggerGenericWebhook = async (hook: any) => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  // Add secret signature if provided (for webhook verification)
  if (hook.secret) {
    // Simple HMAC-SHA256 signature (can be enhanced)
    const payload = JSON.stringify({ event: 'intlayer_cms_update' });
    const signature = createHmac('sha256', hook.secret)
      .update(payload)
      .digest('hex');
    headers['X-Intlayer-Signature'] = signature;
  }

  const res = await fetchPublicHttpUrl(hook.url, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      event: 'intlayer_cms_update',
      timestamp: new Date().toISOString(),
    }),
  });

  if (!res.ok) {
    // The body stays in the logs: returning it would let the caller read
    // whatever the webhook URL serves
    logger.error(`Webhook ${hook.name} failed: ${await res.text()}`);
    throw new Error(`Webhook ${hook.name} failed: ${res.status}`);
  }

  logger.info(`Successfully triggered webhook: ${hook.name}`);
};
