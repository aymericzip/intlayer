/**
 * Generates the social preview images: the background of the `/api/og` card
 * and the GitHub repository preview (uploaded by hand in the repo settings).
 *
 * Run from the package root, then format:
 * `bun scripts/generateSocialPreviews.tsx && bun oxfmt src/utils/og-image`
 */
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { FC, ReactNode, SVGProps } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import satori, { type Font, type FontWeight } from 'satori';
import { LogoWithText } from '../src/components/Logo/LogoWithText';
import { AngularLogo } from '../src/components/TechLogo/logos/Angular';
import { AstroLogo } from '../src/components/TechLogo/logos/Astro';
import { NextJSLogo } from '../src/components/TechLogo/logos/Nextjs';
import { NuxtLogo } from '../src/components/TechLogo/logos/Nuxt';
import { ReactLogo } from '../src/components/TechLogo/logos/Reactjs';
import { SolidLogo } from '../src/components/TechLogo/logos/Solid';
import { SvelteLogo } from '../src/components/TechLogo/logos/Svelte';
import { VuejsLogo } from '../src/components/TechLogo/logos/Vuejs';
import {
  WORLD_MAP_HEIGHT,
  WORLD_MAP_WIDTH,
} from '../src/components/WorldMap/worldMap.utils';
import { WORLD_MAP_PATHS } from '../src/components/WorldMap/worldMapPaths';
import { projectCoordinates } from '../src/components/WorldMap/worldMapProjection';
import { renderPng, withRenderedSvg } from '../src/utils/og-image/renderPng';

const PACKAGE_ROOT = join(import.meta.dirname, '..');
const OG_ASSETS_PATH = join(PACKAGE_ROOT, 'src/utils/og-image/ogAssets.ts');
const GITHUB_PREVIEW_PATH = join(
  PACKAGE_ROOT,
  '../../../docs/assets/social_preview.png'
);

const BACKGROUND_COLOR = '#ffffff';
const INK_COLOR = '#0a0a0a';
const MUTED_COLOR = '#737373';

/** Distance between two squares of the globe, and the gap that parts them. */
const CELL_SIZE = 16;
const CELL_GAP = 4;

/** Keeps the globe behind the text. */
const GLOBE_OPACITY = 0.62;

/** Point of the Earth facing the viewer, in degrees. */
const GLOBE_LONGITUDE = 18;
const GLOBE_LATITUDE = 24;

/** Squares are grouped in this many opacity steps, one SVG path each. */
const OPACITY_STEPS = 24;

const MASK_SCALE = 2;
const DEGREES_TO_RADIANS = Math.PI / 180;

const FRAMEWORK_LOGOS: FC<SVGProps<SVGSVGElement>>[] = [
  ReactLogo,
  NextJSLogo,
  VuejsLogo,
  NuxtLogo,
  SvelteLogo,
  AngularLogo,
  SolidLogo,
  AstroLogo,
];

/** Deterministic 2D hash in [0, 1), as in the Studio header pattern. */
const hash2d = (x: number, y: number, seed: number): number => {
  let hash =
    Math.imul(x, 374761393) +
    Math.imul(y, 668265263) +
    Math.imul(seed, 1442695041);
  hash = Math.imul(hash ^ (hash >>> 13), 1274126177);
  hash ^= hash >>> 16;
  return (hash >>> 0) / 4294967296;
};

/** Smooth value noise in [0, 1): clusters the squares into patches. */
const valueNoise = (x: number, y: number, seed: number): number => {
  const column = Math.floor(x);
  const row = Math.floor(y);
  const xFraction = x - column;
  const yFraction = y - row;
  const u = xFraction * xFraction * (3 - 2 * xFraction);
  const v = yFraction * yFraction * (3 - 2 * yFraction);
  const topLeft = hash2d(column, row, seed);
  const topRight = hash2d(column + 1, row, seed);
  const bottomLeft = hash2d(column, row + 1, seed);
  const bottomRight = hash2d(column + 1, row + 1, seed);
  return (
    topLeft +
    (topRight - topLeft) * u +
    (bottomLeft - topLeft) * v +
    (topLeft - topRight - bottomLeft + bottomRight) * u * v
  );
};

type IsLand = (longitude: number, latitude: number) => boolean;

