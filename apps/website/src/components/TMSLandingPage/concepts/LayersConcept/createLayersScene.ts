import { getStoryPosition } from '~/components/ProductStory/storyPosition';
import { LOCALE_SAMPLES } from '../localeSamples';
import {
  type Camera,
  createHalfCircle,
  createRotation,
  getConvexHull,
  getPillOutline,
  type Point2D,
  projectPoint,
} from './projection';
import { getLayerPosition } from './storyProgress';

const BAR_HEIGHT = 0.9;
const BAR_PITCH = 1.75;
const BAR_DEPTH = 0.17;
const BAR_BEVEL = 0.035;
/** Half of the thickness of a bar, bevels included. */
const BAR_HALF_DEPTH = BAR_DEPTH / 2 + BAR_BEVEL;
const BAR_END = createHalfCircle(20);
/** Widths of the three bars of the Intlayer logo. */
const LOGO_WIDTHS = [3.35, 4.7, 2.7] as const;
const LOGO_HALF_WIDTH = 2.35;
const TEXT_HALF_WIDTH = 3;
const TEXT_PADDING = 0.42;
const TEXT_SIZE = 0.4;
/** Resolution of the cached labels, in pixels per world unit. */
const TEXT_RESOLUTION = 220;
const CAMERA_DISTANCE = 24;
/** Vertical field of view of the camera, in radians. */
const CAMERA_FIELD_OF_VIEW = (26 * Math.PI) / 180;
/** Direction of the light, from the scene: above, left and in front. */
const LIGHT = { x: -0.33, y: 0.58, z: 0.745 };
/** Layer pulled out of the stack by the review step. */
const REVIEWED_LAYER = 1;
const LAYER_COUNT = LOCALE_SAMPLES.length;
const MIDDLE_LAYER = (LAYER_COUNT - 1) / 2;

type LayerPose = { x: number; y: number; z: number };

type StoryStep = {
  rotationX: number;
  rotationY: number;
  scale: number;
  /** Bars take the shape of the logo, of the source text or of their locale. */
  widths: 'logo' | 'source' | 'locale';
  /** Text opacity of a layer. */
  text: (layerIndex: number) => number;
  layer: (layerIndex: number) => LayerPose;
  /** How much the reviewed layer takes the accent color. */
  accent: number;
  /** How much the other layers fade into the page. */
  fade: number;
};

const packedLayer = (layerIndex: number): LayerPose => ({
  x: 0,
  y: 0,
  z: (MIDDLE_LAYER - layerIndex) * (BAR_DEPTH + BAR_BEVEL * 2),
});

/** One entry per anchor of the page: the hero, then the four steps. */
const STORY: readonly StoryStep[] = [
  {
    rotationX: 0.3,
    rotationY: -0.62,
    scale: 1.12,
    widths: 'logo',
    text: () => 0,
    layer: packedLayer,
    accent: 0,
    fade: 0,
  },
  {
    rotationX: 0.06,
    rotationY: -0.16,
    scale: 1.05,
    widths: 'source',
    text: (layerIndex) => (layerIndex === 0 ? 1 : 0),
    layer: packedLayer,
    accent: 0,
    fade: 0,
  },
  {
    rotationX: 0.42,
    rotationY: -0.72,
    scale: 0.68,
    widths: 'locale',
    text: () => 1,
    layer: (layerIndex) => ({
      x: 0.5,
      y: 0,
      z: (MIDDLE_LAYER - layerIndex) * 2.1,
    }),
    accent: 0,
    fade: 0,
  },
  {
    rotationX: 0.16,
    rotationY: -0.34,
    scale: 0.82,
    widths: 'locale',
    text: () => 1,
    layer: (layerIndex) =>
      layerIndex === REVIEWED_LAYER
        ? { x: 0, y: 0, z: 4 }
        : {
            x: 0.4,
            y: 0.2,
            z: -3 - (layerIndex > REVIEWED_LAYER ? layerIndex - 1 : 0) * 1.1,
          },
    accent: 1,
    fade: 0.5,
  },
  {
    rotationX: 0.3,
    rotationY: 0.62,
    scale: 1.12,
    widths: 'logo',
    text: () => 0,
    layer: packedLayer,
    accent: 1,
    fade: 0,
  },
];

/** Red, green and blue channels, from 0 to 255. */
type Color = readonly [number, number, number];

const WHITE: Color = [255, 255, 255];
const BLACK: Color = [0, 0, 0];
const GRAY: Color = [128, 128, 128];

const mixColors = (start: Color, end: Color, share: number): Color => [
  start[0] + (end[0] - start[0]) * share,
  start[1] + (end[1] - start[1]) * share,
  start[2] + (end[2] - start[2]) * share,
];

