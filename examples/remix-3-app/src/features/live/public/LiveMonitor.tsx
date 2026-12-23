import { clientEntry, Frame, type Handle } from 'remix/component';
import { StatusDot } from '../../../components/ui/public/StatusDot';

type LiveMonitorProps = {
  /** Localized URL of the fragment that reads the `live-demo` dictionary. */
  contentUrl: string;
  locale: string;
  /** Set by the server: the app runs under `intlayer live`. */
  isBehindLiveProxy: boolean;
  connectedLabel: string;
  disconnectedLabel: string;
};

/** Route served by `intlayer live` next to the app. */
const LIVE_EVENTS_URL = '/_intlayer/events';

/**
 * Watches the `intlayer live` proxy. The server reads the dictionary (the
 * proxy pushes the Studio edits to it); on each update, this entry points the
 * `<Frame>` at a new revision and the server renders the new text.
 */
export const LiveMonitor = clientEntry(
  import.meta.url,
  function LiveMonitor(handle: Handle<LiveMonitorProps>) {
    let revision = 0;
    let lastUpdateTime = '';

    handle.queueTask(() => {
      if (!handle.props.isBehindLiveProxy) return;

      const eventSource = new EventSource(LIVE_EVENTS_URL);
      let isFirstMessage = true;

      eventSource.addEventListener('message', () => {
        // The first message is the state at connection time
        if (isFirstMessage) {
          isFirstMessage = false;
          return;
        }
        revision += 1;
        // Formatted here: the time is the one of the visitor's time zone
        lastUpdateTime = new Intl.DateTimeFormat(handle.props.locale, {
          timeStyle: 'medium',
        }).format(new Date());
        void handle.update();
      });
      handle.signal.addEventListener('abort', () => eventSource.close());
    });

    return () => {
      const {
        connectedLabel,
        contentUrl,
        disconnectedLabel,
        isBehindLiveProxy,
      } = handle.props;

      return (
        <div class="flex flex-col gap-3">
          <div class="flex items-center gap-2 text-sm">
            <StatusDot isActive={isBehindLiveProxy} />
            {isBehindLiveProxy ? connectedLabel : disconnectedLabel}
          </div>
          <Frame
            name="live-demo"
            src={`${contentUrl}?${new URLSearchParams({
              revision: String(revision),
              time: lastUpdateTime,
            })}`}
          />
        </div>
      );
    };
  }
);
