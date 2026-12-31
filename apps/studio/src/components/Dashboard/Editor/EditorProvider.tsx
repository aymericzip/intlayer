import { useSession } from '@intlayer/design-system/api';
import {
  EditorProvider as EditorProviderComponent,
  getProjectEditorConfiguration,
} from '@intlayer/design-system/editor';
import type { IntlayerConfig } from '@intlayer/types/config';
import { useQuery } from '@tanstack/react-query';
import type { FC, PropsWithChildren, RefObject } from 'react';
import { useApplicationURL } from '#hooks/useApplicationURL';
import { ApplicationNotRunningView } from './ApplicationNotRunningView/ApplicationNotRunningView';
import { checkApplicationConnection } from './checkApplicationConnection';
import { CheckingApplicationStatusView } from './CheckingApplicationStatusView/CheckingApplicationStatusView';
import { EditedContentPersistence } from './EditedContentPersistence';
import { NoApplicationURLView } from './NoApplicationURLView/NoApplicationURLView';

type EditorProviderProps = {
  iframeRef: RefObject<HTMLIFrameElement | null>;
  configuration?: IntlayerConfig;
};

/**
 * Provider that store the current locale on the client side
 */
export const EditorProvider: FC<PropsWithChildren<EditorProviderProps>> = ({
  children,
  iframeRef,
  configuration,
}) => {
  const { session } = useSession();
  const { applicationURL: selectedURL } = useApplicationURL();
  const projectConfiguration = session?.project?.configuration;
  const intlayerConfig =
    configuration ??
    getProjectEditorConfiguration(
      projectConfiguration && {
        ...projectConfiguration,
        editor: {
          ...projectConfiguration.editor,
          applicationURL: selectedURL,
        },
      }
    );
  const applicationURL = intlayerConfig?.auth?.applicationURL;

  const { data: connection, isPending } = useQuery({
    queryKey: ['application-health', applicationURL],
    queryFn: () => checkApplicationConnection(applicationURL!),
    enabled: Boolean(intlayerConfig && applicationURL),
    staleTime: 0,
    refetchInterval: 3000,
    refetchOnWindowFocus: true,
  });

  if (!intlayerConfig || !applicationURL) {
    return <NoApplicationURLView />;
  }

  // Show loading state while checking application health
  if (isPending) {
    return <CheckingApplicationStatusView />;
  }

  if (!connection?.isRunning) {
    return (
      <ApplicationNotRunningView
        applicationUrl={applicationURL}
        editorUrl={intlayerConfig?.studio?.url}
        connectionErrorMessage={connection?.errorMessage}
      />
    );
  }

  return (
    <EditorProviderComponent
      // Its messenger keeps the origin it was created with
      key={applicationURL}
      postMessage={(data) => {
        iframeRef.current?.contentWindow?.postMessage(
          data,
          // Use to restrict the origin of the editor for security reasons.
          // Correspond to the current editor URL.
          applicationURL!
        );
      }}
      allowedOrigins={[applicationURL!]}
      configuration={intlayerConfig}
    >
      <EditedContentPersistence />
      {children}
    </EditorProviderComponent>
  );
};
