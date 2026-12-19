---
createdAt: 2026-11-03
updatedAt: 2026-12-19
priority: 6
title: Plugin Prettier x Oxfmt | Řazení překladů Intlayer a oprava .value
description: "Seřaďte locales v t(), plural(), enu() a select() ve svých deklaracích obsahu a doplňte .value tam, kde je obsah použit jako string, aby typy fungovaly s vizuálním editorem. Funguje s Prettier i oxfmt."
keywords:
  - Intlayer
  - Prettier
  - oxfmt
  - bun fmt
  - Formátování
  - Řazení překladů
  - Řazení locales
  - i18n
  - Internacionalizace
  - plural
  - enumeration
  - select
  - Vizuální editor
  - IntlayerNode
slugs:
  - doc
  - prettier
history:
  - version: 9.8.5
    date: 2026-11-22
    changes: "Přidán přepis na .value pro obsah použitý jako string"
  - version: 9.7.1
    date: 2026-11-03
    changes: "Výchozí historie"
  - version: 9.7.1
    date: 2026-11-03
    changes: "Přidáno použití s oxfmt"
author: aymericzip
---

# Prettier x Oxfmt Plugin

`prettier-plugin-intlayer` dělá při každém formátování Prettierem dvě věci:

1. **Řadí vaše překlady** v pevném pořadí. Diffy zůstávají malé, konflikty při merge jsou vzácnější a chybějící locale snadno odhalíte.
2. **Doplňuje `.value`** tam, kde je obsah použit jako string, aby typy platily i po zapnutí vizuálního editoru.

```ts
// před
t({ en: "Hello", ru: "Привет", fr: "Bonjour", "en-GB": "Hello", ar: "مرحبا" });

// po
t({ en: "Hello", ar: "مرحبا", "en-GB": "Hello", fr: "Bonjour", ru: "Привет" });
```

## Instalace

<Tabs defaultTab="prettier">
  <Tab label="Prettier" value="prettier">

```bash packageManager="npm"
npm install --save-dev prettier-plugin-intlayer
```

```bash packageManager="pnpm"
pnpm add --save-dev prettier-plugin-intlayer
```

```bash packageManager="yarn"
yarn add --dev prettier-plugin-intlayer
```

```bash packageManager="bun"
bun add --dev prettier-plugin-intlayer
```

Vyžaduje Prettier verze 3 nebo novější.

Pokud váš projekt již Prettier používá, příkaz `intlayer init prettier` plugin nainstaluje a přidá jej do vaší konfigurace automaticky.

  </Tab>
  <Tab label="oxfmt" value="oxfmt">

oxfmt neumí načítat pluginy třetích stran, proto řazení probíhá přes Prettier. Nainstalujte Prettier vedle oxfmt. Slouží jen k řazení deklarací obsahu, oxfmt dál formátuje celý projekt.

```bash packageManager="npm"
npm install --save-dev prettier prettier-plugin-intlayer
```

```bash packageManager="pnpm"
pnpm add --save-dev prettier prettier-plugin-intlayer
```

```bash packageManager="yarn"
yarn add --dev prettier prettier-plugin-intlayer
```

```bash packageManager="bun"
bun add --dev prettier prettier-plugin-intlayer
```

Vyžaduje Prettier verze 3 nebo novější. `intlayer init` nastaví plugin jen v projektech, které už Prettier používají, proto jej nakonfigurujte ručně podle ukázky níže.

  </Tab>
  <Tab label="bun fmt" value="bun">

`bun fmt` také nedokáže načítat pluginy Prettier, takže řazení probíhá přes Prettier. Nainstalujte Prettier vedle Bunu. Používá se jen k řazení vašich deklarací obsahu; projekt dál formátuje `bun fmt`.

```bash
bun add --dev prettier prettier-plugin-intlayer
```

`bun fmt` vyžaduje Bun 1.5 nebo novější.

  </Tab>
</Tabs>

## Použití

