import {
  Check,
  ChevronDown,
  GitCommitHorizontal,
} from '@intlayer/design-system/icons';
import { SwitchSelector } from '@intlayer/design-system/switch-selector';
import { TechLogo } from '@intlayer/design-system/tech-logo';
import { cn } from '@intlayer/design-system/utils';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Link } from '~/components/Link/Link';
import { HighlightedCode } from '~/components/ProductLanding/highlight/HighlightedCode';
import { BOOKING_TEXTS } from '../bookingSample';
import { CommandLine } from '../CommandLine';
import {
  CI_COMMIT_MESSAGE,
  FORGES,
  type Forge,
  JOB_OUTPUTS,
  type PipelineJob,
} from '../pullRequestSample';
import { TerminalOutput } from '../TerminalOutput';
import { Sheet } from './Sheet';

const JOBS = ['fill', 'test'] as const satisfies readonly PipelineJob[];

/** Pull request translated by the pipeline of `intlayer init ci`. */
export const PullRequestSheet: FC = () => {
  const { pullRequest: content, hero } = useIntlayer('translate-story');
  const [selectedForge, setSelectedForge] = useState<Forge>('github');
  const [openJob, setOpenJob] = useState<PipelineJob | undefined>('fill');
  const { files, jobs } =
    FORGES.find(({ value }) => value === selectedForge) ?? FORGES[0];

  return (
    <Sheet
      title={content.title}
      description={content.description}
      aside={
        <Link
          to="/doc/concept/ci-cd"
          label={content.link.value}
          color="text"
          underlined
        >
          {content.link}
        </Link>
      }
    >
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="min-w-0 lg:col-span-4">
          <SwitchSelector<Forge>
            aria-label={content.forge.value}
            size="sm"
            color="neutral"
            value={selectedForge}
            onChange={setSelectedForge}
            choices={FORGES.map(({ value, name, logo }) => ({
              value,
              'aria-label': name,
              content: <TechLogo name={logo} className="size-4" />,
            }))}
          />
          <CommandLine
            command="npx intlayer init ci"
            copyLabel={hero.copyCommand.value}
            className="mt-6 border-b border-text/20 pb-2 md:text-base"
          />
          <p className="mt-6 text-sm text-muted-foreground">{content.files}</p>
          <ul
            dir="ltr"
            className="mt-2 min-h-16 text-left font-mono text-xs leading-7 text-foreground"
          >
            {files.map((file) => (
              <li key={file} className="wrap-anywhere">
                {file}
              </li>
            ))}
          </ul>
        </div>

        <div className="min-w-0 lg:col-span-8">
          <h3 className="text-2xl font-medium text-foreground md:text-4xl">
            {content.pullRequestTitle}{' '}
            <span className="text-muted-foreground">#128</span>
          </h3>
          <ul
            dir="ltr"
            className="mt-4 text-left font-mono text-xs leading-7 text-muted-foreground md:text-[13px]"
          >
            {[content.developerCommit.value, CI_COMMIT_MESSAGE].map(
              (message, index) => (
                <li key={message} className="flex items-start gap-3">
                  <GitCommitHorizontal
                    aria-hidden
                    className="mt-1.5 size-4 shrink-0"
                  />
                  <span className={cn(index === 1 && 'text-foreground')}>
                    {message}
                  </span>
                </li>
              )
            )}
          </ul>
          <div
            dir="ltr"
            className="mt-3 border-y border-text/10 py-3 text-left font-mono text-xs leading-6 md:text-[13px]"
          >
            {(['fr', 'ja'] as const).map((locale) => (
              <div key={locale} className="text-foreground">
                <HighlightedCode
                  code={`+ ${locale}: "${BOOKING_TEXTS[2].values[locale]}",`}
                  language="ts"
                />
              </div>
            ))}
          </div>

          {JOBS.map((job) => {
            const isOpen = openJob === job;
            const panelId = `translate-job-${job}`;

            return (
              <div key={job} className="border-b border-text/10">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenJob(isOpen ? undefined : job)}
                  className="flex w-full cursor-pointer items-center gap-3 py-3 text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text"
                >
                  <Check aria-hidden className="size-4 shrink-0" />
                  <span className="min-w-0 truncate">{jobs[job]}</span>
                  <span className="ms-auto text-sm text-muted-foreground">
                    {content.passed}
                  </span>
                  <ChevronDown
                    aria-hidden
                    className={cn(
                      'size-4 shrink-0 text-muted-foreground transition-transform motion-reduce:transition-none',
                      isOpen && 'rotate-180'
                    )}
                  />
                </button>
                <div id={panelId} hidden={!isOpen} className="pb-4">
                  <TerminalOutput
                    lines={JOB_OUTPUTS[job]}
                    className="leading-5.5"
                  />
                  {job === 'test' && (
                    <p className="mt-3 max-w-xl text-sm text-muted-foreground">
                      {content.testNote}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Sheet>
  );
};
