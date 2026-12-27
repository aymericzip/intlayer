import { Button } from '@intlayer/design-system/button';
import { useDevice } from '@intlayer/design-system/hooks';
import { RotateCcw } from '@intlayer/design-system/icons';
import { ChoiceTabs } from '@intlayer/design-system/tab-selector';
import { type FC, type ReactNode, useMemo, useRef, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Reveal } from '~/components/ProductLanding/motion';
import { type AIProviderId, getAIProvider } from './aiProviders';
import {
  NATIVE_NAMES,
  TARGET_LOCALES,
  type TargetLocale,
} from './bookingSample';
import { CommandLine } from './CommandLine';
import { getCompactOutput } from './compactOutput';
import { FileLines } from './FileLines';
import { getOutputLocale, getRunTimeline } from './runTimeline';
import { TerminalOutput } from './TerminalOutput';
import {
  getTranslationRun,
  RUN_SUBJECTS,
  type RunProvider,
  type RunSubject,
} from './translationRun';
import { usePlayback } from './usePlayback';
import { WordPicker } from './WordPicker';

const RUN_PROVIDERS = [
  'openai',
  'anthropic',
  'mistral',
  'ollama',
] as const satisfies readonly AIProviderId[];

/** Delay between two lines, in milliseconds. */
const LINE_DURATION = 260;

type ControlRowProps = { label: ReactNode; children: ReactNode };

const ControlRow: FC<ControlRowProps> = ({ label, children }) => (
  <div className="grid items-center gap-x-8 border-t border-text/10 py-3 md:min-h-16 md:grid-cols-[8rem_1fr]">
    <span className="text-sm text-muted-foreground">{label}</span>
    {children}
  </div>
);

/** Terminal the visitor sets up, with the files it writes beside it. */
export const RunSection: FC = () => {
  const { run: content, hero } = useIntlayer('translate-story');
  const { isMobile } = useDevice();
  const [subject, setSubject] = useState<RunSubject>('content');
  const [locales, setLocales] = useState<readonly TargetLocale[]>([
    'fr',
    'ja',
    'ar',
  ]);
  const [provider, setProvider] = useState<RunProvider>('openai');
  const { command, output, file, timeline } = useMemo(() => {
    const fullRun = getTranslationRun({ subject, locales, provider });
    const run = isMobile
      ? { ...fullRun, output: getCompactOutput(fullRun.output) }
      : fullRun;

    return { ...run, timeline: getRunTimeline(run) };
  }, [subject, locales, provider, isMobile]);
  const [pointedLocale, setPointedLocale] = useState<TargetLocale>();

  const terminalRef = useRef<HTMLDivElement>(null);
  const { step, replay } = usePlayback({
    elementRef: terminalRef,
    stepCount: timeline.length,
    stepDuration: LINE_DURATION,
    playbackKey: command + subject,
  });
  const frame = timeline[step - 1];
  const isPlaying = step < timeline.length;
  // Once the run is over, the pointer shows what each line has written
  const activeLocale = isPlaying ? frame?.activeLocale : pointedLocale;

  const toggleLocale = (locale: TargetLocale) => {
    const nextLocales = TARGET_LOCALES.filter(
      (target) => (target === locale) !== locales.includes(target)
    );
    // A run always has a target
    if (nextLocales.length > 0) setLocales(nextLocales);
  };

  return (
    <section
      id="run"
      className="w-full scroll-mt-14 px-4 py-20 sm:px-6 md:px-12 md:py-32"
    >
      <Reveal>
        <h2 className="max-w-5xl text-4xl leading-[1.05] font-medium text-balance [word-break:auto-phrase] text-foreground md:text-7xl">
          {content.title}
        </h2>
      </Reveal>

      <div className="mt-10 border-b border-text/10 md:mt-16">
        <ControlRow label={content.subject}>
          <ChoiceTabs
            label={content.subject.value}
            choices={RUN_SUBJECTS.map((value) => ({
              value,
              label: content.subjects[value],
            }))}
            selected={subject}
            onSelect={setSubject}
          />
        </ControlRow>
        <ControlRow label={content.locales}>
          <WordPicker
            label={content.locales.value}
            choices={TARGET_LOCALES.map((value) => ({
              value,
              label: NATIVE_NAMES[value],
              locale: value,
            }))}
            selected={locales}
            onSelect={toggleLocale}
            className="text-base"
          />
        </ControlRow>
        <ControlRow label={content.provider}>
          <ChoiceTabs<RunProvider>
            label={content.provider.value}
            choices={[
              ...RUN_PROVIDERS.map((value) => ({
                value,
                label: getAIProvider(value).name,
              })),
              { value: 'intlayer', label: content.server },
            ]}
            selected={provider}
            onSelect={setProvider}
          />
        </ControlRow>
      </div>

      <div
        ref={terminalRef}
        className="mt-8 grid grid-cols-1 gap-x-16 gap-y-10 md:mt-12 lg:grid-cols-12"
      >
        <div className="min-w-0 lg:col-span-7">
          <CommandLine
            command={command}
            copyLabel={hero.copyCommand.value}
            className="mb-4"
          >
            <Button
              type="button"
              variant="hoverable"
              size="icon-md"
              color="text"
              roundedSize="md"
              label={content.replay.value}
              Icon={RotateCcw}
              onClick={replay}
            />
          </CommandLine>
          <TerminalOutput
            lines={output}
            shownCount={frame?.shownCount ?? 0}
            isLineActive={(line) =>
              activeLocale !== undefined &&
              getOutputLocale(line) === activeLocale
            }
            onPointLine={(line) =>
              setPointedLocale(line ? getOutputLocale(line) : undefined)
            }
          />
        </div>
        <div className="min-w-0 border-text/10 max-lg:border-t max-lg:pt-8 lg:col-span-5 lg:border-s lg:ps-12">
          <FileLines
            lines={file}
            writtenKeys={frame?.writtenKeys ?? []}
            activeLocale={activeLocale}
          />
        </div>
      </div>
    </section>
  );
};