Plugin funguje s Prettier i s [oxfmt](https://oxc.rs/docs/guide/usage/formatter) a [`bun fmt`](https://bun.com/docs/format).

<Tabs defaultTab="prettier">
  <Tab label="Prettier" value="prettier">

Přidejte plugin do své konfigurace Prettier:

```json fileName=".prettierrc.json"
{
  "plugins": ["prettier-plugin-intlayer"]
}
```

Chcete-li řadit pouze deklarace obsahu, použijte override. Přepis `.value` pak na vaše komponenty nepůsobí:

```json fileName=".prettierrc.json"
{
  "overrides": [
    {
      "files": "*.content.{ts,tsx,js,jsx,mjs,cjs,json}",
      "options": {
        "plugins": ["prettier-plugin-intlayer"],
        "intlayerSortContentKeys": true
      }
    }
  ]
}
```

  </Tab>
  <Tab label="oxfmt" value="oxfmt">

Formátovací skript spouští dva nástroje, každý s jedním úkolem:

1. **Prettier** spouští plugin. První glob řadí deklarace obsahu, druhý doplňuje `.value` do komponent. Druhý glob vynechte, pokud chcete jen řadit.
2. **oxfmt** naformátuje celý projekt včetně deklarací obsahu.

```json fileName=".prettierrc.json"
{
  "plugins": ["prettier-plugin-intlayer"]
}
```

```json fileName="package.json"
{
  "scripts": {
    "format": "prettier --write \"**/*.content.{ts,tsx,js,jsx,mjs,cjs,json}\" \"src/**/*.{ts,tsx,js,jsx}\" && oxfmt"
  }
}
```

Dodržte toto pořadí. oxfmt nahradí formátování od Prettier svým vlastním, ale nikdy nemění pořadí klíčů objektů, takže seřazené pořadí zůstane zachováno.

Toto nastavení má několik omezení:

- **Formátování při uložení.** Editor formátující přes oxfmt plugin nespouští. Spusťte místo toho skript `format`.
- **Režim check.** Nepoužívejte `prettier --check` na soubory naformátované pomocí oxfmt: formátování se liší, takže nahlásí každý soubor. Pro kontrolu pořadí v CI spusťte skript `format` a nechte job selhat, pokud vzniknou změny:

```bash
npm run format && git diff --exit-code
```

  </Tab>
  <Tab label="bun fmt" value="bun">

Formátovací script spustí Prettier s pluginem a poté `bun fmt` nad celým projektem:

```json fileName="package.json"
{
  "scripts": {
    "format": "prettier --plugin=prettier-plugin-intlayer --write \"**/*.content.{ts,tsx,js,jsx,mjs,cjs,json}\" \"src/**/*.{ts,tsx,js,jsx}\" && bun fmt"
  }
}
```

Plugin předejte pomocí `--plugin`, ne v `.prettierrc.json`. Bez `.oxfmtrc.json` čte `bun fmt` vaši konfiguraci Prettier a odmítne soubory formátovat, pokud tato konfigurace uvádí plugin, který nezahrnuje.

Dodržte toto pořadí. `bun fmt` nahradí formátování od Prettier svým vlastním, ale nikdy nemění pořadí klíčů objektů, takže seřazené pořadí zůstane zachováno.

Toto nastavení má několik omezení:

- **Formátování při uložení.** Editor formátující přes `bun fmt` plugin nespouští. Spusťte místo toho skript `format`.
- **Režim check.** Nepoužívejte `prettier --check` na soubory naformátované pomocí `bun fmt`: formátování se liší, takže nahlásí každý soubor. Pro kontrolu pořadí v CI spusťte skript `format` a nechte job selhat, pokud vzniknou změny:

```bash
bun run format && git diff --exit-code
```

  </Tab>
</Tabs>

## Co se řadí

### `t()`: locales

Připnuté locales jsou uvedeny jako první (ve výchozím nastavení `en`). Ostatní locales následují v abecedním pořadí.

```ts
t({
  en: "Invitation not found",
  ar: "الدعوة غير موجودة",
  de: "Einladung nicht gefunden",
  "en-GB": "Invitation not found",
  fr: "Invitation introuvable",
  "he-IL": "ההזמנה לא נמצאה",
});
```

### `plural()`: pořadí CLDR

Kategorie jdou od nejmenšího množství po záložní variantu (fallback): `zero`, `one`, `two`, `few`, `many`, `other`.

```ts
plural({
  zero: "No jobs",
  one: "{{count}} job",
  other: "{{count}} jobs",
});
```

### `enu()`: vzestupné prahové hodnoty

Podmínky jsou seřazeny podle čísla a poté podle operátoru (`<1`, `<=1`, `1`, `>=1`, `>1`). Hodnota `fallback` se nachází na konci.

```ts
enu({
  "<-1": "Less than minus one car",
  "0": "No cars",
  "2": "Two cars",
  ">=3": "Many cars",
  fallback: "Some cars",
});
```

Za běhu vítězí první odpovídající podmínka. Plugin použije nové pořadí pouze tehdy, když každé množství stále odpovídá stejnému obsahu. Pokud pořadí rozhoduje o výsledku, objekt zůstává beze změny. Například v `{ '<1': …, '<=-2.3': … }` klíč `'<1'` zachytí jakékoli záporné číslo.

### `select()`: abecedně

Případy jsou seřazeny abecedně a `fallback` je umístěn na konci.

```ts
select({
  draft: "This post is a draft",
  published: "This post is live",
  scheduled: "This post is scheduled",
  fallback: "Unknown status",
});
```

Bez klíče `fallback` nebo `other` se jako záložní použije poslední případ. Tento případ zůstává na konci a řadí se pouze případy před ním.

### Soubory `.content.json`

Serializovaná forma je řazena stejným způsobem: `{ "nodeType": "translation", "translation": { … } }`, stejně jako uzly `plural`, `enumeration` a `select`.

### Shodné překlady

V souborech `*.content.*` se `t()`, jehož všechny locale obsahují stejný řetězec, nahradí tímto řetězcem. Prostý řetězec se vrací pro každou locale, takže se výstup nezmění.

```ts
// před
nextjs: t({ en: "Next.js", fr: "Next.js", es: "Next.js" }),

// po
nextjs: "Next.js",
```

`t()` s jedinou locale, typovým argumentem (`t<string>()`), komentářem nebo neřetězcovými hodnotami zůstane zachováno. Nastavte `intlayerCollapseIdenticalTranslations: false` pro vypnutí.

### Klíče obsahu (volitelné)

S `intlayerSortContentKeys: true` plugin také řadí klíče `content` slovníku abecedně na každé úrovni vnoření. To platí pouze pro soubory `*.content.*`.

```ts fileName="app.content.ts"
export default {
  key: "app",
  content: {
    description: t({ en: "…", fr: "…" }),
    footer: {
      copyright: "© Intlayer",
      links: [{ href: "/doc", label: t({ en: "Docs", fr: "Docs" }) }],
    },
    title: t({ en: "Hello", fr: "Bonjour" }),
  },
} satisfies Dictionary;
```

Řazení prochází všemi pomocnými funkcemi (`t`, `plural`, `enu`, `select`, `cond`, `gender`, `md`, `insert`, `nest`, `file`…), aby dosáhlo k objektům uvnitř. Vnitřní mapa klíčů každého pomocníka zachovává své pořadí. Klíče předávané funkcím `cond()` a `gender()` se nikdy nepřeskupují, protože jejich poslední klíč funguje jako fallback. Pole na stejné úrovni jako `content` (`key`, `title`, `locale`…) zůstávají beze změny.

## Obsah použitý jako string

Se zapnutým [vizuálním editorem](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_visual_editor.md) (`editor.enabled: true`) je pole vrácené z `useIntlayer` nebo `getIntlayer` vykreslitelný uzel, ne string. Předání do atributu nativního elementu nebo volání metody stringu na něm už neprojde type-checkem. Template literals, spojování řetězců a `String()` přijímají jakýkoli typ a zůstávají beze změny. Plugin doplní `.value`, které obsahuje string bez ohledu na to, zda je editor zapnutý.

```tsx
// před
const content = useIntlayer("home");
const upper = content.name.toUpperCase();
<img alt={content.alt} />;
<h1>{content.title.value}</h1>;

// po
const upper = content.name.value.toUpperCase();
<img alt={content.alt.value} />;
<h1>{content.title}</h1>;
```

Přepisuje se:

- metody stringu: `content.name.toUpperCase()`
- atributy nativních elementů: `<img alt={content.alt} />`

Ponechává se beze změny, protože přijímají uzel:

- potomci JSX: `<h1>{content.title}</h1>`
- props komponent: `<Card title={content.title} />`
- tagged templates: `` html`<h1>${content.title}</h1>` `` (Lit)

Týká se to komponent, ne deklarací obsahu, takže plugin musí běžet na souborech komponent. Proměnná, jejíž jméno je jinde v souboru deklarováno znovu, se přeskočí. Šablony Vue a Svelte se nepřepisují: použijte pro ně [pravidlo ESLint `no-node-as-string`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/cs/eslint.md), které má také autofix.

Také odstraňuje `.value` z potomka JSX: z `<h1>{content.title.value}</h1>` se stane `<h1>{content.title}</h1>`, aby vizuální editor mohl text vybrat. Platí pro React, Next.js, Preact, Solid a React Native.

Vypnete pomocí `intlayerNodeValueAccess: false`.

## Možnosti

| Možnost                                 | Výchozí  | Popis                                                                                                     |
| --------------------------------------- | -------- | --------------------------------------------------------------------------------------------------------- |
| `intlayerPinnedLocales`                 | `["en"]` | Locales zachované na začátku v `t()`, v tomto pořadí. Předejte `[]` pro seřazení všech locales.           |
| `intlayerSortContentKeys`               | `false`  | V souborech `*.content.*` seřadí také klíče obsahu slovníku a vnořené objekty.                            |
| `intlayerCollapseIdenticalTranslations` | `true`   | V souborech `*.content.*` nahradí `t()`, jehož všechny locale obsahují stejný řetězec, tímto řetězcem.    |
| `intlayerNodeValueAccess`               | `true`   | Doplní `.value` tam, kde je obsah použit jako string (`alt={content.alt}`, `content.name.toUpperCase()`). |

## Co zůstává beze změny

- Objekty obsahující spread (`...base`), vypočítaný klíč (`[key]`), metodu nebo duplicitní klíč.
- Mapy `plural()` s klíčem, který není kategorií CLDR.
- Mapy `enu()`, jejichž nové pořadí by změnilo výsledný obsah.
- Volání jakékoli jiné funkce pojmenované podobně jako pomocník, ale s argumentem jiným než objekt.

Komentáře se přesouvají spolu s klíčem, ke kterému patří.

## Podporované parsery

`babel`, `babel-flow`, `babel-ts`, `typescript`, `flow`, `acorn`, `espree`, `meriyah`, `json`, `json5` a `jsonc`. Bloky `<script>` v souborech Vue, Svelte a Astro jsou formátovány pomocí těchto parserů.

> **Známé omezení.** Prettier spouští pouze jeden plugin na parser. Pokud jiný plugin také nahrazuje parsery JavaScriptu/TypeScriptu (například `prettier-plugin-tailwindcss`), na tyto soubory se použije pouze poslední uvedený. Omezte rozsah `prettier-plugin-intlayer` na soubory `*.content.*` pomocí override, abyste se vyhnuli konfliktům. S oxfmt řadí třídy Tailwind jeho vestavěná volba `sortTailwindcss`, takže tento konflikt nenastává. V takovém případě použijte pro `.value` v komponentách [pravidlo ESLint `no-node-as-string`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/cs/eslint.md).
