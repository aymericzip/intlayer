import { clientEntry, type Handle } from 'remix/component';
import { StatusDot } from '../../../components/ui/public/StatusDot';

type EditorStatusProps = {
  insideLabel: string;
  outsideLabel: string;
};

/** Whether the page is shown in the iframe of the visual editor. */
export const EditorStatus = clientEntry(
  import.meta.url,
  function EditorStatus(handle: Handle<EditorStatusProps>) {
    // The server and the first browser render agree on "outside"
    let isInsideEditor = false;

    handle.queueTask(() => {
      isInsideEditor = window.self !== window.top;
      if (isInsideEditor) void handle.update();
    });

    return () => (
      <div class="flex items-center gap-2 text-sm">
        <StatusDot isActive={isInsideEditor} />
        {isInsideEditor ? handle.props.insideLabel : handle.props.outsideLabel}
      </div>
    );
  }
);