const toCssColor = ([red, green, blue]: Color): string =>
  `rgb(${Math.round(red)} ${Math.round(green)} ${Math.round(blue)})`;

const lerp = (start: number, end: number, share: number): number =>
  start + (end - start) * share;

/** Resolves any CSS color, `oklch()` included, into its channels. */
const readCssColor = (cssColor: string): Color => {
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return GRAY;

  context.fillStyle = cssColor;
  context.fillRect(0, 0, 1, 1);
  const [red, green, blue] = context.getImageData(0, 0, 1, 1).data;

  return [red, green, blue];
};

/** Fills a polygon, shaded from its top left to its bottom right corner. */
const fillShape = (
  context: CanvasRenderingContext2D,
  points: readonly Point2D[],
  startColor: Color,
  endColor: Color
): void => {
  const horizontal = points.map(({ x }) => x);
  const vertical = points.map(({ y }) => y);
  const gradient = context.createLinearGradient(
    Math.min(...horizontal),
    Math.min(...vertical),
    Math.max(...horizontal),
    Math.max(...vertical)
  );
  gradient.addColorStop(0, toCssColor(startColor));
  gradient.addColorStop(1, toCssColor(endColor));

  context.fillStyle = gradient;
  context.beginPath();
  for (const { x, y } of points) context.lineTo(x, y);
  context.fill();
};

/** Text of a bar, cached as an image: redrawing glyphs each frame is slow. */
type Label = {
  image: HTMLCanvasElement;
  text: string;
  /** Width of the bar holding the text, in world units. */
  textWidth: number;
  /** Color currently painted in the image. */
  color: string;
};

const createLabel = (text: string, font: string): Label => {
  const image = document.createElement('canvas');
  const context = image.getContext('2d');
  if (context) context.font = font;
  const width =
    (context?.measureText(text).width ?? TEXT_RESOLUTION) / TEXT_RESOLUTION;
  image.width = Math.ceil(width * TEXT_RESOLUTION) + 8;
  image.height = Math.ceil(BAR_HEIGHT * TEXT_RESOLUTION);

  return { image, text, textWidth: width + TEXT_PADDING * 2, color: '' };
};

/** Repaints the image of a label when its color changes. */
const paintLabel = (
  label: Label,
  color: string,
  font: string,
  isRightToLeft: boolean
): HTMLCanvasElement => {
  const { image, text } = label;
  const context = image.getContext('2d');
  if (!context || label.color === color) return image;

  context.clearRect(0, 0, image.width, image.height);
  context.font = font;
  context.fillStyle = color;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.direction = isRightToLeft ? 'rtl' : 'ltr';
  context.fillText(text, image.width / 2, image.height * 0.52);
  label.color = color;

  return image;
};

type LayersSceneOptions = {
  canvas: HTMLCanvasElement;
  /** Page sections driving the story, in order. */
  anchors: readonly HTMLElement[];
  /** Jumps between steps instead of following the scroll. */
  isMotionReduced: boolean;
};

/**
 * Draws the Intlayer logo as a stack of locale layers driven by the scroll,
 * in perspective on a 2D canvas.
 *
 * Frames are requested only while the scene moves: a page at rest costs
 * nothing. The native scroll is read, never intercepted.
 *
 * @returns A function releasing every listener.
 * @throws When the canvas cannot provide a 2D context.
 */
