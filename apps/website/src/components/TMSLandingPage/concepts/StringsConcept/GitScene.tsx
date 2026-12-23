import {
  m,
  type MotionStyle,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { type FC, useRef } from 'react';
import { useIntlayer } from 'react-intlayer';
import { CodePanel } from '~/components/ProductLanding/CodePanel';
import {
  LocaleKey,
  ProductSection,
  SectionHeading,
  WindowFrame,
} from '~/components/ProductLanding/layout';

const REVIEW_DIFF = `  title: t({
    en: 'Your cart',
-   fr: 'Votre chariot',
+   fr: 'Votre panier',
  }),`;

/** The dashboard edit and its diff slide together into a single change. */
export const GitScene: FC = () => {
  const panelsRef = useRef<HTMLDivElement>(null);
  const isMotionReduced = useReducedMotion();
  const { strings } = useIntlayer('tms-concepts');
  const { scrollYProgress } = useScroll({
    target: panelsRef,
    offset: ['start end', 'center center'],
  });
  const editorY = useTransform(scrollYProgress, [0, 1], [120, 0]);
  const diffY = useTransform(scrollYProgress, [0, 1], [260, 0]);
  const getStyle = (style: MotionStyle) =>
    isMotionReduced ? undefined : style;

  return (
    <ProductSection className="mx-auto max-w-325 overflow-clip md:py-32">
      <SectionHeading
        title={strings.git.title}
        description={strings.git.description}
      />
      <div ref={panelsRef} className="grid gap-6 lg:grid-cols-2">
        <m.div style={getStyle({ y: editorY })} className="min-w-0">
          <WindowFrame
            title="cart / title"
            aside={<LocaleKey locale="fr" isActive />}
            className="h-full"
          >
            <div className="flex flex-col gap-3 p-6 md:p-10" lang="fr">
              <del className="text-2xl text-muted-foreground md:text-4xl">
                Votre chariot
              </del>
              <ins className="text-4xl font-medium text-foreground no-underline md:text-6xl">
                Votre panier
              </ins>
            </div>
          </WindowFrame>
        </m.div>
        <m.div dir="ltr" style={getStyle({ y: diffY })} className="min-w-0">
          <CodePanel
            label="src/cart/cart.content.ts"
            lang="diff"
            code={REVIEW_DIFF}
            className="h-full rounded-2xl"
          />
        </m.div>
      </div>
    </ProductSection>
  );
};
