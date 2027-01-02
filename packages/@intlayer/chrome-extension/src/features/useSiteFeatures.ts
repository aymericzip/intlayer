import type { SiteScope } from '@intlayer/api/siteFeatures';
import type { SiteProject } from '@intlayer/backend-contract/siteFeatures';
import { useEffect, useState } from 'preact/hooks';
import type { PageDetectionResult } from '../detector/types';
import { getStudioAPI } from './studioAPI';

type SiteProjectsState =
  | { step: 'idle' | 'loading' | 'failed' }
  | { step: 'ready'; projects: SiteProject[] };

export type SiteFeaturesState = {
  state: SiteProjectsState;
  retry: () => void;
  project: SiteProject | null;
  selectProject: (projectId: string) => void;
  /** Selected project and environment, `null` without a project. */
  scope: SiteScope | null;
  selectEnvironment: (environmentId: string | null) => void;
  /** The access key of the site belongs to none of the projects found. */
  isOtherProject: boolean;
  flagTarget: FlagTarget;
  setFlagTarget: (target: FlagTarget) => void;
};

/** Who gets the flags changed from the panel. */
export type FlagTarget = 'tab' | 'everyone';

/** Access keys of a site, kept while its next page is analyzed. */
type SiteAccessKeys = { origin: string; clientIds: string };

/**
 * Projects of the signed-in user covering the inspected site, and what is
 * selected among them. Used above the detection of the page, which starts over
 * on each navigation.
 *
 * @param pageOrigin - Origin of the inspected site.
 * @param detection - What was found on the page, `null` while analyzing it.
 * @param backendUrl - Origin of the backend of the Studio instance.
 * @param accountEmail - Signed-in user, `undefined` when signed out.
 */
export const useSiteFeatures = (
  pageOrigin: string | null,
  detection: PageDetectionResult | null,
  backendUrl: string,
  accountEmail: string | undefined
): SiteFeaturesState => {
  const [state, setState] = useState<SiteProjectsState>({ step: 'idle' });
  const [attempt, setAttempt] = useState(0);
  const [projectId, setProjectId] = useState<string | null>(null);
  const [environmentId, setEnvironmentId] = useState<string | null>();
  const [flagTarget, setFlagTarget] = useState<FlagTarget>('everyone');
  const [siteAccessKeys, setSiteAccessKeys] = useState<SiteAccessKeys | null>(
    null
  );

  useEffect(() => {
    // Nothing is asked to Studio about the sites built without Intlayer
    const isIntlayerSite = detection?.technologies.some(
      ({ id }) => id === 'intlayer'
    );
    if (!detection || !isIntlayerSite) return;

    const { origin } = new URL(detection.url);
    const clientIds = [...detection.accessKeys].sort().join(',');

    setSiteAccessKeys((current) =>
      // A page can load the configuration later than another one
      current?.origin === origin &&
      (!clientIds || current.clientIds === clientIds)
        ? current
        : { origin, clientIds }
    );
  }, [detection]);

  // `null` until Intlayer is found on the page
  const clientIds =
    siteAccessKeys?.origin === pageOrigin ? siteAccessKeys.clientIds : null;

  useEffect(() => {
    setState({ step: 'idle' });
    setProjectId(null);
    setEnvironmentId(undefined);
    setFlagTarget('everyone');

    if (!pageOrigin || !accountEmail || clientIds === null) return;

    const abortController = new AbortController();
    const { signal } = abortController;
    setState({ step: 'loading' });

    getStudioAPI(backendUrl)
      // The path and query of the page stay in the browser
      .getSiteProjects(
        {
          url: pageOrigin,
          clientIds: clientIds ? clientIds.split(',') : [],
        },
        { signal }
      )
      .then(({ data }) => {
        if (!signal.aborted) setState({ step: 'ready', projects: data ?? [] });
      })
      .catch(() => {
        if (!signal.aborted) setState({ step: 'failed' });
      });

    return () => abortController.abort();
  }, [pageOrigin, clientIds, backendUrl, accountEmail, attempt]);

  const projects = state.step === 'ready' ? state.projects : [];
  const project =
    projects.find(({ id }) => id === projectId) ?? projects[0] ?? null;

  return {
    state,
    retry: () => setAttempt((current) => current + 1),
    project,
    selectProject: (nextProjectId) => {
      setProjectId(nextProjectId);
      setEnvironmentId(undefined);
    },
    scope: project && {
      projectId: project.id,
      environmentId:
        environmentId === undefined
          ? (project.environments[0]?.id ?? null)
          : environmentId,
    },
    selectEnvironment: setEnvironmentId,
    // Left out by the backends that do not compare the keys yet
    isOtherProject: Boolean(clientIds) && project?.ownsAccessKey === false,
    flagTarget,
    setFlagTarget,
  };
};
