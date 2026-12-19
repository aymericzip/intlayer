---
createdAt: 2026-11-03
updatedAt: 2026-12-19
priority: 6
title: Prettier x Oxfmt Plugin | Intlayer-vertalingen sorteren en .value toevoegen
description: "Sorteer de locales van t(), plural(), enu() en select() in je contentdeclaraties en voeg .value toe waar content als string wordt gebruikt, zodat de types kloppen met de visuele editor. Werkt met Prettier en oxfmt."
keywords:
  - Intlayer
  - Prettier
  - oxfmt
  - bun fmt
  - Formatteren
  - Vertalingen sorteren
  - Locales sorteren
  - i18n
  - Internationalisering
  - plural
  - enumeration
  - select
  - Visuele editor
  - IntlayerNode
slugs:
  - doc
  - prettier
history:
  - version: 9.8.5
    date: 2026-11-22
    changes: ".value-herschrijving toegevoegd voor content gebruikt als string"
  - version: 9.7.1
    date: 2026-11-03
    changes: "Initiële geschiedenis"
  - version: 9.7.1
    date: 2026-11-03
    changes: "oxfmt-gebruik toegevoegd"
author: aymericzip
---

# Prettier x Oxfmt Plugin

`prettier-plugin-intlayer` doet twee dingen telkens wanneer Prettier een bestand formatteert:

1. **Sorteert je vertalingen** in een vaste volgorde. Diffs blijven klein, merge-conflicten worden zeldzamer en een ontbrekende locale valt meteen op.
2. **Voegt `.value` toe** waar content als string wordt gebruikt, zodat je types kloppen zodra de visuele editor is ingeschakeld.

```ts
// voor
t({ en: "Hello", ru: "Привет", fr: "Bonjour", "en-GB": "Hello", ar: "مرحبا" });

// na
t({ en: "Hello", ar: "مرحبا", "en-GB": "Hello", fr: "Bonjour", ru: "Привет" });
```

## Installatie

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

Vereist Prettier 3 of nieuwer.

Als je project al Prettier gebruikt, installeert `intlayer init prettier` de plugin en voegt deze automatisch toe aan je configuratie.

  </Tab>
  <Tab label="oxfmt" value="oxfmt">

oxfmt kan geen plugins van derden laden, dus het sorteren loopt via Prettier. Installeer Prettier naast oxfmt. Het wordt alleen gebruikt om je inhoudsdeclaraties te sorteren; oxfmt blijft je project formatteren.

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

Vereist Prettier 3 of nieuwer. `intlayer init` stelt de plugin alleen in voor projecten die al Prettier gebruiken, dus configureer hem handmatig zoals hieronder.

  </Tab>
  <Tab label="bun fmt" value="bun">

`bun fmt` kan ook geen Prettier-plugins laden, dus het sorteren loopt via Prettier. Installeer Prettier naast Bun. Het wordt alleen gebruikt om je contentdeclaraties te sorteren; `bun fmt` blijft je project formatteren.

```bash
bun add --dev prettier prettier-plugin-intlayer
```

`bun fmt` vereist Bun 1.5 of nieuwer.

  </Tab>
</Tabs>

## Gebruik

