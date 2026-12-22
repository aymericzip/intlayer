import type { JSX } from '@solidjs/web';
import { children, type Component, Show } from 'solid-js';
import { CodeBlock } from './CodeBlock';

type DemoRowProps = {
  /** The API shown, such as `plural()`. */
  api: JSX.Element;
  /** The call that produced the result, such as `content.inbox(3)`. */
  call?: string;
  children: JSX.Element;
};

/** One line of a demo: the API on the left, its live result on the right. */
export const DemoRow: Component<DemoRowProps> = (props) => {
  // Read once: each read of a JSX prop builds its elements again, which
  // shifts the hydration keys between the server and the browser
  const api = children(() => props.api);
  const apiCode = () => {
    const resolvedApi = api();

    return typeof resolvedApi === 'string' ? resolvedApi : undefined;
  };

  return (
    <div class="grid gap-1 border-b border-border py-3 last:border-b-0 sm:grid-cols-[minmax(0,20rem)_1fr] sm:gap-6">
      <div class="min-w-0">
        <Show
          when={apiCode()}
          fallback={
            <code dir="ltr" class="font-mono text-xs font-medium">
              {api()}
            </code>
          }
        >
          {(code) => (
            <CodeBlock inline class="text-xs font-medium" code={code()} />
          )}
        </Show>
        {props.call && (
          <CodeBlock
            code={props.call}
            class="mt-1 wrap-break-word whitespace-pre-wrap"
          />
        )}
      </div>
      <div class="min-w-0 text-sm">{props.children}</div>
    </div>
  );
};