/** Rasterizes the world map outlines into a land lookup. */
const createLandLookup = (): Promise<IsLand> =>
  withRenderedSvg(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WORLD_MAP_WIDTH} ${WORLD_MAP_HEIGHT}">${Object.values(
      WORLD_MAP_PATHS
    )
      .map((path) => `<path d="${path}"/>`)
      .join('')}</svg>`,
    WORLD_MAP_WIDTH * MASK_SCALE,
    (image) => {
      const { width, height } = image;
      const pixels = Uint8Array.from(image.pixels);

      return (longitude, latitude) => {
        const [mapX, mapY] = projectCoordinates(longitude, latitude);
        const x = Math.round(mapX * MASK_SCALE);
        const y = Math.round(mapY * MASK_SCALE);
        if (x < 0 || y < 0 || x >= width || y >= height) return false;
        return (pixels[(y * width + x) * 4 + 3] ?? 0) > 100;
      };
    }
  );

type Globe = { centerX: number; centerY: number; radius: number };

/** Intensity in [0, 1] of the square at a pixel, 0 outside of the globe. */
const getGlobeLevel = (
  globe: Globe,
  isLand: IsLand,
  column: number,
  row: number
): number => {
  // Inverse orthographic projection of the square center.
  const x = ((column + 0.5) * CELL_SIZE - globe.centerX) / globe.radius;
  const y = -((row + 0.5) * CELL_SIZE - globe.centerY) / globe.radius;
  const distanceSquared = x * x + y * y;
  if (distanceSquared > 1) return 0;

  const z = Math.sqrt(1 - distanceSquared);
  const tilt = GLOBE_LATITUDE * DEGREES_TO_RADIANS;
  const latitude =
    Math.asin(y * Math.cos(tilt) + z * Math.sin(tilt)) / DEGREES_TO_RADIANS;
  const rotation =
    Math.atan2(x, z * Math.cos(tilt) - y * Math.sin(tilt)) / DEGREES_TO_RADIANS;
  const longitude = ((GLOBE_LONGITUDE + rotation + 540) % 360) - 180;

  if (!isLand(longitude, latitude)) return 0.07 + 0.04 * hash2d(column, row, 5);

  const light = Math.max(0, x * 0.45 + y * 0.45 + z * 0.75);
  const sparkle =
    (0.35 + valueNoise(column / 4, row / 3, 1337)) *
    (hash2d(column, row, 7331) < 0.84 ? 1 : 0.45);
  return Math.min(0.8, 0.88 * (0.18 + 0.95 * light ** 1.4) * sparkle);
};

/** Draws the globe as squares that grow and darken with the intensity. */
const createGlobeSvg = (
  width: number,
  height: number,
  globe: Globe,
  isLand: IsLand
): string => {
  const pathByStep = new Map<number, string>();

  for (let row = 0; row * CELL_SIZE < height; row++) {
    for (let column = 0; column * CELL_SIZE < width; column++) {
      const level = getGlobeLevel(globe, isLand, column, row);
      const step = Math.round(level * OPACITY_STEPS);
      if (step < 1) continue;

      const growth = 0.22 + 0.78 * Math.min(1, level * 2.4) ** 0.6;
      const size = Number(((CELL_SIZE - CELL_GAP) * growth).toFixed(1));
      const offset = (CELL_SIZE - size) / 2;
      const x = (column * CELL_SIZE + offset).toFixed(2);
      const y = (row * CELL_SIZE + offset).toFixed(2);
      pathByStep.set(
        step,
        `${pathByStep.get(step) ?? ''}M${x} ${y}h${size}v${size}h-${size}z`
      );
    }
  }

  const paths = Array.from(
    pathByStep,
    ([step, path]) =>
      `<path d="${path}" fill="${INK_COLOR}" fill-opacity="${((step / OPACITY_STEPS) * GLOBE_OPACITY).toFixed(3)}"/>`
  );
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${paths.join('')}</svg>`;
};

