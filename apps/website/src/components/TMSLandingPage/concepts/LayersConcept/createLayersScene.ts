import {
  CanvasTexture,
  Color,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  Shape,
  SRGBColorSpace,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { getStoryPosition } from '~/components/ProductStory/storyPosition';
import { LOCALE_SAMPLES } from '../localeSamples';
import { getLayerPosition } from './storyProgress';

const BAR_HEIGHT = 0.9;
const BAR_PITCH = 1.75;
const BAR_DEPTH = 0.17;
const BAR_BEVEL = 0.035;
/** Widths of the three bars of the Intlayer logo. */
const LOGO_WIDTHS = [3.35, 4.7, 2.7] as const;
const LOGO_HALF_WIDTH = 2.35;
const TEXT_HALF_WIDTH = 3;
const TEXT_PADDING = 0.42;
const TEXT_SIZE = 0.4;
/** Resolution of the text textures, in pixels per world unit. */
const TEXT_RESOLUTION = 220;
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

/** Resolves any CSS color, `oklch()` included, which three cannot parse. */
const readCssColor = (cssColor: string): Color => {
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return new Color(0x808080);

  context.fillStyle = cssColor;
  context.fillRect(0, 0, 1, 1);
  const [red, green, blue] = context.getImageData(0, 0, 1, 1).data;

  return new Color().setRGB(red / 255, green / 255, blue / 255, SRGBColorSpace);
};

/** Pill whose half-circles are later moved apart to change its width. */
const createBarGeometry = (): ExtrudeGeometry => {
  const radius = BAR_HEIGHT / 2 - BAR_BEVEL;
  const shape = new Shape();
  shape.absarc(0.001, 0, radius, -Math.PI / 2, Math.PI / 2, false);
  shape.absarc(-0.001, 0, radius, Math.PI / 2, (Math.PI * 3) / 2, false);

  const geometry = new ExtrudeGeometry(shape, {
    depth: BAR_DEPTH,
    bevelSize: BAR_BEVEL,
    bevelThickness: BAR_BEVEL,
    bevelSegments: 3,
    curveSegments: 24,
  });
  geometry.translate(0, 0, -BAR_DEPTH / 2);

  return geometry;
};

/** Bar of the logo that can stretch to the length of a string. */
class StretchBar {
  readonly mesh: Mesh<ExtrudeGeometry, MeshStandardMaterial>;
  readonly label: Mesh<PlaneGeometry, MeshBasicMaterial>;
  readonly textWidth: number;
  private readonly restPositions: Float32Array;
  private width = 0;

  constructor(
    text: string,
    fontFamily: string,
    isRightToLeft: boolean,
    material: MeshStandardMaterial
  ) {
    const geometry = createBarGeometry();
    this.restPositions = Float32Array.from(geometry.attributes.position.array);
    this.mesh = new Mesh(geometry, material);

    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    const font = `500 ${TEXT_SIZE * TEXT_RESOLUTION}px ${fontFamily}`;
    let measuredWidth = 1;

    if (context) {
      context.font = font;
      measuredWidth = context.measureText(text).width / TEXT_RESOLUTION;
      canvas.width = Math.ceil(measuredWidth * TEXT_RESOLUTION) + 8;
      canvas.height = Math.ceil(BAR_HEIGHT * TEXT_RESOLUTION);
      // Resizing a canvas resets its state
      context.font = font;
      context.fillStyle = '#ffffff';
      context.textBaseline = 'middle';
      context.direction = isRightToLeft ? 'rtl' : 'ltr';
      context.textAlign = 'center';
      context.fillText(text, canvas.width / 2, canvas.height * 0.52);
    }

    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 8;

    this.textWidth = measuredWidth + TEXT_PADDING * 2;
    this.label = new Mesh(
      new PlaneGeometry(canvas.width / TEXT_RESOLUTION, BAR_HEIGHT),
      new MeshBasicMaterial({
        map: texture,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      })
    );
    this.label.position.z = BAR_DEPTH / 2 + BAR_BEVEL + 0.012;
    this.mesh.add(this.label);
  }

  setWidth(width: number): void {
    if (Math.abs(width - this.width) < 0.0005) return;
    this.width = width;

    const position = this.mesh.geometry.attributes.position;
    const shift = width / 2 - BAR_HEIGHT / 2;
    for (let vertex = 0; vertex < position.count; vertex += 1) {
      const restX = this.restPositions[vertex * 3];
      position.setX(vertex, restX + (restX > 0 ? shift : -shift));
    }
    position.needsUpdate = true;
    this.mesh.geometry.computeBoundingSphere();
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.label.geometry.dispose();
    this.label.material.map?.dispose();
    this.label.material.dispose();
  }
}

type LayersSceneOptions = {
  canvas: HTMLCanvasElement;
  /** Page sections driving the story, in order. */
  anchors: readonly HTMLElement[];
  /** Jumps between steps instead of following the scroll. */
  isMotionReduced: boolean;
};

/**
 * Renders the Intlayer logo as a stack of locale layers driven by the scroll.
 *
 * Frames are requested only while the scene moves: a page at rest costs
 * nothing. The native scroll is read, never intercepted.
 *
 * @returns A function releasing every listener and GPU resource.
 */
export const createLayersScene = ({
  canvas,
  anchors,
  isMotionReduced,
}: LayersSceneOptions): (() => void) => {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new Scene();
  const environmentGenerator = new PMREMGenerator(renderer);
  const environment = environmentGenerator.fromScene(
    new RoomEnvironment(),
    0.04
  );
  scene.environment = environment.texture;

  const keyLight = new DirectionalLight(0xffffff);
  keyLight.position.set(-4, 7, 9);
  scene.add(keyLight);

  const camera = new PerspectiveCamera(26, 1, 0.1, 80);
  camera.position.z = 24;

  const stack = new Group();
  scene.add(stack);

  const { fontFamily } = getComputedStyle(document.body);
  const layers = LOCALE_SAMPLES.map(({ lines, isRightToLeft = false }) => {
    const material = new MeshStandardMaterial({
      roughness: 0.32,
      metalness: 0,
    });
    const group = new Group();
    const bars = lines.map((line, barIndex) => {
      const bar = new StretchBar(line, fontFamily, isRightToLeft, material);
      bar.mesh.position.y = (1 - barIndex) * BAR_PITCH;
      group.add(bar.mesh);
      return bar;
    });
    stack.add(group);

    return { group, bars, material, isRightToLeft };
  });

  const inkColor = new Color();
  const paperColor = new Color();
  const accentColor = new Color();
  const accentTextColor = new Color(0x000000);

  const readTheme = () => {
    const styles = getComputedStyle(document.documentElement);
    inkColor.copy(readCssColor(styles.getPropertyValue('--foreground')));
    paperColor.copy(readCssColor(styles.getPropertyValue('--background')));
    accentColor.copy(readCssColor(styles.getPropertyValue('--primary')));

    // White bars clip under the light that black bars need
    const isInkLight = inkColor.getHSL({ h: 0, s: 0, l: 0 }).l > 0.5;
    keyLight.intensity = isInkLight ? 1.3 : 1.9;
    scene.environmentIntensity = isInkLight ? 0.3 : 0.4;
  };

  let centers: number[] = [];
  let position = -1;
  let frame = 0;
  let previousTime = 0;
  let baseScale = 1;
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

  const applyPosition = () => {
    const from = STORY[Math.floor(position)];
    const to = STORY[Math.min(Math.floor(position) + 1, STORY.length - 1)];
    const share = position - Math.floor(position);

    stack.rotation.set(
      MathUtils.lerp(from.rotationX, to.rotationX, share),
      MathUtils.lerp(from.rotationY, to.rotationY, share),
      0
    );
    stack.scale.setScalar(
      baseScale * MathUtils.lerp(from.scale, to.scale, share)
    );

    layers.forEach(({ group, bars, material }, layerIndex) => {
      const layerPosition = getLayerPosition(position, layerIndex, LAYER_COUNT);
      const layerShare = layerPosition - Math.floor(position);
      const fromPose = from.layer(layerIndex);
      const toPose = to.layer(layerIndex);
      const mix = (start: number, end: number) =>
        MathUtils.lerp(start, end, layerShare);

      group.position.set(
        mix(fromPose.x, toPose.x),
        mix(fromPose.y, toPose.y),
        mix(fromPose.z, toPose.z)
      );

      const accent = mix(from.accent, to.accent);
      const isReviewed = layerIndex === REVIEWED_LAYER;
      // Alternating tones keep the layers readable while they are packed
      material.color
        .copy(inkColor)
        .lerp(paperColor, layerIndex % 2 === 0 ? 0 : 0.2);
      if (isReviewed) material.color.lerp(accentColor, accent);
      else material.color.lerp(paperColor, mix(from.fade, to.fade));

      bars.forEach((bar, barIndex) => {
        const start = getBarPlacement(from, layerIndex, barIndex);
        const end = getBarPlacement(to, layerIndex, barIndex);
        bar.setWidth(mix(start.width, end.width));
        bar.mesh.position.x = mix(start.x, end.x);

        const opacity = mix(from.text(layerIndex), to.text(layerIndex));
        bar.label.visible = opacity > 0.6;
        bar.label.material.opacity = Math.max(0, (opacity - 0.6) / 0.4);
        bar.label.material.color.copy(paperColor);
        if (isReviewed) {
          bar.label.material.color.lerp(accentTextColor, accent);
        }
      });
    });
  };

  const draw = (time: number) => {
    const target = getTarget();
    // A frame timestamp can precede the event that requested the frame
    const elapsed = MathUtils.clamp((time - previousTime) / 1000, 0, 0.05);
    previousTime = time;

    if (position < 0 || isMotionReduced) position = target;
    else position += (target - position) * (1 - Math.exp(-elapsed * 9));

    const isSettled = Math.abs(target - position) < 0.0008;
    if (isSettled) position = target;

    applyPosition();
    renderer.render(scene, camera);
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

    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    camera.setViewOffset(
      clientWidth,
      clientHeight,
      clientWidth * sideShare,
      0,
      clientWidth,
      clientHeight
    );

    const visibleHeight =
      2 * camera.position.z * Math.tan(MathUtils.degToRad(camera.fov / 2));
    const availableWidth =
      visibleHeight * camera.aspect * (isWide ? 0.52 : 0.94);
    baseScale = Math.min(
      isWide ? 1.15 : 1.5,
      availableWidth / (isWide ? 7 : 8)
    );
    stack.position.x = isWide ? 0 : 0.45;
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
    for (const { bars, material } of layers) {
      for (const bar of bars) bar.dispose();
      material.dispose();
    }
    environment.dispose();
    environmentGenerator.dispose();
    renderer.dispose();
  };
};
