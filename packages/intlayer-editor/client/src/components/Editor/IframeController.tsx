import { Browser } from '@intlayer/design-system/browser';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import {
  useConfiguration,
  useCrossURLPathState,
  useEditedContentPersistence,
  useEditorEnabled,
  useEditorPingClient,
  useFrameConnectionStatus,
  useFrameReconnection,
  useIsApplicationOutdated,
} from '@intlayer/design-system/editor';
import { FrameConnectionError } from '@intlayer/design-system/frame-connection-error';
import { Loader } from '@intlayer/design-system/loader';
import { cn } from '@intlayer/design-system/utils';
import type { FunctionComponent, RefObject } from 'preact';
import { useIntlayer } from 'preact-intlayer';
import { useCallback, useEffect, useState } from 'preact/hooks';
import { useIntlayerConfig } from '../../hooks/useIntlayerConfig';
import { useServerLog } from '../../hooks/useServerLog';
import { ApplicationLocaleSwitcher } from './ApplicationLocaleSwitcher';
import { ApplicationURLSwitcher } from './ApplicationURLSwitcher';
import { EditorProfile } from './EditorProfile';
import { getFrameErrorLogEntry } from './getFrameErrorLogEntry';
import { NoApplicationURLView } from './NoApplicationURLView/NoApplicationURLView';
import { PushDictionariesButton } from './PushDictionariesButton';

export const IframeController: FunctionComponent<{
  iframeRef: RefObject<HTMLIFrameElement | null>;
  /** Wraps the application frame in a browser bar (URL input, history). */
  isBrowserVisible?: boolean;
}> = ({ iframeRef, isBrowserVisible = false }) => {
  /**
   * Path the application frame opens on. Read once: the frame navigates on its
   * own afterwards, and the editor URL is only mirrored with `replaceState`.
   * Switching the application URL mounts the frame again, on the same path.
   */
  const [applicationPath] = useState(() => window.location.pathname);
  const content = useIntlayer('iframe-controller');
  const { auth } = useConfiguration() ?? {};
  const isApplicationEditorEnabled =
    useIntlayerConfig()?.isApplicationEditorEnabled ?? true;

  // Enabled state driven by the new CLIENT_READY → EDITOR_ACTIVATE handshake
  const { enabled } = useEditorEnabled();
  const pingClient = useEditorPingClient();
  const { isConnectionFailed, handleFrameLoad, dismiss } =
    useFrameConnectionStatus();
  const isApplicationOutdated = useIsApplicationOutdated();

  useEditedContentPersistence();

  useServerLog(
    getFrameErrorLogEntry({
      applicationURL: auth?.applicationURL,
      isConnectionFailed,
      isApplicationEditorEnabled,
      isApplicationOutdated,
    })
  );

  const reloadFrame = useCallback(() => {
    const iframe = iframeRef.current;

    if (!iframe) return;

    const { src } = iframe;
    iframe.src = src;
  }, [iframeRef]);

  // e.g. the application dev server restarted
  useFrameReconnection({
    applicationURL: auth?.applicationURL,
    isDisconnected: isConnectionFailed,
    reloadFrame,
  });

  const [loading, setLoading] = useState(true);

  const iframePath = useCrossURLPathState();

  useEffect(() => {
    if (typeof iframePath !== 'string') return;

    /**
     * replace the current history entry with the new URL but will not trigger React Router to navigate to a new route,
     * nor will it unmount/remount components
     */
    // Keep the editor query (e.g. the `browser` flag) across reloads
    window.history.replaceState(
      {},
      '',
      `${iframePath}${window.location.search}`
    );
  }, [iframePath]);

  if (!auth?.applicationURL) {
    return (
      <Container className="max-w-xl" padding="xl" roundedSize="2xl">
        <NoApplicationURLView />
      </Container>
    );
  }

  const connectionError = (isConnectionFailed || isApplicationOutdated) && (
    <FrameConnectionError
      applicationURL={auth.applicationURL}
      onRetry={reloadFrame}
      onDismiss={dismiss}
      isEditorDisabled={!isApplicationEditorEnabled}
      isApplicationOutdated={isApplicationOutdated}
    />
  );

  const enableEditorButton = !enabled && (
    <div className="fixed inset-e-4 bottom-4">
      <Button
        label={content.enableEditor.value}
        onClick={pingClient}
        color="text"
      >
        {content.enableEditor}
      </Button>
    </div>
  );

  const toolbarActions = (
    <div className="flex shrink-0 items-center gap-2">
      <ApplicationURLSwitcher />
      <ApplicationLocaleSwitcher
        iframeRef={iframeRef}
        applicationURL={auth.applicationURL}
        applicationPath={applicationPath}
      />
      <PushDictionariesButton identifier="push-dictionaries-toolbar" />
      <EditorProfile />
    </div>
  );

  if (isBrowserVisible) {
    return (
      <div className="relative size-full overflow-hidden rounded-lg">
        <Browser
          initialUrl={`${auth.applicationURL}${applicationPath}`}
          path={iframePath}
          framePath={iframePath}
          domainRestriction={auth.applicationURL}
          className="size-full"
          sandbox="allow-scripts allow-same-origin"
          ref={iframeRef}
          onLoad={handleFrameLoad}
          toolbarActions={toolbarActions}
        />
        {connectionError}
        {enableEditorButton}
      </div>
    );
  }

  return (
    <div className="flex size-full flex-col gap-2">
      <div className="flex justify-end">{toolbarActions}</div>
      <div className="relative min-h-0 w-full flex-1 overflow-hidden rounded-lg">
        <Loader isLoading={loading} />
        <iframe
          src={`${auth.applicationURL}${applicationPath}`}
          title={content.intlayerApplication.value}
          sandbox="allow-scripts allow-same-origin"
          className={cn('size-full', loading && 'hidden')}
          ref={iframeRef}
          onLoad={() => {
            setLoading(false);
            handleFrameLoad();
          }}
        />
        {connectionError}
        {enableEditorButton}
      </div>
    </div>
  );
};
