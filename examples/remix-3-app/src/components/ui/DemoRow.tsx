import type { Handle, RemixNode } from 'remix/component';
import { CodeBlock } from './CodeBlock';

type DemoRowProps = {
  /** The API shown, such as `plural()`. */
  api: RemixNode;
  /** The call that produced the result, such as `content.inbox(3)`. */
  call?: string;
  children?: RemixNode;
};

/** One line of a demo: the API on the left, its result on the right. */
export const DemoRow = (handle: Handle<DemoRowProps>) => () => (
  <div class="grid gap-1 border-b border-border py-3 last:border-b-0 sm:grid-cols-[minmax(0,20rem)_1fr] sm:gap-6">
    <div class="min-w-0">
      <code dir="ltr" class="font-mono text-xs font-medium">
        {handle.props.api}
      </code>
      {handle.props.call && (
        <CodeBlock
          code={handle.props.call}
          class="mt-1 wrap-break-word whitespace-pre-wrap"
        />
      )}
    </div>
    <div class="min-w-0 text-sm">{handle.props.children}</div>
  </div>
);