De plugin werkt met Prettier en met [oxfmt](https://oxc.rs/docs/guide/usage/formatter) en [`bun fmt`](https://bun.com/docs/format).

<Tabs defaultTab="prettier">
  <Tab label="Prettier" value="prettier">

Voeg de plugin toe aan je Prettier-configuratie:

```json fileName=".prettierrc.json"
{
  "plugins": ["prettier-plugin-intlayer"]
}
```

Gebruik een override om alleen je contentdeclaraties te sorteren. De `.value`-herschrijving draait dan niet meer op je componenten:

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

Het format-script voert twee tools uit, elk met één taak:

1. **Prettier** voert de plugin uit. De eerste glob sorteert je contentdeclaraties, de tweede voegt `.value` toe in je componenten. Laat de tweede glob weg als je alleen wilt sorteren.
2. **oxfmt** formatteert het hele project, inclusief de inhoudsdeclaraties.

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

Houd deze volgorde aan. oxfmt vervangt de opmaak van Prettier door zijn eigen opmaak, maar herschikt nooit objectsleutels, dus de gesorteerde volgorde blijft behouden.

Deze setup heeft een paar beperkingen:

- **Formatteren bij opslaan.** Een editor die met oxfmt formatteert, voert de plugin niet uit. Voer in plaats daarvan het `format`-script uit.
- **Check-modus.** Gebruik `prettier --check` niet op bestanden die oxfmt heeft geformatteerd: de opmaak verschilt, dus het meldt elk bestand. Om de volgorde in CI te controleren, voer je het `format`-script uit en laat je de job falen bij wijzigingen:

```bash
npm run format && git diff --exit-code
```

  </Tab>
  <Tab label="bun fmt" value="bun">

Het format-script draait Prettier met de plugin en daarna `bun fmt` over het hele project:

```json fileName="package.json"
{
  "scripts": {
    "format": "prettier --plugin=prettier-plugin-intlayer --write \"**/*.content.{ts,tsx,js,jsx,mjs,cjs,json}\" \"src/**/*.{ts,tsx,js,jsx}\" && bun fmt"
  }
}
```

Geef de plugin mee met `--plugin` in plaats van in `.prettierrc.json`. Zonder `.oxfmtrc.json` leest `bun fmt` je Prettier-config en weigert het bestanden te formatteren als die config een plugin noemt die het niet meebrengt.

Houd deze volgorde aan. `bun fmt` vervangt de opmaak van Prettier door zijn eigen opmaak, maar herschikt nooit objectsleutels, dus de gesorteerde volgorde blijft behouden.

Deze setup heeft een paar beperkingen:

- **Formatteren bij opslaan.** Een editor die met `bun fmt` formatteert, voert de plugin niet uit. Voer in plaats daarvan het `format`-script uit.
- **Check-modus.** Gebruik `prettier --check` niet op bestanden die `bun fmt` heeft geformatteerd: de opmaak verschilt, dus het meldt elk bestand. Om de volgorde in CI te controleren, voer je het `format`-script uit en laat je de job falen bij wijzigingen:

```bash
bun run format && git diff --exit-code
```

  </Tab>
</Tabs>

## Wat wordt gesorteerd

### `t()`: locales

De vastgezette (pinned) locales komen eerst (`en` standaard). De overige locales volgen in alfabetische volgorde.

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

### `plural()`: CLDR-volgorde

Categorieën lopen van de kleinste hoeveelheid naar de fallback: `zero`, `one`, `two`, `few`, `many`, `other`.

```ts
plural({
  zero: "No jobs",
  one: "{{count}} job",
  other: "{{count}} jobs",
});
```

### `enu()`: oplopende drempelwaarden

Voorwaarden worden gesorteerd op hun getal, vervolgens op operator (`<1`, `<=1`, `1`, `>=1`, `>1`). `fallback` komt als laatste.

```ts
enu({
  "<-1": "Less than minus one car",
  "0": "No cars",
  "2": "Two cars",
  ">=3": "Many cars",
  fallback: "Some cars",
});
```

Tijdens runtime wint de eerste overeenkomende voorwaarde. De plugin past de nieuwe volgorde alleen toe wanneer elke hoeveelheid nog steeds naar dezelfde inhoud resulteert. Wanneer volgorde het resultaat bepaalt, blijft het object ongewijzigd zoals geschreven. In `{ '<1': …, '<=-2.3': … }` vangt de sleutel `'<1'` bijvoorbeeld elk negatief getal op.

### `select()`: alfabetisch

Cases worden alfabetisch gesorteerd en `fallback` komt als laatste.

```ts
select({
  draft: "This post is a draft",
  published: "This post is live",
  scheduled: "This post is scheduled",
  fallback: "Unknown status",
});
```

Zonder een `fallback`- of `other`-sleutel wordt de laatste case gebruikt als fallback. Die case blijft achteraan en alleen de cases ervoor worden gesorteerd.

### `.content.json` bestanden

De geserialiseerde vorm wordt op dezelfde manier gesorteerd: `{ "nodeType": "translation", "translation": { … } }`, evenals `plural`-, `enumeration`- en `select`-nodes.

### Identieke vertalingen

In `*.content.*`-bestanden wordt een `t()` waarvan alle locales dezelfde string bevatten, vervangen door die string. Een gewone string wordt aan elke locale geleverd, dus de uitvoer verandert niet.

```ts
// voor
nextjs: t({ en: "Next.js", fr: "Next.js", es: "Next.js" }),

// na
nextjs: "Next.js",
```

Een `t()` met één locale, een typeargument (`t<string>()`), een commentaar of waarden die geen string zijn, blijft behouden. Zet `intlayerCollapseIdenticalTranslations: false` om dit uit te schakelen.

### Inhoudssleutels (opt-in)

Met `intlayerSortContentKeys: true` sorteert de plugin ook de sleutels van `content` in het woordenboek alfabetisch, op elk nestingsniveau. Dit is alleen van toepassing op `*.content.*`-bestanden.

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

Het sorteren gaat door via elke helperfunctie (`t`, `plural`, `enu`, `select`, `cond`, `gender`, `md`, `insert`, `nest`, `file`…) om de objecten daarin te bereiken. De interne sleutelstructuur van elke helper behoudt zijn eigen volgorde. Sleutels die aan `cond()` en `gender()` worden doorgegeven, worden nooit opnieuw gerangschikt, omdat hun laatste sleutel de fallback is. Velden naast `content` (`key`, `title`, `locale`…) blijven zoals ze zijn.

## Content gebruikt als string

Met de [visuele editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_visual_editor.md) ingeschakeld (`editor.enabled: true`) is een veld dat `useIntlayer` of `getIntlayer` teruggeeft een renderbare node, geen string. Het doorgeven aan een attribuut van een native element of er een string-methode op aanroepen slaagt niet meer voor de type-check. Template literals, concatenatie en `String()` accepteren elk type en blijven ongewijzigd. De plugin voegt `.value` toe, dat de string bevat of de editor nu aan staat of niet.

```tsx
// voor
const content = useIntlayer("home");
const upper = content.name.toUpperCase();
<img alt={content.alt} />;
<h1>{content.title.value}</h1>;

// na
const upper = content.name.value.toUpperCase();
<img alt={content.alt.value} />;
<h1>{content.title}</h1>;
```

Herschreven:

- string-methoden: `content.name.toUpperCase()`
- attributen van native elementen: `<img alt={content.alt} />`

Ongewijzigd gelaten, omdat ze een node accepteren:

- JSX-children: `<h1>{content.title}</h1>`
- component-props: `<Card title={content.title} />`
- tagged templates: `` html`<h1>${content.title}</h1>` `` (Lit)

Dit geldt voor componenten, niet voor contentdeclaraties, dus de plugin moet op je componentbestanden draaien. Een variabele waarvan de naam elders in het bestand opnieuw wordt gedeclareerd, wordt overgeslagen. Vue- en Svelte-templates worden niet herschreven: gebruik daarvoor de [ESLint-regel `no-node-as-string`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/nl/eslint.md), die ook een autofix heeft.

Het verwijdert ook `.value` uit een JSX-child: `<h1>{content.title.value}</h1>` wordt `<h1>{content.title}</h1>`, zodat de visuele editor de tekst kan selecteren. Dit geldt voor React, Next.js, Preact, Solid en React Native.

Uitschakelen met `intlayerNodeValueAccess: false`.

## Opties

| Optie                                   | Standaard | Beschrijving                                                                                                    |
| --------------------------------------- | --------- | --------------------------------------------------------------------------------------------------------------- |
| `intlayerPinnedLocales`                 | `["en"]`  | Locales die vooraan worden gehouden in `t()`, in deze volgorde. Geef `[]` door om alle locales te sorteren.     |
| `intlayerSortContentKeys`               | `false`   | In `*.content.*`-bestanden ook de inhoudssleutels van het woordenboek en geneste objecten alfabetisch sorteren. |
| `intlayerCollapseIdenticalTranslations` | `true`    | Vervangt in `*.content.*`-bestanden een `t()` waarvan alle locales dezelfde string bevatten door die string.    |
| `intlayerNodeValueAccess`               | `true`    | Voegt `.value` toe waar content als string wordt gebruikt (`alt={content.alt}`, `content.name.toUpperCase()`).  |

## Wat onaangeroerd blijft

- Objecten met spread (`...base`), berekende sleutel (`[key]`), methode of dubbele sleutel.
- `plural()`-mappings met een sleutel die geen CLDR-categorie is.
- `enu()`-mappings waarvan een nieuwe volgorde de uiteindelijke inhoud zou veranderen.
- Aanroepen van andere functies die dezelfde naam hebben als een helper maar een argument krijgen dat geen object is.

Opmerkingen (comments) verhuizen mee met de sleutel waarbij ze horen.

## Ondersteunde parsers

`babel`, `babel-flow`, `babel-ts`, `typescript`, `flow`, `acorn`, `espree`, `meriyah`, `json`, `json5` en `jsonc`. De `<script>`-blokken van Vue-, Svelte- en Astro-bestanden worden met deze parsers geformatteerd.

> **Bekende beperking.** Prettier voert slechts één plugin per parser uit. Als een andere plugin ook de JavaScript/TypeScript-parsers vervangt (bijvoorbeeld `prettier-plugin-tailwindcss`), is alleen de laatst vermelde van toepassing op die bestanden. Beperk `prettier-plugin-intlayer` tot `*.content.*`-bestanden met een override om het conflict te vermijden. Met oxfmt worden Tailwind-klassen gesorteerd door de ingebouwde optie `sortTailwindcss`, dus dit conflict treedt niet op. Gebruik in dat geval de [ESLint-regel `no-node-as-string`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/nl/eslint.md) voor `.value` in componenten.
