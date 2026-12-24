import { Browser } from '@intlayer/design-system/browser';
import {
  useConfiguration,
  useCrossURLPathState,
  useEditedContentPersistence,
  useEditorPingClient,
  useFrameConnectionStatus,
  useFrameReconnection,
  useIsApplicationOutdated,
} from '@intlayer/design-system/editor';
import { FrameConnectionError } from '@intlayer/design-system/frame-connection-error';
import { type FC, type RefObject, useCallback, useEffect } from 'react';
import { useEditorPagesSidebar } from '#hooks/useEditorPagesSidebar';
import { useSearchParamState } from '#hooks/useSearchParamState';
import { NoApplicationURLView } from './NoApplicationURLView/NoApplicationURLView';

export const IframeController: FC<{
  iframeRef: RefObject<HTMLIFrameElement | null>;
}> = ({ iframeRef }) => {
  const { auth } = useConfiguration() ?? {};
  const pingClient = useEditorPingClient();
  const { isConnectionFailed, handleFrameLoad, dismiss } =
    useFrameConnectionStatus();
  const isApplicationOutdated = useIsApplicationOutdated();

  useEditedContentPersistence();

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

  const { params, setParam } = useSearchParamState({
    path: { type: 'string', fallbackValue: undefined },
  });

  const { trackVisit } = useEditorPagesSidebar();

  const iframePath = useCrossURLPathState();

  useEffect(() => {
    if (iframePath) {
      setParam('path', iframePath);
      trackVisit(iframePath);
    }
  }, [iframePath, setParam, trackVisit]);

  if (!auth?.applicationURL) {
    return <NoApplicationURLView />;
  }

  return (
    <div className="relative flex size-full flex-1 overflow-hidden rounded-lg">
      <Browser
        path={params.path || iframePath}
        framePath={iframePath}
        initialUrl={auth.applicationURL}
        domainRestriction={auth.applicationURL}
        className="size-full flex-1 overflow-hidden rounded-lg"
        sandbox="allow-scripts allow-same-origin"
        ref={iframeRef}
        onLoad={() => {
          pingClient();
          handleFrameLoad();
        }}
      />
      {(isConnectionFailed || isApplicationOutdated) && (
        <FrameConnectionError
          applicationURL={auth.applicationURL}
          onRetry={reloadFrame}
          onDismiss={dismiss}
          isApplicationOutdated={isApplicationOutdated}
        />
      )}
    </div>
  );
};