const toDataUri = (svg: string): string =>
  `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;

/** satori only draws SVG components as images, where `currentColor` is lost. */
const getLogoSrc = (
  Logo: FC<SVGProps<SVGSVGElement>>,
  size?: SVGProps<SVGSVGElement>
): string =>
  toDataUri(
    renderToStaticMarkup(<Logo {...size} />).replace(/currentColor/g, INK_COLOR)
  );

type PreviewLayout = {
  width: number;
  height: number;
  globe: Globe;
  /** Left margin of the logo and the icons. */
  paddingX: number;
  /** Distance from the top to the logo, and from the icons to the bottom. */
  paddingY: number;
  logoWidth: number;
  iconSize: number;
  iconGap: number;
};

/** Card shared by both previews: logo, globe, framework icons and `children`. */
const createPreview = (
  layout: PreviewLayout,
  isLand: IsLand,
  children?: ReactNode
): ReactNode => {
  const { width, height, paddingX, paddingY, logoWidth, iconSize } = layout;
  return (
    <div
      style={{
        display: 'flex',
        position: 'relative',
        width,
        height,
        background: BACKGROUND_COLOR,
        fontFamily: 'Geist',
      }}
    >
      <img
        src={toDataUri(createGlobeSvg(width, height, layout.globe, isLand))}
        alt=""
        width={width}
        height={height}
        style={{ position: 'absolute', top: 0, left: 0 }}
      />
      <img
        src={getLogoSrc(LogoWithText)}
        alt=""
        width={logoWidth}
        height={(logoWidth * 517) / 2704}
        style={{ position: 'absolute', top: paddingY, left: paddingX }}
      />
      {children}
      <div
        style={{
          display: 'flex',
          position: 'absolute',
          bottom: paddingY,
          left: paddingX,
          gap: layout.iconGap,
        }}
      >
        {FRAMEWORK_LOGOS.map((Logo) => (
          <img
            key={Logo.name}
            src={getLogoSrc(Logo, { width: 200, height: 200 })}
            alt=""
            width={iconSize}
            height={iconSize}
          />
        ))}
      </div>
    </div>
  );
};

const PRINTABLE_ASCII = Array.from({ length: 95 }, (_, index) =>
  String.fromCharCode(32 + index)
).join('');

/** Downloads the printable ASCII subset of Geist, as TrueType. */
const fetchGeist = async (weight: FontWeight): Promise<ArrayBuffer> => {
  const query = new URLSearchParams({
    family: `Geist:wght@${weight}`,
    text: PRINTABLE_ASCII,
  });
  const cssResponse = await fetch(`https://fonts.googleapis.com/css2?${query}`);
  const css = await cssResponse.text();
  const fontUrl = css.match(/src: url\((.+?)\)/)?.[1];
  if (!fontUrl) throw new Error(`No Geist ${weight} font in: ${css}`);

  const fontResponse = await fetch(fontUrl);
  if (!fontResponse.ok) {
    throw new Error(`${fontUrl} answered ${fontResponse.status}`);
  }
  return fontResponse.arrayBuffer();
};

/** Replaces the value of a base64 constant of `ogAssets.ts`. */
const replaceAsset = (
  source: string,
  name: string,
  data: ArrayBuffer
): string => {
  const pattern = new RegExp(`(export const ${name} =\\s*)'[^']*'`);
  if (!pattern.test(source)) throw new Error(`${name} not found`);
  return source.replace(pattern, `$1'${Buffer.from(data).toString('base64')}'`);
};

const [isLand, regularFont, mediumFont] = await Promise.all([
  createLandLookup(),
  fetchGeist(400),
  fetchGeist(500),
]);
const fonts: Font[] = [
  { name: 'Geist', data: regularFont, weight: 400, style: 'normal' },
  { name: 'Geist', data: mediumFont, weight: 500, style: 'normal' },
];

const renderPreview = async (
  layout: PreviewLayout,
  children?: ReactNode
): Promise<ArrayBuffer> => {
  const { width, height } = layout;
  const svg = await satori(createPreview(layout, isLand, children), {
    width,
    height,
    fonts,
  });
  return renderPng(svg, width);
};

const ogBackground = await renderPreview({
  width: 1200,
  height: 630,
  globe: { centerX: 935, centerY: 325, radius: 325 },
  paddingX: 72,
  paddingY: 48,
  logoWidth: 390,
  iconSize: 48,
  iconGap: 32,
});

const githubPreview = await renderPreview(
  {
    width: 1280,
    height: 640,
    globe: { centerX: 1005, centerY: 325, radius: 355 },
    paddingX: 80,
    paddingY: 60,
    logoWidth: 300,
    iconSize: 52,
    iconGap: 34,
  },
  <div
    style={{
      display: 'flex',
      flexDirection: 'column',
      gap: 24,
      position: 'absolute',
      top: 172,
      left: 80,
      width: 530,
    }}
  >
    <span
      style={{
        fontSize: 64,
        fontWeight: 500,
        lineHeight: 1.06,
        letterSpacing: '-0.045em',
        color: INK_COLOR,
        whiteSpace: 'pre-wrap',
      }}
    >
      {'The i18n layer\nfor any framework'}
    </span>
    <span
      style={{
        fontSize: 27,
        lineHeight: 1.38,
        letterSpacing: '-0.015em',
        color: MUTED_COLOR,
        whiteSpace: 'pre-wrap',
      }}
    >
      {
        'Per-component or centralized content.\nWorks with your i18next, next-intl\nor vue-i18n API.'
      }
    </span>
  </div>
);

let ogAssets = await readFile(OG_ASSETS_PATH, 'utf8');
ogAssets = replaceAsset(ogAssets, 'FONT_GEIST_REGULAR_BASE64', regularFont);
ogAssets = replaceAsset(ogAssets, 'FONT_GEIST_MEDIUM_BASE64', mediumFont);
ogAssets = replaceAsset(ogAssets, 'OG_BACKGROUND_PNG_BASE64', ogBackground);

await writeFile(OG_ASSETS_PATH, ogAssets);
await writeFile(GITHUB_PREVIEW_PATH, Buffer.from(githubPreview));
