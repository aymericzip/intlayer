import type { ExperimentArm } from '@intlayer/backend-contract/experiment';

/** Classes painting an arm: its dot and its line on the chart. */
export type ArmColor = { dot: string; line: string };

/** The control wears the text color: it is the reference, not a contender. */
const CONTROL_COLOR: ArmColor = { dot: 'bg-text', line: 'stroke-text' };

/**
 * Colors of the other arms, in a fixed order checked for color blindness on
 * both themes.
 */
const CONTENDER_COLORS: ArmColor[] = [
  {
    dot: 'bg-[#257de0] dark:bg-[#338ced]',
    line: 'stroke-[#257de0] dark:stroke-[#338ced]',
  },
  {
    dot: 'bg-[#f47230] dark:bg-[#e76624]',
    line: 'stroke-[#f47230] dark:stroke-[#e76624]',
  },
  {
    dot: 'bg-[#00b894] dark:bg-[#00a888]',
    line: 'stroke-[#00b894] dark:stroke-[#00a888]',
  },
  {
    dot: 'bg-[#f2a600] dark:bg-[#d28e05]',
    line: 'stroke-[#f2a600] dark:stroke-[#d28e05]',
  },
  {
    dot: 'bg-[#ee7fac] dark:bg-[#e24d8b]',
    line: 'stroke-[#ee7fac] dark:stroke-[#e24d8b]',
  },
  {
    dot: 'bg-[#008a17] dark:bg-[#0aac23]',
    line: 'stroke-[#008a17] dark:stroke-[#0aac23]',
  },
  {
    dot: 'bg-[#6a4ce2] dark:bg-[#9887ef]',
    line: 'stroke-[#6a4ce2] dark:stroke-[#9887ef]',
  },
];

/**
 * Color of each arm, by index: the text color for the control, then one hue
 * per other arm.
 *
 * @param arms - Arms of the experiment, in their saved order.
 */
export const getArmColors = (
  arms: readonly Pick<ExperimentArm, 'isControl'>[]
): ArmColor[] => {
  let contenderIndex = 0;

  return arms.map((arm) => {
    if (arm.isControl) return CONTROL_COLOR;

    const color = CONTENDER_COLORS[contenderIndex % CONTENDER_COLORS.length];
    contenderIndex += 1;

    return color;
  });
};
