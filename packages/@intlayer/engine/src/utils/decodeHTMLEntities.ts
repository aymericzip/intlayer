import { getNodeKey, HTML, isNodeOfType } from '@intlayer/types/nodeType';

/**
 * The HTML 4 named entities, plus `apos`. A number sets the code point of the
 * next name, and each following name is one code point further.
 */
const NAMED_ENTITIES =
  '34 quot 38 amp apos 60 lt 62 gt ' +
  '160 nbsp iexcl cent pound curren yen brvbar sect uml copy ordf laquo not shy reg macr ' +
  'deg plusmn sup2 sup3 acute micro para middot cedil sup1 ordm raquo frac14 frac12 frac34 iquest ' +
  'Agrave Aacute Acirc Atilde Auml Aring AElig Ccedil Egrave Eacute Ecirc Euml Igrave Iacute Icirc Iuml ' +
  'ETH Ntilde Ograve Oacute Ocirc Otilde Ouml times Oslash Ugrave Uacute Ucirc Uuml Yacute THORN szlig ' +
  'agrave aacute acirc atilde auml aring aelig ccedil egrave eacute ecirc euml igrave iacute icirc iuml ' +
  'eth ntilde ograve oacute ocirc otilde ouml divide oslash ugrave uacute ucirc uuml yacute thorn yuml ' +
  '338 OElig oelig 352 Scaron scaron 376 Yuml 402 fnof 710 circ 732 tilde ' +
  '913 Alpha Beta Gamma Delta Epsilon Zeta Eta Theta Iota Kappa Lambda Mu Nu Xi Omicron Pi Rho ' +
  '931 Sigma Tau Upsilon Phi Chi Psi Omega ' +
  '945 alpha beta gamma delta epsilon zeta eta theta iota kappa lambda mu nu xi omicron pi rho ' +
  'sigmaf sigma tau upsilon phi chi psi omega 977 thetasym upsih 982 piv ' +
  '8194 ensp emsp 8201 thinsp 8204 zwnj zwj lrm rlm 8211 ndash mdash 8216 lsquo rsquo sbquo ' +
  '8220 ldquo rdquo bdquo 8224 dagger Dagger bull 8230 hellip 8240 permil 8242 prime Prime ' +
  '8249 lsaquo rsaquo 8254 oline 8260 frasl 8364 euro 8465 image 8472 weierp 8476 real 8482 trade 8501 alefsym ' +
  '8592 larr uarr rarr darr harr 8629 crarr 8656 lArr uArr rArr dArr hArr ' +
  '8704 forall 8706 part exist 8709 empty 8711 nabla isin notin 8715 ni 8719 prod 8721 sum minus 8727 lowast ' +
  '8730 radic 8733 prop infin 8736 ang 8743 and or cap cup int 8756 there4 8764 sim 8773 cong 8776 asymp ' +
  '8800 ne equiv 8804 le ge 8834 sub sup nsub 8838 sube supe 8853 oplus 8855 otimes 8869 perp 8901 sdot ' +
  '8968 lceil rceil lfloor rfloor 9674 loz 9824 spades 9827 clubs 9829 hearts diams 10216 lang rang';

const ENTITY_REGEX = /&(?:#(\d+)|#x([\da-f]+)|([a-z][\da-z]*));/gi;

const MAX_CODE_POINT = 0x10ffff;

/**
 * Characters with a meaning in the HTML or in the `{{value}}` placeholders that
 * are parsed at runtime. They stay encoded, `getHTML` decodes them last.
 */
const RESERVED_ENTITIES = new Map([
  [0x22, '&quot;'],
  [0x26, '&amp;'],
  [0x3c, '&lt;'],
  [0x3e, '&gt;'],
  [0x7b, '&#123;'],
  [0x7d, '&#125;'],
]);

const parseNamedEntities = (): Map<string, number> => {
  const codePointByName = new Map<string, number>();
  let codePoint = 0;

  for (const token of NAMED_ENTITIES.split(' ')) {
    const explicitCodePoint = Number(token);

    if (explicitCodePoint) {
      codePoint = explicitCodePoint;
    } else {
      codePointByName.set(token, codePoint++);
    }
  }

  return codePointByName;
};

const CODE_POINT_BY_NAME = parseNamedEntities();

/**
 * Replaces the numeric and HTML 4 named entities of an HTML string with their
 * character, except the reserved ones. Unknown entities are left as written.
 */
export const decodeHTMLEntities = (text: string): string =>
  text.replace(
    ENTITY_REGEX,
    (entity, decimal?: string, hexadecimal?: string, name?: string) => {
      const codePoint = name
        ? CODE_POINT_BY_NAME.get(name)
        : Number(decimal ?? `0x${hexadecimal}`);

      if (!codePoint || codePoint > MAX_CODE_POINT) return entity;

      return (
        RESERVED_ENTITIES.get(codePoint) ?? String.fromCodePoint(codePoint)
      );
    }
  );

/**
 * Applies `transformText` to every text held by the `html()` nodes of a content.
 *
 * Only the branches that change are copied, the input is never mutated.
 */
export const transformHTMLTexts = <Content>(
  content: Content,
  transformText: (text: string) => string,
  isHTMLContent = false
): Content => {
  if (typeof content === 'string') {
    return (isHTMLContent ? transformText(content) : content) as Content;
  }

  if (typeof content !== 'object' || content === null) return content;

  const isHTMLNode = isNodeOfType(content, HTML);
  let transformedContent = content;

  for (const key of Object.keys(content) as (keyof Content)[]) {
    const value = content[key];
    const transformedValue = transformHTMLTexts(
      value,
      transformText,
      isHTMLContent || (isHTMLNode && key === getNodeKey(HTML))
    );

    if (transformedValue === value) continue;

    if (transformedContent === content) {
      transformedContent = (
        Array.isArray(content) ? [...content] : { ...content }
      ) as Content & object;
    }

    transformedContent[key] = transformedValue;
  }

  return transformedContent;
};

/**
 * Decodes the entities of every `html()` node of a content, so that browsers do
 * not have to load the table of entity names.
 */
export const decodeHTMLNodes = <Content>(content: Content): Content =>
  transformHTMLTexts(content, decodeHTMLEntities);
