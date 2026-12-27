import { AnimatedNumber } from '@intlayer/design-system/animated-number';
import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductSection } from '~/components/ProductLanding/layout';
import { EASE_OUT, Reveal } from '~/components/ProductLanding/motion';
import { m, useReducedMotion } from '~/motion';
import { BUNDLE_SIZES, LARGEST_BUNDLE } from './rendererSizes';

/** One bar per renderer, the lightest first. */
export const BundleSizes: FC = () => {
  const { size } = useIntlayer('markdown-landing');
  const isMotionReduced = useReducedMotion();

  return (
    <ProductSection id="benchmark" className="py-16 md:py-28">
      <Reveal>
        <h2 className="max-w-3xl text-4xl leading-tight font-medium text-balance [word-break:auto-phrase] text-foreground md:text-6xl">
          {size.title}
        </h2>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
          {size.description}
        </p>
      </Reveal>

      <dl className="mt-12 flex flex-col gap-7 md:mt-16">
        {BUNDLE_SIZES.map(({ name, kilobytes }, sizeIndex) => {
          const isIntlayer = sizeIndex === 0;

          return (
            <div
              key={name}
              className={cn(
                'grid grid-cols-[1fr_auto] items-baseline gap-x-4 gap-y-2',
                isIntlayer ? 'text-foreground' : 'text-muted-foreground'
              )}
            >
              <dt className={cn('text-base', isIntlayer && 'font-medium')}>
                {name}
              </dt>
              <dd
                dir="ltr"
                className={cn(
                  'text-base tabular-nums',
                  isIntlayer && 'font-medium'
                )}
              >
                <AnimatedNumber value={Math.round(kilobytes)} /> {size.unit}
              </dd>
              <div
                aria-hidden
                className="col-span-2 h-5 border-s border-text/30 md:h-7"
              >
                <m.div
                  initial={isMotionReduced ? false : { scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, amount: 0.8 }}
                  transition={{
                    duration: 0.9,
                    delay: sizeIndex * 0.08,
                    ease: EASE_OUT,
                  }}
                  style={{ width: `${(kilobytes / LARGEST_BUNDLE) * 100}%` }}
                  className={cn(
                    'h-full rounded-e-sm ltr:origin-left rtl:origin-right',
                    isIntlayer ? 'bg-text' : 'bg-text/20'
                  )}
                />
              </div>
            </div>
          );
        })}
      </dl>

      <p className="mt-10 max-w-2xl text-sm leading-6 text-muted-foreground">
        {size.method}
      </p>
    </ProductSection>
  );
};
