import satori, { type Font } from 'satori';
import {
  FONT_GEIST_MEDIUM_BASE64,
  FONT_GEIST_REGULAR_BASE64,
  OG_BACKGROUND_PNG_BASE64,
} from './ogAssets';
import {
  detectOgLanguage,
  getOgLanguageFromLocale,
  loadOgFallbackFonts,
} from './ogFallbackFonts';
import { renderPng } from './renderPng';

export const DEFAULT_OG_TITLE =
  'Advanced JS i18n - your Multi-framework Multilingual Content Management System | Intlayer';

export const DEFAULT_OG_DESCRIPTION = '';

const OG_WIDTH = 1200;
const OG_HEIGHT = 630;

let cachedFonts: Font[] | null = null;

let cachedBackgroundSrc: string | null = null;

const toArrayBuffer = (base64: string): ArrayBuffer => {
  const buf = Buffer.from(base64, 'base64');
  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
};

const getFonts = (): Font[] => {
  if (!cachedFonts) {
    cachedFonts = [
      {
        name: 'Geist',
        data: toArrayBuffer(FONT_GEIST_REGULAR_BASE64),
        weight: 400,
        style: 'normal',
      },
      {
        name: 'Geist',
        data: toArrayBuffer(FONT_GEIST_MEDIUM_BASE64),
        weight: 500,
        style: 'normal',
      },
    ];
  }
  return cachedFonts;
};

const getBackgroundSrc = () => {
  if (!cachedBackgroundSrc) {
    cachedBackgroundSrc = `data:image/png;base64,${OG_BACKGROUND_PNG_BASE64}`;
  }
  return cachedBackgroundSrc;
};

/** Matches glyphs rendered about twice as wide as a Latin letter. */
const FULL_WIDTH_CHARACTER_PATTERN =
  /[\p{scx=Han}\p{scx=Hiragana}\p{scx=Katakana}\p{scx=Hangul}\uFF00-\uFFEF]/u;

/**
 * Title length in Latin-letter units, so the font size steps down as early
 * for a CJK title as for a Latin one of the same rendered width.
 */
const getVisualLength = (text: string): number =>
  Array.from(text).reduce(
    (length, character) =>
      length + (FULL_WIDTH_CHARACTER_PATTERN.test(character) ? 2 : 1),
    0
  );

export type GenerateOgImageOptions = {
  title?: string;
  description?: string;
  /** Page locale; picks the regional glyph forms for Han ideographs. */
  locale?: string;
};

/** Renders the Open Graph card to a PNG buffer. */
export const generateOgImage = async ({
  title = DEFAULT_OG_TITLE,
  description = DEFAULT_OG_DESCRIPTION,
  locale,
}: GenerateOgImageOptions = {}): Promise<ArrayBuffer> => {
  const fonts = getFonts();
  const bgSrc = getBackgroundSrc();

  // Strip trailing " | Intlayer" or " - Intlayer": the logo is already part of
  // the background.
  const cleanTitle = title.replace(/\s*[|–-]\s*Intlayer\s*$/i, '').trim();

  // The text column is 530px wide and 360px high, between the logo and the
  // framework icons of the background: longer titles step down to fit in it.
  const titleLength = getVisualLength(cleanTitle);
  let titleFontSize = 76;
  if (titleLength > 105) {
    titleFontSize = 42;
  } else if (titleLength > 65) {
    titleFontSize = 50;
  } else if (titleLength > 38) {
    titleFontSize = 60;
  }

  const renderedText = `${cleanTitle} ${description}`;
  const language =
    getOgLanguageFromLocale(locale) ?? detectOgLanguage(renderedText);
  const fallbackFonts = await loadOgFallbackFonts(renderedText, language);

  const svg = await satori(
    <div
      style={{
        display: 'flex',
        width: '100%',
        height: '100%',
        position: 'relative',
        fontFamily: 'Geist',
      }}
      lang={language}
    >
      {/* Fixed background, from scripts/generateSocialPreviews.tsx */}
      <img
        src={bgSrc}
        alt=""
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
        }}
      />

      {/* Title and optional subtitle, between the logo and the icons */}
      <div
        style={{
          position: 'absolute',
          top: '150px',
          left: '72px',
          width: '530px',
          height: '360px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: '16px',
        }}
      >
        <span
          style={{
            fontSize: `${titleFontSize}px`,
            fontWeight: 500,
            lineHeight: 1.12,
            letterSpacing: '-0.035em',
            color: '#0a0a0a',
          }}
        >
          {cleanTitle}
        </span>
        {description ? (
          <span
            style={{
              fontSize: '20px',
              fontWeight: 400,
              lineHeight: 1.4,
              color: '#737373',
              display: 'block',
              // The embedded font has no "…" glyph.
              lineClamp: '2 "..."',
            }}
          >
            {description}
          </span>
        ) : null}
      </div>
    </div>,
    {
      width: OG_WIDTH,
      height: OG_HEIGHT,
      // Geist only covers Latin: other scripts are fetched as glyph subsets.
      fonts: [...fonts, ...fallbackFonts],
    }
  );

  return renderPng(svg, OG_WIDTH);
};
