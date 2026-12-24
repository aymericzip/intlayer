import type { ModelContext, ModelContextHost, ToolManagerHost } from './types';

/** The permissions-policy feature gating tool registration. */
const WEBMCP_POLICY_FEATURE = 'tools';

type PermissionsPolicy = { allowsFeature?: (feature: string) => boolean };

/**
 * Whether the document's permissions policy lets it register WebMCP tools.
 * Frames without `allow="tools"` are denied; browsers without the policy API
 * are assumed allowed.
 */
export const isWebMCPAllowedByPolicy = (): boolean => {
  if (typeof document === 'undefined') return false;

  const policyHost = document as Document & {
    permissionsPolicy?: PermissionsPolicy;
    featurePolicy?: PermissionsPolicy;
  };
  const policy = policyHost.permissionsPolicy ?? policyHost.featurePolicy;

  if (typeof policy?.allowsFeature !== 'function') return true;

  try {
    return policy.allowsFeature(WEBMCP_POLICY_FEATURE);
  } catch {
    return true;
  }
};

/**
 * Resolves the WebMCP entry point exposed by the current browser, if any.
 *
 * Candidates are probed from the newest location to the oldest, so a deprecated
 * getter is never touched when its replacement exists: `window.toolManager`
 * (Chrome 161+), `document.modelContext` (Chrome 150+), `navigator.modelContext`
 * (removed in Chrome 152) and `navigator.modelContextTesting` (testing flag).
 * Only an object able to register tools is returned, so callers can rely on
 * `registerTool` being present. Returns `null` when the permissions policy
 * denies the `tools` feature (e.g. the page is framed without `allow="tools"`).
 *
 * @returns The model context, or `null` outside a supporting browser.
 */
export const getModelContext = (): ModelContext | null => {
  if (typeof navigator === 'undefined') return null;

  const navigatorHost = navigator as Navigator & ModelContextHost;
  const documentHost =
    typeof document === 'undefined'
      ? undefined
      : (document as Document & ModelContextHost);

  const windowHost =
    typeof window === 'undefined'
      ? undefined
      : (window as Window & ToolManagerHost);

  // Getters, so that reading a candidate stops at the first usable one
  const candidateGetters: (() => ModelContext | undefined)[] = [
    () => windowHost?.toolManager,
    () => documentHost?.modelContext,
    () => navigatorHost.modelContext,
    () => navigatorHost.modelContextTesting,
  ];

  let modelContext: ModelContext | null = null;

  for (const getCandidate of candidateGetters) {
    const candidate = getCandidate();

    if (typeof candidate?.registerTool === 'function') {
      modelContext = candidate;
      break;
    }
  }

  if (!modelContext || !isWebMCPAllowedByPolicy()) return null;

  return modelContext;
};

/** Whether the current browser exposes a usable WebMCP entry point. */
export const isWebMCPAvailable = (): boolean => getModelContext() !== null;
