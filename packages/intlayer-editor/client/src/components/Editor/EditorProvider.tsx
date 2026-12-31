import { EditorProvider as EditorProviderComponent } from '@intlayer/design-system/editor';
import { Loader } from '@intlayer/design-system/loader';
import type { FunctionComponent, RefObject } from 'preact';
import { IntlayerProviderContent } from 'preact-intlayer';
import { useCallback, useMemo } from 'preact/hooks';
import { useApplicationStatus } from '../../hooks/useApplicationStatus';
import { useApplicationURL } from '../../hooks/useApplicationURL';
import { useIntlayerConfig } from '../../hooks/useIntlayerConfig';
import { useServerLog } from '../../hooks/useServerLog';
import { ApplicationNotRunningView } from './ApplicationNotRunningView/ApplicationNotRunningView';

/**
 * Provider that store the current locale on the client side
 */
export const EditorProvider: FunctionComponent<{
  iframeRef: RefObject<HTMLIFrameElement | null>;
}> = ({ children, iframeRef }) => {
  const intlayerConfig = useIntlayerConfig();
  const { applicationURL } = useApplicationURL();
  const { isChecking, isRunning, errorMessage, retry } =
    useApplicationStatus(applicationURL);

  useServerLog(
    applicationURL && errorMessage
      ? {
          level: 'error',
          message: `Application ${applicationURL} is unreachable (${errorMessage}). Start it, or fix \`auth.applicationURL\` in intlayer.config.ts. The editor retries every few seconds.`,
        }
      : undefined
  );

  const postMessage = useCallback(
    (data: unknown) => {
      iframeRef.current?.contentWindow?.postMessage(
        data,
        // Use to restrict the origin of the editor for security reasons.
        // Correspond to the current editor URL.
        applicationURL!
      );
    },
    [iframeRef, applicationURL]
  );

  const allowedOrigins = useMemo(() => [applicationURL!], [applicationURL]);

  // The frame opens the selected URL, not always the main one
  const configuration = useMemo(
    () =>
      intlayerConfig && {
        ...intlayerConfig,
        auth: { ...intlayerConfig.auth, applicationURL },
      },
    [intlayerConfig, applicationURL]
  );

  if (!configuration) return <Loader />;

  // Without an application URL, the iframe controller renders its own guidance
  if (applicationURL && isChecking) return <Loader />;

  // The editor is not mounted: no frame to load, no handshake to post
  if (applicationURL && !isRunning) {
    return (
      <IntlayerProviderContent>
        <ApplicationNotRunningView
          applicationURL={applicationURL}
          errorMessage={errorMessage}
          onRetry={() => retry()}
        />
      </IntlayerProviderContent>
    );
  }

  return (
    <EditorProviderComponent
      // Its messenger keeps the origin it was created with
      key={applicationURL}
      postMessage={postMessage}
      allowedOrigins={allowedOrigins}
      configuration={configuration}
    >
      {children}
    </EditorProviderComponent>
  );
};
