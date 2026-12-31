import type {
  DeviceType,
  VisitorDevice,
} from '@intlayer/backend-contract/analytics';

type NamedPattern<Name extends string = string> = readonly [
  name: Name,
  pattern: RegExp,
];

/**
 * First match wins: most browsers also claim to be Chrome or Safari, and every
 * browser of an iPhone claims to be Safari.
 */
const BROWSERS: readonly NamedPattern[] = [
  ['Instagram', /Instagram/],
  ['Facebook', /FBAN|FBAV|FB_IAB/],
  ['WeChat', /MicroMessenger/],
  ['Edge', /Edg(?:e|A|iOS)?\//],
  ['Opera', /OPR\/|OPT\/|OPiOS\/|Opera/],
  ['Samsung Internet', /SamsungBrowser\//],
  ['Yandex Browser', /YaBrowser\//],
  ['UC Browser', /UCBrowser\//],
  ['Vivaldi', /Vivaldi\//],
  ['DuckDuckGo', /DuckDuckGo\/|Ddg\//],
  ['Firefox', /Firefox\/|FxiOS\//],
  ['Android WebView', /; wv\)/],
  ['Chrome', /Chrome\/|CriOS\/|Chromium\//],
  ['Safari', /Version\/.+Safari\//],
];

/** First match wins: Android also claims to be Linux, and iOS to be Mac OS. */
const OPERATING_SYSTEMS: readonly NamedPattern[] = [
  ['iPadOS', /iPad/],
  ['iOS', /iPhone|iPod/],
  ['Android', /Android/],
  ['ChromeOS', /CrOS/],
  ['Windows', /Windows/],
  ['macOS', /Macintosh/],
  ['Linux', /Linux|X11/],
];

/** First match wins: an Android tablet is one that is not `Mobile`. */
const DEVICE_TYPE_PATTERNS: readonly NamedPattern<DeviceType>[] = [
  [
    'tv',
    /Smart-?TV|Google ?TV|Apple ?TV|Android TV|Web0S|BRAVIA|CrKey|AFT[A-Z]/i,
  ],
  ['tablet', /iPad|Tablet(?! PC)|Silk\/|Android(?!.*Mobile)/],
  ['mobile', /Mobi|iPhone|iPod|Android/],
  ['desktop', /Windows|Macintosh|CrOS|Linux|X11/],
];

/** Size of a screen: the signature is written by the browser, not trusted. */
const SCREEN_SIZE = /^(\d{2,5})x(\d{2,5})(?:x|$)/;

const findName = <Name extends string>(
  patterns: readonly NamedPattern<Name>[],
  userAgent: string
): Name | undefined =>
  patterns.find(([, pattern]) => pattern.test(userAgent))?.[0];

/** Size of the screen, upright for a device that is turned in the hand. */
const readScreenSize = (
  screen: string,
  deviceType: DeviceType | undefined
): string | undefined => {
  const [, width, height] = SCREEN_SIZE.exec(screen) ?? [];

  if (!width || !height) return undefined;

  const isUpright = Number(width) <= Number(height);
  const isHandheld = deviceType === 'mobile' || deviceType === 'tablet';

  return isHandheld && !isUpright ? `${height}x${width}` : `${width}x${height}`;
};

/**
 * Device of a visitor, without any version: the reports count devices, they
 * do not recognize one.
 *
 * @param userAgent - `User-Agent` header of the browser.
 * @param deviceSignature - Traits read by the SDK with
 *   `analytics.deviceSignature`: screen, cores, platform, touch points…
 */
export const getVisitorDevice = (
  userAgent = '',
  deviceSignature = ''
): VisitorDevice => {
  const [screen = '', , , touchPoints] = deviceSignature.split('|');
  // Safari on an iPad claims to be a Mac, which has no touch screen
  const isIPad = /Macintosh/.test(userAgent) && Number(touchPoints) > 1;
  const deviceType = isIPad
    ? 'tablet'
    : findName(DEVICE_TYPE_PATTERNS, userAgent);
  const operatingSystem = isIPad
    ? 'iPadOS'
    : findName(OPERATING_SYSTEMS, userAgent);
  const browser = findName(BROWSERS, userAgent);
  const screenSize = readScreenSize(screen, deviceType);

  return {
    ...(deviceType && { deviceType }),
    ...(operatingSystem && { operatingSystem }),
    ...(browser && { browser }),
    ...(screenSize && { screenSize }),
  };
};
