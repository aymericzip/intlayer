/**
 * Star history of a repository, read back from its star-history.com chart.
 *
 * GitHub dates the stars of a repository for its admins only. star-history.com
 * still samples them, and serves the result as an SVG: a line through 15 to 30
 * points, the last one being today's total. The end of each path segment is
 * one of those points, and the axis ticks give the scales back.
 */
import {
  createMonthlySeries,
  type MonthlySeries,
  toMonthIndex,
} from '../src/utils/monthlySeries.ts';

const MONTHS = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
];

export const getStarHistoryUrl = (repository: string): string =>
  `https://api.star-history.com/svg?repos=${repository}&type=date`;

/** Arguments per path command. */
const ARGUMENTS: Record<string, number> = {
  m: 2,
  l: 2,
  h: 1,
  v: 1,
  c: 6,
  s: 4,
  q: 4,
  t: 2,
  a: 7,
  z: 0,
};

/** End point of every segment of an SVG path (absolute coordinates). */
export const pathEndPoints = (d: string): [number, number][] => {
  const points: [number, number][] = [];
  let index = 0;
  let x = 0;
  let y = 0;
  let startX = 0;
  let startY = 0;

  const skip = () => {
    while (index < d.length && /[\s,]/.test(d[index])) index++;
  };
  const readNumber = (): number => {
    skip();
    const match = /^[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/.exec(
      d.slice(index)
    );
    if (!match) throw new Error(`Bad path number at ${index}`);
    index += match[0].length;
    return Number(match[0]);
  };
  // Arc flags may be written without separators (`a5 5 0 0041 2`).
  const readFlag = (): number => {
    skip();
    const char = d[index++];
    if (char !== '0' && char !== '1')
      throw new Error(`Bad arc flag at ${index}`);
    return Number(char);
  };
  const hasNumber = () => {
    skip();
    return index < d.length && /[-+.\d]/.test(d[index]);
  };

  let command = '';
  while (index < d.length) {
    skip();
    if (index >= d.length) break;
    if (/[a-zA-Z]/.test(d[index])) {
      command = d[index++];
    } else if (!command) {
      throw new Error('Path without a command');
    }
    const lower = command.toLowerCase();
    const relative = command === lower;
    const count = ARGUMENTS[lower];
    if (count === undefined) throw new Error(`Unknown path command ${command}`);

    if (lower === 'z') {
      x = startX;
      y = startY;
      continue;
    }

    const args: number[] = [];
    for (let position = 0; position < count; position++) {
      args.push(
        lower === 'a' && (position === 3 || position === 4)
          ? readFlag()
          : readNumber()
      );
    }

    if (lower === 'h') {
      x = relative ? x + args[0] : args[0];
    } else if (lower === 'v') {
      y = relative ? y + args[0] : args[0];
    } else {
      const [endX, endY] = args.slice(-2);
      x = relative ? x + endX : endX;
      y = relative ? y + endY : endY;
    }
    if (lower === 'm') {
      startX = x;
      startY = y;
      // Further pairs after a moveto are linetos.
      command = relative ? 'l' : 'L';
    }
    points.push([x, y]);
    if (!hasNumber() && index < d.length && !/[a-zA-Z]/.test(d[index])) break;
  }
  return points;
};

const attribute = (tag: string, name: string): string | null =>
  new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1] ?? null;

const translate = (tag: string): [number, number] | null => {
  const match = /translate\(\s*([-\d.e]+)[\s,]+([-\d.e]+)\s*\)/.exec(
    attribute(tag, 'transform') ?? ''
  );
  return match ? [Number(match[1]), Number(match[2])] : null;
};

/** `2K` → 2000, `1.5M` → 1500000, `500` → 500; null when not a count. */
const parseCount = (label: string): number | null => {
  const match = /^([\d.,]+)\s*([kKmM]?)$/.exec(label.trim());
  if (!match) return label.trim() === '' ? 0 : null;
  const value = Number(match[1].replace(/,/g, ''));
  const unit = match[2].toLowerCase();
  return value * (unit === 'k' ? 1e3 : unit === 'm' ? 1e6 : 1);
};

/**
 * Date of each x tick label (d3's multi-scale format: `2024`, `April`,
 * `Apr 07`), the year carried from the closest year tick.
 */
const tickTimes = (labels: string[], now: Date): (number | null)[] => {
  const firstYearIndex = labels.findIndex((label) =>
    /^\d{4}$/.test(label.trim())
  );
  let year =
    firstYearIndex === -1
      ? now.getUTCFullYear()
      : Number(labels[firstYearIndex].trim()) - 1;
  const parsed = labels.map((raw) => {
    const label = raw.trim();
    if (/^\d{4}$/.test(label)) {
      year = Number(label);
      return Date.UTC(year, 0, 1);
    }
    const month = MONTHS.findIndex((name) =>
      name.startsWith(label.slice(0, 3).toLowerCase())
    );
    if (month === -1 || label.length < 3) return null;
    const day = /\s(\d{1,2})$/.exec(label)?.[1];
    return Date.UTC(year, month, day ? Number(day) : 1);
  });
  // No year tick at all: the last tick is at most today.
  if (firstYearIndex === -1) {
    const last = parsed.filter((time): time is number => time !== null).at(-1);
    if (last !== undefined && last > now.getTime()) {
      return parsed.map((time) =>
        time === null
          ? null
          : new Date(time).setUTCFullYear(new Date(time).getUTCFullYear() - 1)
      );
    }
  }
  return parsed;
};

