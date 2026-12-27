import { AnimatedNumber } from '@intlayer/design-system/animated-number';
import { SwitchSelector } from '@intlayer/design-system/switch-selector';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ChapterFigure, ChapterText } from './ChapterText';

const CELL = 'border-t border-text/10 py-3.5 pe-3 text-start align-top';

/** Cookies set by analytics: none, until an experiment needs one. */
export const PrivacyChapter: FC = () => {
  const {
    title,
    withoutExperiment,
    withExperiment,
    toggleLabel,
    off,
    on,
    place,
    kept,
    duration,
    rows,
    cookieKept,
    cookieDuration,
    note,
  } = useIntlayer('analytics-chapters').privacy;
  const [isExperimentRunning, setIsExperimentRunning] = useState(false);

  return (
    <section className="border-t border-neutral px-4 py-24 sm:px-6 md:px-12 md:py-36">
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-12">
        <ChapterText title={title} isCentered />
        <div aria-live="polite">
          <ChapterFigure
            label={isExperimentRunning ? withExperiment : withoutExperiment}
            className="min-h-44 items-center text-center md:min-h-52"
          >
            <AnimatedNumber value={isExperimentRunning ? 1 : 0} />
          </ChapterFigure>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-foreground">{toggleLabel}</span>
          <SwitchSelector
            choices={[
              { value: false, content: off },
              { value: true, content: on },
            ]}
            value={isExperimentRunning}
            onChange={setIsExperimentRunning}
            size="sm"
            aria-label={toggleLabel.value}
          />
        </div>
        <table className="w-full border-separate border-spacing-0 text-sm md:text-base">
          <thead>
            <tr className="text-sm text-muted-foreground">
              {[place, kept, duration].map((column) => (
                <th
                  key={column.value}
                  scope="col"
                  className="pe-3 pb-3 text-start font-normal"
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isExperimentRunning && (
              <tr className="animate-in fade-in duration-500 motion-reduce:animate-none">
                <th scope="row" className={`${CELL} font-medium`}>
                  Cookie{' '}
                  <span className="font-mono text-xs break-all md:text-sm">
                    INTLAYER_VISITOR
                  </span>
                </th>
                <td className={CELL}>{cookieKept}</td>
                <td className={CELL}>{cookieDuration}</td>
              </tr>
            )}
            {rows.map((row) => (
              <tr key={row.key.value}>
                <th scope="row" className={`${CELL} font-medium`}>
                  {row.place}
                </th>
                <td className={CELL}>{row.kept}</td>
                <td className={CELL}>{row.duration}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="max-w-xl text-center text-sm leading-relaxed text-balance text-muted-foreground">
          {note}
        </p>
      </div>
    </section>
  );
};
