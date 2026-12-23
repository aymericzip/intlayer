import { animate, useReducedMotion } from 'framer-motion';
import { type FC, useLayoutEffect, useRef } from 'react';
import { getChartPaths, resample } from './chartPath';

/** ViewBox of the chart, stretched to its container. */
const CHART_SIZE = { width: 1200, height: 300 } as const;

type MorphingAreaProps = {
  /** Heights from 0 to 1, oldest first. Keep the same array between renders. */
  ratios: readonly number[];
};

/** Line with its light fill, moving to its new shape when the data changes. */
export const MorphingArea: FC<MorphingAreaProps> = ({ ratios }) => {
  const isMotionReduced = useReducedMotion();
  const lineRef = useRef<SVGPathElement>(null);
  const areaRef = useRef<SVGPathElement>(null);
  const displayedRatios = useRef(ratios);
  const paths = getChartPaths(ratios, CHART_SIZE);

  useLayoutEffect(() => {
    if (displayedRatios.current === ratios) return;
    const startRatios = resample(displayedRatios.current, ratios.length);

    const animation = animate(0, 1, {
      duration: isMotionReduced ? 0 : 0.6,
      ease: 'easeOut',
      onUpdate: (progress) => {
        displayedRatios.current = ratios.map(
          (ratio, index) =>
            startRatios[index] + (ratio - startRatios[index]) * progress
        );
        const { line, area } = getChartPaths(
          displayedRatios.current,
          CHART_SIZE
        );
        lineRef.current?.setAttribute('d', line);
        areaRef.current?.setAttribute('d', area);
      },
      onComplete: () => {
        displayedRatios.current = ratios;
      },
    });

    return () => animation.stop();
  }, [ratios, isMotionReduced]);

  return (
    <svg
      viewBox={`0 0 ${CHART_SIZE.width} ${CHART_SIZE.height}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      className="absolute inset-0 size-full overflow-visible"
    >
      <path ref={areaRef} d={paths.area} className="fill-text/8" />
      <path
        ref={lineRef}
        d={paths.line}
        fill="none"
        strokeWidth={2}
        strokeLinejoin="round"
        className="stroke-text [vector-effect:non-scaling-stroke]"
      />
    </svg>
  );
};
