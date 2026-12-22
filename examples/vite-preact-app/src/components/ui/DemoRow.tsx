import type { ComponentChildren, FunctionComponent } from 'preact';
import { CodeBlock } from './CodeBlock';

type DemoRowProps = {
  /** The API shown, such as `plural()`. */
  api: ComponentChildren;
  /** The call that produced the result, such as `content.inbox(3)`. */
  call?: string;
  children: ComponentChildren;
};

/** One line of a demo: the API on the left, its live result on the right. */
export const DemoRow: FunctionComponent<DemoRowProps> = ({
  api,
  call,
  children,
}) => (
  <div className="grid gap-1 border-b border-border py-3 last:border-b-0 sm:grid-cols-[minmax(0,20rem)_1fr] sm:gap-6">
    <div className="min-w-0">
      <code dir="ltr" className="font-mono text-xs font-medium">
        {api}
      </code>
      {call && (
        <CodeBlock
          code={call}
          className="mt-1 wrap-break-word whitespace-pre-wrap"
        />
      )}
    </div>
    <div className="min-w-0 text-sm">{children}</div>
  </div>
);
