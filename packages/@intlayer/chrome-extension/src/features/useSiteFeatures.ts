import type { SiteScope } from '@intlayer/api/siteFeatures';
import type {
  SiteFeature,
  SiteProject,
} from '@intlayer/backend-contract/siteFeatures';
import { useEffect, useState } from 'preact/hooks';
import { getStudioAPI } from './studioAPI';

type SiteProjectsState =
  | { step: 'idle' | 'loading' | 'failed' }
  | { step: 'ready'; projects: SiteProject[] };

export type SiteFeaturesState = {
  /** Whether the user asked to test the features. */
  isOpen: boolean;
  open: () => void;
  state: SiteProjectsState;
  retry: () => void;
  project: SiteProject | null;
  selectProject: (projectId: string) => void;
  /** Selected project and environment, `null` without a project. */
  scope: SiteScope | null;
  selectEnvironment: (environmentId: string | null) => void;
  /** Features whose list stays open when the page reloads. */
  openedFeatures: ReadonlySet<SiteFeature>;
  openFeature: (feature: SiteFeature) => void;
};

/**
 * Projects of the signed-in user covering the inspected site, and what is
 * selected among them. Used above the detection of the page, which starts over
 * on each navigation.
 *
 * @param pageOrigin - Origin of the inspected site.
 * @param backendUrl - Origin of the backend of the Studio instance.
 * @param accountEmail - Signed-in user, `undefined` when signed out.
 */
export const useSiteFeatures = (
  pageOrigin: string | null,
  backendUrl: string,
  accountEmail: string | undefined
): SiteFeaturesState => {
  const [isOpen, setIsOpen] = useState(false);
  const [state, setState] = useState<SiteProjectsState>({ step: 'idle' });
  const [attempt, setAttempt] = useState(0);
  const [projectId, setProjectId] = useState<string | null>(null);
  const [environmentId, setEnvironmentId] = useState<string | null>();
  const [openedFeatures, setOpenedFeatures] = useState<
    ReadonlySet<SiteFeature>
  >(new Set());

  useEffect(() => {
    setState({ step: 'idle' });
    setProjectId(null);
    setEnvironmentId(undefined);
    setOpenedFeatures(new Set());

    if (!isOpen || !pageOrigin || !accountEmail) return;

    const abortController = new AbortController();
    const { signal } = abortController;
    setState({ step: 'loading' });

    getStudioAPI(backendUrl)
      // The path and query of the page stay in the browser
      .getSiteProjects(pageOrigin, { signal })
      .then(({ data }) => {
        if (!signal.aborted) setState({ step: 'ready', projects: data ?? [] });
      })
      .catch(() => {
        if (!signal.aborted) setState({ step: 'failed' });
      });

    return () => abortController.abort();
  }, [isOpen, pageOrigin, backendUrl, accountEmail, attempt]);

  const projects = state.step === 'ready' ? state.projects : [];
  const project =
    projects.find(({ id }) => id === projectId) ?? projects[0] ?? null;

  return {
    isOpen,
    open: () => setIsOpen(true),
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
    openedFeatures,
    openFeature: (feature) =>
      setOpenedFeatures((current) => new Set([...current, feature])),
  };
};
