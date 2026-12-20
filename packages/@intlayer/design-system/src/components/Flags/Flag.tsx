import type { Locale } from '@intlayer/types/allLocales';
import { getLocaleName } from 'intlayer';
import {
  type ComponentType,
  type FC,
  type ImgHTMLAttributes,
  type JSX,
  type LazyExoticComponent,
  lazy,
  Suspense,
} from 'react';
import { flagFileByLocale, UNKNOWN_FLAG_FILE } from './flagFiles';
import {
  type FlagGroupModule,
  flagGroupIndexByFile,
  flagGroupLoaders,
} from './groups';

type FlagProps = ImgHTMLAttributes<HTMLImageElement> & {
  locale: Locale;
};

type FlagComponent = ComponentType<ImgHTMLAttributes<HTMLImageElement>>;

/**
 * Turns a flag asset into a component, however the bundler loads SVGs: a URL
 * (e.g. file-loader) is wrapped in an `<img>`, a component (SVGR) is kept.
 */
const toFlagComponent = (asset: unknown): FlagComponent => {
  if (typeof asset !== 'string') return asset as FlagComponent;

  const FlagImage: FlagComponent = (props) => (
    <img
      src={asset}
      alt="flag"
      width={props.width ?? 24}
      height={props.height ?? 16}
      loading="lazy"
      decoding="async"
      {...props}
    />
  );

  return FlagImage;
};

const flagGroupRequests = new Map<number, Promise<FlagGroupModule>>();

/** Loads a flag group once: all of its flags share the request. */
const loadFlagGroup = (
  groupIndex: number | undefined
): Promise<FlagGroupModule> => {
  const loadGroup =
    groupIndex === undefined ? undefined : flagGroupLoaders[groupIndex];

  if (groupIndex === undefined || !loadGroup) {
    return Promise.reject(new Error(`Unknown flag group: ${groupIndex}`));
  }

  const pendingRequest = flagGroupRequests.get(groupIndex);

  if (pendingRequest) return pendingRequest;

  const request = loadGroup();

  // A failed request is forgotten, so the next render retries it
  request.catch(() => flagGroupRequests.delete(groupIndex));
  flagGroupRequests.set(groupIndex, request);

  return request;
};

const lazyFlags = new Map<string, LazyExoticComponent<FlagComponent>>();

/** Lazy component of a flag file, shared by every locale using that flag. */
const getLazyFlag = (flagFile: string): LazyExoticComponent<FlagComponent> => {
  const cachedFlag = lazyFlags.get(flagFile);

  if (cachedFlag) return cachedFlag;

  const lazyFlag = lazy(async () => {
    const { flagGroup } = await loadFlagGroup(flagGroupIndexByFile[flagFile]);

    return { default: toFlagComponent(flagGroup[flagFile]) };
  });

  lazyFlags.set(flagFile, lazyFlag);

  return lazyFlag;
};

/** SVG file of a locale's flag, or the unknown flag when it has none. */
const getFlagFile = (locale: Locale): string => {
  const flagFile = flagFileByLocale[locale];

  return flagFile && flagFile in flagGroupIndexByFile
    ? flagFile
    : UNKNOWN_FLAG_FILE;
};

export const Flag: FC<FlagProps> = ({ locale, alt, ...props }): JSX.Element => {
  const LazyFlag = getLazyFlag(getFlagFile(locale));
  const accessibleLabel = alt ?? `${getLocaleName(locale)} flag`;

  return (
    <Suspense>
      <LazyFlag
        alt={accessibleLabel}
        aria-label={accessibleLabel}
        {...props}
        role="img"
      />
    </Suspense>
  );
};
