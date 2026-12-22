import type { ComponentChildren, FunctionComponent } from 'preact';
import { CodeBlock } from './CodeBlock';
import type { CodeLanguage } from './highlighter';

/** One step of a setup: what to do, and the code or command it takes. */
export type SetupStep = {
  /** Stable key of the step, such as `install`. */
  id: string;
  label: ComponentChildren;
  code?: string;
  language?: CodeLanguage;
};

/** Numbered setup steps, each with its highlighted code. */
export const SetupSteps: FunctionComponent<{ steps: readonly SetupStep[] }> = ({
  steps,
}) => (
  <ol className="flex flex-col gap-4">
    {steps.map(({ id, label, code, language }, stepIndex) => (
      <li
        key={id}
        className="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-2 text-sm"
      >
        <span className="font-mono text-xs leading-5 text-neutral tabular-nums">
          {stepIndex + 1}
        </span>
        <div className="min-w-0">
          <p className="leading-5">{label}</p>
          {code && (
            <CodeBlock
              code={code}
              language={language}
              className="mt-2 overflow-x-auto rounded-lg border border-border bg-background px-3 py-2 leading-5"
            />
          )}
        </div>
      </li>
    ))}
  </ol>
);
