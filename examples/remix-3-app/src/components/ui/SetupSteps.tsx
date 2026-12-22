import type { Handle, RemixNode } from 'remix/component';
import { CodeBlock } from './CodeBlock';
import type { CodeLanguage } from './public/highlighter';

/** One step of a setup: what to do, and the code or command it takes. */
export type SetupStep = {
  /** Stable name of the step, such as `install`. */
  id: string;
  label: RemixNode;
  code?: string;
  language?: CodeLanguage;
};

/** Numbered setup steps, each with its highlighted code. */
export const SetupSteps =
  (handle: Handle<{ steps: readonly SetupStep[] }>) => () => (
    <ol class="flex flex-col gap-4">
      {handle.props.steps.map(({ id, label, code, language }, stepIndex) => (
        <li
          key={id}
          class="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-2 text-sm"
        >
          <span class="font-mono text-xs leading-5 text-neutral tabular-nums">
            {stepIndex + 1}
          </span>
          <div class="min-w-0">
            <p class="leading-5">{label}</p>
            {code && (
              <CodeBlock
                code={code}
                language={language}
                class="mt-2 overflow-x-auto rounded-lg border border-border bg-background px-3 py-2 leading-5"
              />
            )}
          </div>
        </li>
      ))}
    </ol>
  );
