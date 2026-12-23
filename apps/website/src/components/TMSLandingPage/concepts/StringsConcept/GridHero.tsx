import { cn } from '@intlayer/design-system/utils';
import { m, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { type FC, useRef } from 'react';
import { useIntlayer } from 'react-intlayer';
import { LocaleKey, WindowFrame } from '~/components/ProductLanding/layout';
import { ConceptActions } from '../ConceptActions';
import { LOCALE_SAMPLES } from '../localeSamples';

const ROW_KEYS = ['title', 'delivery', 'checkout'] as const;

/** Opening screen: the translation grid lies back, then stands up on scroll. */
export const GridHero: FC = () => {
  const windowRef = useRef<HTMLDivElement>(null);
  const isMotionReduced = useReducedMotion();
  const { strings } = useIntlayer('tms-concepts');
  const { scrollYProgress } = useScroll({
    target: windowRef,
    offset: ['start end', 'start 15%'],
  });
  const rotateX = useTransform(scrollYProgress, [0, 1], [48, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.86, 1]);

  return (
    <section className="flex flex-col items-center overflow-x-clip px-4 pt-16 pb-24 sm:px-6 md:pt-24 md:pb-36">
      <h1 className="max-w-4xl text-center text-5xl leading-[1.02] font-medium text-balance text-foreground md:text-7xl">
        {strings.title}
      </h1>
      <p className="mt-6 max-w-xl text-center text-lg leading-relaxed text-balance text-muted-foreground md:text-xl">
        {strings.description}
      </p>
      <ConceptActions className="mt-8 max-sm:w-full" />

      <div
        ref={windowRef}
        className="mt-14 w-full max-w-325 perspective-[1600px]"
      >
        <m.div
          className="origin-top"
          style={isMotionReduced ? undefined : { rotateX, scale }}
        >
          <WindowFrame title="cart">
            {/* Phones scroll the grid sideways, like the dashboard */}
            <section
              className="overflow-x-auto"
              // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- keyboard access to the sideways scroll
              tabIndex={0}
              aria-label="cart"
            >
              <table className="w-full min-w-272 table-fixed text-start text-sm md:text-base">
                <thead>
                  <tr className="border-b border-text/10">
                    <th scope="col" className="w-32 px-5 py-3">
                      <span className="sr-only">key</span>
                    </th>
                    {LOCALE_SAMPLES.map(({ locale }, columnIndex) => (
                      <th
                        key={locale}
                        scope="col"
                        className="px-4 py-3 text-start"
                      >
                        <LocaleKey
                          locale={locale}
                          isActive={columnIndex === 0}
                        />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ROW_KEYS.map((rowKey, rowIndex) => (
                    <tr
                      key={rowKey}
                      className="border-b border-text/10 last:border-0"
                    >
                      <th
                        scope="row"
                        className="px-5 py-6 text-start font-mono text-xs font-normal text-muted-foreground"
                      >
                        {rowKey}
                      </th>
                      {LOCALE_SAMPLES.map(
                        ({ locale, lines, isRightToLeft }) => (
                          <td
                            key={locale}
                            lang={locale}
                            dir={isRightToLeft ? 'rtl' : 'ltr'}
                            className={cn(
                              'border-s border-text/10 px-4 py-6 align-top text-foreground',
                              locale === 'fr' && 'bg-text/5'
                            )}
                          >
                            {lines[rowIndex]}
                          </td>
                        )
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </WindowFrame>
        </m.div>
      </div>
    </section>
  );
};
