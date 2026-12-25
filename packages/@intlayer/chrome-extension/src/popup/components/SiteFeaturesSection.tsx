import type { SiteFeature } from '@intlayer/backend-contract/siteFeatures';
import { Button } from '@intlayer/design-system/button';
import { App_Auth_SignIn_Path } from '@intlayer/design-system/routes';
import { StatusMark } from '@intlayer/design-system/scan-report';
import type { FunctionComponent } from 'preact';
import { useIntlayer } from 'preact-intlayer';
import type { AccountState } from '../../auth/useAccount';
import type { SiteFeaturesState } from '../../features/useSiteFeatures';
import type { StudioInstance } from '../../instance/studioInstance';
import { AnalyticsCheck } from './AnalyticsCheck';
import { ExperimentPreview } from './ExperimentPreview';
import { FlagControls } from './FlagControls';
import { InstanceSettings } from './InstanceSettings';
import { LiveServerCheck } from './LiveServerCheck';
import { PanelSection } from './PanelSection';
import { PANEL_SELECT_CLASS_NAME } from './panelSelect';
import { TableList } from './TableList';
import { UnusedFeatures } from './UnusedFeatures';

/** Features in the order they are listed. */
const SITE_FEATURES = [
  'analytics',
  'liveContent',
  'flags',
  'experiments',
  'database',
] as const satisfies SiteFeature[];

type SiteFeaturesSectionProps = {
  siteFeatures: SiteFeaturesState;
  accountState: AccountState;
  instance: StudioInstance;
  onInstanceChange: (instance: StudioInstance) => void;
  tabId: number | null;
  /** URL of the inspected page. */
  pageUrl: string;
  onNavigate: (url: string) => void;
};

/** Signs in to the Studio of the site, hosted or self-hosted. */
const StudioSignIn: FunctionComponent<
  Pick<
    SiteFeaturesSectionProps,
    'accountState' | 'instance' | 'onInstanceChange'
  >
> = ({ accountState: { status }, instance, onInstanceChange }) => {
  const { signIn } = useIntlayer('site-features');
  const { signInButton } = useIntlayer('analytics-check');

  return (
    <>
      <p className="m-0 text-xs text-muted-foreground">{signIn}</p>
      <Button
        label={signInButton.value}
        color="text"
        roundedSize="full"
        isFullWidth
        isLoading={status === 'loading'}
        onClick={() =>
          // The panel reads the session again once it is back in focus
          void chrome.tabs.create({
            url: `${instance.studioUrl}${App_Auth_SignIn_Path}`,
          })
        }
      >
        {signInButton}
      </Button>
      <InstanceSettings
        key={instance.backendUrl}
        instance={instance}
        onInstanceChange={onInstanceChange}
      />
    </>
  );
};

/** Project and environment to test, when there is a choice. */
const ScopePicker: FunctionComponent<{ siteFeatures: SiteFeaturesState }> = ({
  siteFeatures: { state, project, scope, selectProject, selectEnvironment },
}) => {
  const content = useIntlayer('site-features');

  if (state.step !== 'ready' || !project) return null;

  return (
    <div className="flex flex-col gap-2 text-xs text-muted-foreground">
      <label className="flex items-center justify-between gap-3">
        {content.project}
        <select
          className={PANEL_SELECT_CLASS_NAME}
          value={project.id}
          disabled={state.projects.length < 2}
          onChange={({ currentTarget }) => selectProject(currentTarget.value)}
        >
          {state.projects.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </label>
      {project.environments.length > 1 && (
        <label className="flex items-center justify-between gap-3">
          {content.environment}
          <select
            className={PANEL_SELECT_CLASS_NAME}
            value={scope?.environmentId ?? ''}
            onChange={({ currentTarget }) =>
              selectEnvironment(currentTarget.value || null)
            }
          >
            {project.environments.map(({ id, name }) => (
              <option key={id ?? ''} value={id ?? ''}>
                {name}
              </option>
            ))}
          </select>
        </label>
      )}
    </div>
  );
};

/**
 * Space testing the Intlayer features of the inspected site: those its project
 * uses in Studio can be tested, the others are listed apart.
 */
export const SiteFeaturesSection: FunctionComponent<
  SiteFeaturesSectionProps
> = ({
  siteFeatures,
  accountState,
  instance,
  onInstanceChange,
  tabId,
  pageUrl,
  onNavigate,
}) => {
  const { title, description, openButton, failed, noProject, test } =
    useIntlayer('site-features');
  const {
    isOpen,
    open,
    state,
    retry,
    project,
    scope,
    openedFeatures,
    openFeature,
  } = siteFeatures;

  if (!isOpen) {
    return (
      <PanelSection title={title}>
        <p className="m-0 text-xs text-muted-foreground">{description}</p>
        <Button
          label={openButton.value}
          color="text"
          roundedSize="full"
          isFullWidth
          onClick={open}
        >
          {openButton}
        </Button>
      </PanelSection>
    );
  }

  if (!accountState.account) {
    return (
      <PanelSection title={title}>
        <StudioSignIn
          accountState={accountState}
          instance={instance}
          onInstanceChange={onInstanceChange}
        />
      </PanelSection>
    );
  }

  if (!project || !scope) {
    const hasFailed = state.step === 'failed';

    return (
      <PanelSection title={title}>
        {(hasFailed || state.step === 'ready') && (
          <output className="flex gap-3 text-xs leading-relaxed text-muted-foreground">
            <StatusMark status={hasFailed ? 'error' : 'warning'} />
            <span className="min-w-0 wrap-break-word">
              {hasFailed ? failed : noProject}
            </span>
          </output>
        )}
        <Button
          label={test.value}
          variant="outline"
          color="text"
          size="sm"
          roundedSize="full"
          isLoading={state.step === 'loading'}
          onClick={retry}
        >
          {test}
        </Button>
      </PanelSection>
    );
  }

  const { backendUrl, studioUrl } = instance;
  // What a test found describes one environment
  const scopeKey = `${scope.projectId}-${scope.environmentId}`;
  const getStudioFeatureProps = (feature: SiteFeature) => ({
    backendUrl,
    studioUrl,
    scope,
    isOpen: openedFeatures.has(feature),
    onOpen: () => openFeature(feature),
  });
  const unusedFeatures = SITE_FEATURES.filter(
    (feature) => !project.features[feature]
  );

  return (
    <PanelSection title={title}>
      <ScopePicker siteFeatures={siteFeatures} />
      {project.features.analytics && (
        <AnalyticsCheck
          pageUrl={pageUrl}
          accountState={accountState}
          instance={instance}
        />
      )}
      {project.features.liveContent && (
        <LiveServerCheck
          key={`${tabId}-${scopeKey}`}
          tabId={tabId}
          pageUrl={pageUrl}
          backendUrl={backendUrl}
          scope={scope}
          liveContentURL={project.liveContentURL}
        />
      )}
      {project.features.flags && (
        <FlagControls
          key={`flags-${scopeKey}`}
          {...getStudioFeatureProps('flags')}
        />
      )}
      {project.features.experiments && (
        <ExperimentPreview
          key={`experiments-${scopeKey}`}
          {...getStudioFeatureProps('experiments')}
          tabId={tabId}
          pageUrl={pageUrl}
          onNavigate={onNavigate}
        />
      )}
      {project.features.database && (
        <TableList
          key={`database-${scopeKey}`}
          {...getStudioFeatureProps('database')}
        />
      )}
      {unusedFeatures.length > 0 && (
        <UnusedFeatures features={unusedFeatures} />
      )}
    </PanelSection>
  );
};
