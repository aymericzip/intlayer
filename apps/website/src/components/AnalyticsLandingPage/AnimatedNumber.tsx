import { animate, useReducedMotion } from 'framer-motion';
import { type FC, useLayoutEffect, useMemo, useRef } from 'react';
import { useLocale } from 'react-intlayer';

type AnimatedNumberProps = {
  value: number;
  /** Constant object, not one written in the JSX. */
  format?: Intl.NumberFormatOptions;
};

/** Localized number counting from its previous value to the new one. */
export const AnimatedNumber: FC<AnimatedNumberProps> = ({ value, format }) => {
  const { locale } = useLocale();
  const isMotionReduced = useReducedMotion();
  const textRef = useRef<HTMLSpanElement>(null);
  const displayedValue = useRef(value);
  const formatter = useMemo(
    () => new Intl.NumberFormat(locale, format),
    [locale, format]
  );

  useLayoutEffect(() => {
    const textNode = textRef.current?.firstChild;
    if (!textNode || displayedValue.current === value) return;

    const animation = animate(displayedValue.current, value, {
      duration: isMotionReduced ? 0 : 0.5,
      ease: 'easeOut',
      onUpdate: (current) => {
        displayedValue.current = current;
        textNode.nodeValue = formatter.format(
          format?.style === 'percent' ? current : Math.round(current)
        );
      },
      onComplete: () => {
        displayedValue.current = value;
      },
    });

    return () => animation.stop();
  }, [value, isMotionReduced, formatter, format]);

  return <span ref={textRef}>{formatter.format(value)}</span>;
};