export const createLayersScene = ({
  canvas,
  anchors,
  isMotionReduced,
}: LayersSceneOptions): (() => void) => {
  const context = canvas.getContext('2d');
  if (!context) throw new Error('2D canvas is not supported');

  const { fontFamily } = getComputedStyle(document.body);
  const font = `500 ${TEXT_SIZE * TEXT_RESOLUTION}px ${fontFamily}`;
  const layers = LOCALE_SAMPLES.map(({ lines, isRightToLeft = false }) => ({
    isRightToLeft,
    bars: lines.map((text) => createLabel(text, font)),
  }));

  let inkColor = BLACK;
  let paperColor = WHITE;
  let accentColor = GRAY;
  let isInkLight = false;

  const readTheme = () => {
    const styles = getComputedStyle(document.documentElement);
    inkColor = readCssColor(styles.getPropertyValue('--foreground'));
    paperColor = readCssColor(styles.getPropertyValue('--background'));
    accentColor = readCssColor(styles.getPropertyValue('--primary'));
    isInkLight = inkColor[0] + inkColor[1] + inkColor[2] > 384;
  };

  let centers: number[] = [];
  let position = -1;
  let frame = 0;
  let previousTime = 0;
  let baseScale = 1;
  /** Horizontal shift of the stack, in world units. */
  let stackOffset = 0;
  let camera: Camera = {
    distance: CAMERA_DISTANCE,
    focalScale: 1,
    center: { x: 0, y: 0 },
  };
  /** Share of the viewport height where the text of a step is read. */
  let readingLine = 0.5;

  const getTarget = (): number => {
    const target = getStoryPosition(
      centers,
      window.scrollY + window.innerHeight * readingLine
    );
    return isMotionReduced ? Math.round(target) : target;
  };

  const getBarPlacement = (
    step: StoryStep,
    layerIndex: number,
    barIndex: number
  ): { width: number; x: number } => {
    const { bars, isRightToLeft } = layers[layerIndex];

    if (step.widths === 'logo') {
      const width = LOGO_WIDTHS[barIndex];
      return { width, x: width / 2 - LOGO_HALF_WIDTH };
    }

    const isLocale = step.widths === 'locale';
    const width = (isLocale ? bars : layers[0].bars)[barIndex].textWidth;
    const start = width / 2 - TEXT_HALF_WIDTH;

    return { width, x: isLocale && isRightToLeft ? -start : start };
  };

  const render = () => {
    const from = STORY[Math.floor(position)];
    const to = STORY[Math.min(Math.floor(position) + 1, STORY.length - 1)];
    const share = position - Math.floor(position);

    const rotationX = lerp(from.rotationX, to.rotationX, share);
    const rotationY = lerp(from.rotationY, to.rotationY, share);
    const scale = baseScale * lerp(from.scale, to.scale, share);

    const rotate = createRotation(rotationX, rotationY);

    /** Screen position of a point given in the units of the stack. */
    const toScreen = (x: number, y: number, z: number): Point2D => {
      const rotated = rotate({ x: x * scale, y: y * scale, z: z * scale });
      rotated.x += stackOffset;
      return projectPoint(rotated, camera);
    };

    const faceNormal = rotate({ x: 0, y: 0, z: 1 });
    const faceLight = Math.max(
      0,
      faceNormal.x * LIGHT.x + faceNormal.y * LIGHT.y + faceNormal.z * LIGHT.z
    );

    /** Color of a surface receiving `light`, from 0 to 1. */
    const shade = (color: Color, light: number): Color =>
      isInkLight
        ? mixColors(color, BLACK, 0.32 * (1 - light))
        : mixColors(color, WHITE, 0.34 * light * light);

    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);

    const poses = layers.map((layer, layerIndex) => {
      const layerPosition = getLayerPosition(position, layerIndex, LAYER_COUNT);
      const layerShare = layerPosition - Math.floor(position);
      const fromPose = from.layer(layerIndex);
      const toPose = to.layer(layerIndex);

      return {
        ...layer,
        layerIndex,
        layerShare,
        x: lerp(fromPose.x, toPose.x, layerShare),
        y: lerp(fromPose.y, toPose.y, layerShare),
        z: lerp(fromPose.z, toPose.z, layerShare),
      };
    });
    // Layers are parallel planes facing the camera: the farthest is the lowest
    poses.sort((first, second) => first.z - second.z);

    for (const {
      bars,
      isRightToLeft,
      layerIndex,
      layerShare,
      x,
      y,
      z,
    } of poses) {
      const mix = (start: number, end: number) => lerp(start, end, layerShare);
      const accent = mix(from.accent, to.accent);
      const isReviewed = layerIndex === REVIEWED_LAYER;

      // Alternating tones keep the layers readable while they are packed
      const tone = mixColors(
        inkColor,
        paperColor,
        layerIndex % 2 === 0 ? 0 : 0.2
      );
      const color = isReviewed
        ? mixColors(tone, accentColor, accent)
        : mixColors(tone, paperColor, mix(from.fade, to.fade));
      const textColor = isReviewed
        ? mixColors(paperColor, BLACK, accent)
        : paperColor;
      const opacity = mix(from.text(layerIndex), to.text(layerIndex));

      bars.forEach((label, barIndex) => {
        const start = getBarPlacement(from, layerIndex, barIndex);
        const end = getBarPlacement(to, layerIndex, barIndex);
        const width = mix(start.width, end.width);
        const barX = x + mix(start.x, end.x);
        const barY = y + (1 - barIndex) * BAR_PITCH;

        const project = (height: number, barWidth: number, depth: number) =>
          getPillOutline(barWidth, height, BAR_END).map((point) =>
            toScreen(barX + point.x, barY + point.y, z + depth)
          );

        const innerHeight = BAR_HEIGHT - BAR_BEVEL * 2;
        const innerWidth = width - BAR_BEVEL * 2;
        const rim = project(BAR_HEIGHT, width, BAR_DEPTH / 2);
        const face = project(innerHeight, innerWidth, BAR_HALF_DEPTH);
        const silhouette = getConvexHull([
          ...rim,
          ...face,
          ...project(BAR_HEIGHT, width, -BAR_DEPTH / 2),
          ...project(innerHeight, innerWidth, -BAR_HALF_DEPTH),
        ]);

        // Sides, then the bevel around the face
        fillShape(context, silhouette, shade(color, 0.95), shade(color, 0.15));
        fillShape(context, rim, shade(color, 1), shade(color, 0.45));
        fillShape(
          context,
          face,
          shade(color, faceLight * 0.6),
          shade(color, faceLight * 0.25)
        );

        if (opacity <= 0.6) return;

        const faceZ = z + BAR_HALF_DEPTH;
        const origin = toScreen(barX, barY, faceZ);
        const right = toScreen(barX + 0.5, barY, faceZ);
        const left = toScreen(barX - 0.5, barY, faceZ);
        const top = toScreen(barX, barY + 0.5, faceZ);
        const bottom = toScreen(barX, barY - 0.5, faceZ);

        const image = paintLabel(
          label,
          toCssColor(textColor),
          font,
          isRightToLeft
        );
        // Maps the pixels of the image to the plane of the face
        context.setTransform(
          (right.x - left.x) / TEXT_RESOLUTION,
          (right.y - left.y) / TEXT_RESOLUTION,
          (bottom.x - top.x) / TEXT_RESOLUTION,
          (bottom.y - top.y) / TEXT_RESOLUTION,
          origin.x,
          origin.y
        );
        context.globalAlpha = Math.min(1, (opacity - 0.6) / 0.4);
        context.drawImage(image, -image.width / 2, -image.height / 2);
        context.globalAlpha = 1;
        context.setTransform(1, 0, 0, 1, 0, 0);
      });
    }
  };

  const draw = (time: number) => {
    const target = getTarget();
    // A frame timestamp can precede the event that requested the frame
    const elapsed = Math.min(0.05, Math.max(0, (time - previousTime) / 1000));
    previousTime = time;

    if (position < 0 || isMotionReduced) position = target;
    else position += (target - position) * (1 - Math.exp(-elapsed * 9));

    const isSettled = Math.abs(target - position) < 0.0008;
    if (isSettled) position = target;

    render();
    frame = isSettled ? 0 : requestAnimationFrame(draw);
  };

  const requestDraw = () => {
    if (frame) return;
    previousTime = performance.now();
    frame = requestAnimationFrame(draw);
  };

  const handleScroll = () => {
    // Outside of the story the target does not change: nothing to draw
    if (getTarget() !== position) requestDraw();
  };

  const measure = () => {
    const isWide = window.matchMedia('(min-width: 1024px)').matches;
    // Phones read below the pinned scene
    readingLine = isWide ? 0.5 : 0.72;
    centers = anchors.map((anchor) => {
      const { top, height } = anchor.getBoundingClientRect();
      return top + window.scrollY + height / 2;
    });

    const { clientWidth, clientHeight } = canvas.parentElement ?? canvas;
    if (!clientWidth || !clientHeight) return;

    const isPageRightToLeft = document.documentElement.dir === 'rtl';
    const sideShare = isWide ? (isPageRightToLeft ? 0.23 : -0.23) : 0;

    const pixelRatio = Math.min(window.devicePixelRatio, 2);
    canvas.width = Math.round(clientWidth * pixelRatio);
    canvas.height = Math.round(clientHeight * pixelRatio);
    // Resizing a canvas resets its state. Labels are drawn smaller than cached
    context.imageSmoothingQuality = 'high';

    const visibleHeight =
      2 * CAMERA_DISTANCE * Math.tan(CAMERA_FIELD_OF_VIEW / 2);
    camera = {
      distance: CAMERA_DISTANCE,
      focalScale: canvas.height / visibleHeight,
      center: {
        x: canvas.width * (0.5 - sideShare),
        y: canvas.height / 2,
      },
    };

    const availableWidth =
      visibleHeight * (clientWidth / clientHeight) * (isWide ? 0.52 : 0.94);
    baseScale = Math.min(
      isWide ? 1.15 : 1.5,
      availableWidth / (isWide ? 7 : 8)
    );
    stackOffset = isWide ? 0 : 0.45;
    requestDraw();
  };

  const handleThemeChange = () => {
    readTheme();
    requestDraw();
  };

  readTheme();
  measure();

  const resizeObserver = new ResizeObserver(measure);
  resizeObserver.observe(document.body);
  if (canvas.parentElement) resizeObserver.observe(canvas.parentElement);

  const themeObserver = new MutationObserver(handleThemeChange);
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme', 'class', 'dir'],
  });
  window.addEventListener('scroll', handleScroll, { passive: true });

  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener('scroll', handleScroll);
    resizeObserver.disconnect();
    themeObserver.disconnect();
  };
};
