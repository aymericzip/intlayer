import { useTracker } from 'remix-intlayer/analytics';
import { clientEntry, Frame, type Handle, on } from 'remix/component';

type ExperimentCtaProps = {
  label: string;
  /** Localized URL of the fragment that counts the clicks. */
  clicksUrl: string;
};

/**
 * The call to action of the experiment. Each click is a goal of the arm shown,
 * and is counted here; the count label (a `plural()`) is rendered by the server
 * in a `<Frame>`.
 */
export const ExperimentCta = clientEntry(
  import.meta.url,
  function ExperimentCta(handle: Handle<ExperimentCtaProps>) {
    const { track } = useTracker();
    let clickCount = 0;

    return () => (
      <>
        <button
          type="button"
          mix={on('click', () => {
            track('cta_click');
            clickCount += 1;
            void handle.update();
          })}
          class="mt-5 h-10 cursor-pointer rounded-full bg-foreground px-5 text-sm font-medium text-background transition-[opacity,transform] hover:opacity-85 active:scale-[0.98]"
        >
          {handle.props.label}
        </button>
        <Frame
          name="experiment-clicks"
          src={`${handle.props.clicksUrl}?${new URLSearchParams({ clicks: String(clickCount) })}`}
        />
      </>
    );
  }
);