/** Linear scale through two `[position, value]` points. */
const createScale = (
  [positionA, valueA]: [number, number],
  [positionB, valueB]: [number, number]
) => {
  const slope = (valueB - valueA) / (positionB - positionA);
  return (position: number): number => valueA + (position - positionA) * slope;
};

/** Star total on a day, `YYYY-MM-DD`. */
export type StarSample = [day: string, stars: number];

/**
 * `[YYYY-MM-DD, stars]` points of a star-history.com chart (one repository,
 * date axis, linear scale), oldest first; null when the chart cannot be read
 * (no data, error image, unexpected layout).
 */
export const parseStarHistorySvg = (
  svg: string,
  now = new Date()
): StarSample[] | null => {
  const plain = svg.replace(/<style>[\s\S]*?<\/style>/g, '');
  const xAxis = /<g[^>]*class="xaxis"[^>]*>([\s\S]*?)<g[^>]*class="yaxis"/.exec(
    plain
  )?.[1];
  const yAxis =
    /<g[^>]*class="yaxis"[^>]*>([\s\S]*?)<path[^>]*fill="none"[^>]*stroke="#/.exec(
      plain
    )?.[1];
  const line =
    /<path[^>]*fill="none"[^>]*stroke="#[0-9a-fA-F]{3,8}"[^>]*\sd="([^"]+)"/.exec(
      plain
    )?.[1] ??
    /<path[^>]*\sd="([^"]+)"[^>]*fill="none"[^>]*stroke="#[0-9a-fA-F]{3,8}"/.exec(
      plain
    )?.[1];
  if (!xAxis || !yAxis || !line) return null;

  // d3 axes draw ticks at `scale(value) + 0.5` (crisp lines).
  const xTicks = [...xAxis.matchAll(/<text([^>]*)>([^<]*)<\/text>/g)]
    .map(([, tag, label]) => ({ x: translate(tag)?.[0], label }))
    .filter(
      (tick): tick is { x: number; label: string } => tick.x !== undefined
    );
  const times = tickTimes(
    xTicks.map((tick) => tick.label),
    now
  );
  const xKnown = xTicks
    .map((tick, index) => ({ position: tick.x - 0.5, time: times[index] }))
    .filter(
      (tick): tick is { position: number; time: number } => tick.time !== null
    );

  const yKnown = [...yAxis.matchAll(/<text([^>]*)>([^<]*)<\/text>/g)]
    .map(([, tag, label]) => ({
      position: (translate(tag)?.[1] ?? Number.NaN) - 0.5,
      value: parseCount(label),
    }))
    .filter(
      (tick): tick is { position: number; value: number } =>
        tick.value !== null && Number.isFinite(tick.position)
    );
  if (xKnown.length < 2 || yKnown.length < 2) return null;

  const [firstX, lastX] = [xKnown[0], xKnown[xKnown.length - 1]];
  const [firstY, lastY] = [yKnown[0], yKnown[yKnown.length - 1]];
  const toTime = createScale(
    [firstX.position, firstX.time],
    [lastX.position, lastX.time]
  );
  const toValue = createScale(
    [firstY.position, firstY.value],
    [lastY.position, lastY.value]
  );

  let ends: [number, number][];
  try {
    ends = pathEndPoints(line);
  } catch {
    return null;
  }

  const byDay = new Map<string, number>();
  for (const [x, y] of ends) {
    const time = Math.min(toTime(x), now.getTime());
    const day = new Date(time).toISOString().slice(0, 10);
    byDay.set(day, Math.max(0, Math.round(toValue(y))));
  }
  const points: StarSample[] = [...byDay].sort(([dayA], [dayB]) =>
    dayA.localeCompare(dayB)
  );
  // Rounding must not make a total go down
  for (let index = 1; index < points.length; index++) {
    if (points[index][1] < points[index - 1][1])
      points[index][1] = points[index - 1][1];
  }
  return points.length >= 2 ? points : null;
};

/**
 * Star total at the end of each month, read on the line joining the samples:
 * the values between two samples are estimates.
 */
export const interpolateStarHistory = (
  samples: StarSample[],
  lastMonthIndex: number
): MonthlySeries | null => {
  const points = samples.map(([day, stars]) => ({
    time: Date.parse(day),
    stars,
  }));
  const [firstSample] = samples;
  if (!firstSample) return null;

  const firstMonthIndex = toMonthIndex(firstSample[0]);
  const values: number[] = [];

  for (
    let monthIndex = firstMonthIndex;
    monthIndex <= lastMonthIndex;
    monthIndex++
  ) {
    const monthEnd = Date.UTC(
      Math.floor(monthIndex / 12),
      (monthIndex % 12) + 1
    );
    const nextIndex = points.findIndex(({ time }) => time >= monthEnd);
    const next = points[nextIndex] ?? points[points.length - 1];
    const previous = points[nextIndex - 1] ?? next;

    values.push(
      previous.time === next.time
        ? next.stars
        : Math.round(
            createScale(
              [previous.time, previous.stars],
              [next.time, next.stars]
            )(monthEnd)
          )
    );
  }

  return createMonthlySeries(firstMonthIndex, values);
};
