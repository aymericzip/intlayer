---
createdAt: 2026-08-12
updatedAt: 2026-12-19
priority: 6
title: Plugin ESLint | Pravidla lintování pro Intlayer
description: Odhalujte natvrdo zapsané řetězce, dynamická volání, která kompilátor Intlayer nedokáže optimalizovat, a nepoužitý obsah slovníků pomocí eslint-plugin-intlayer. Funguje s ESLint a oxlint v Reactu, Vue, Svelte, Angularu a Astru.
keywords:
  - Intlayer
  - ESLint
  - oxlint
  - bun lint
  - Linting
  - i18n
  - Internacionalizace
  - no-raw-text
  - Hardcoded řetězce
  - Nepoužité překlady
  - Mrtvý obsah
  - React
  - Vue
  - Svelte
  - Angular
slugs:
  - doc
  - eslint
history:
  - version: 10.0.0
    date: 2026-12-18
    changes: "no-dynamic-field-access hlásí i vnořená pole a navrhuje select()"
  - version: 9.8.5
    date: 2026-11-22
    changes: "Přidáno pravidlo no-node-as-string"
  - version: 9.3.1
    date: 2026-08-12
    changes: "Počáteční historie"
author: aymericzip
---

# Plugin ESLint x OXLint

`eslint-plugin-intlayer` zachycuje typy chyb i18n, které TypeScript nedokáže odhalit:

1. **Natvrdo zapsaný text (hardcoded text)**, který nebyl vložen do slovníku.
2. **Dynamická volání**, která projdou typovou kontrolou a fungují, ale kompilátor Intlayer je nedokáže optimalizovat.
3. **Obsah použitý jako string** bez `.value`, což rozbije typy po zapnutí vizuálního editoru.
4. **Mrtvý obsah (Dead content)**: slovníky a pole, které v projektu nic nečte (volitelné / opt-in).

Neznámé klíče slovníků, neznámé cesty polí a chybějící lokality jsou již chybami kompilace, takže je plugin neopakuje.

## Instalace

```bash packageManager="npm"
npm install --save-dev eslint-plugin-intlayer
```

```bash packageManager="pnpm"
pnpm add --save-dev eslint-plugin-intlayer
```

```bash packageManager="yarn"
yarn add --dev eslint-plugin-intlayer
```

```bash packageManager="bun"
bun add --dev eslint-plugin-intlayer
```

Vyžaduje ESLint 9 nebo novější (flat config). ESLint 10 je podporován. `bun lint` vyžaduje Bun 1.5 nebo novější.

## Použití

Plugin funguje v ESLint, [oxlint](https://oxc.rs) i [`bun lint`](https://bun.com/docs/lint), se stejnými pravidly a možnostmi.

<Tabs defaultTab="eslint">
  <Tab label="ESLint" value="eslint">

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [...intlayer.configs.recommended];
```

Nebo rozbalte konfiguraci a závažnosti si nastavte sami:

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [
  ...intlayer.configs.recommended,
  {
    rules: {
      "intlayer/no-raw-text": "warn",
      "intlayer/static-dictionary-key": "error",
      "intlayer/no-dynamic-field-access": "error",
      "intlayer/enforce-adapter-import": "warn",
      "intlayer/no-unused-content": "warn",
    },
  },
];
```

  </Tab>
  <Tab label="oxlint" value="oxlint">

```json fileName=".oxlintrc.json"
{
  "jsPlugins": ["eslint-plugin-intlayer"],
  "rules": {
    "intlayer/no-raw-text": "warn",
    "intlayer/static-dictionary-key": "error",
    "intlayer/no-dynamic-field-access": "error",
    "intlayer/enforce-adapter-import": "warn",
    "intlayer/no-node-as-string": "warn"
  }
}
```

Dvě upozornění: podpora JS pluginů v oxlint je stále ve fázi alfa a oxlint nepodporuje vlastní parsery, proto zde soubory `.vue`, `.svelte`, `.astro` a šablony Angularu nejsou kontrolovány. Spusťte oxlint na souborech JS/TS/JSX a pro zbytek použijte ESLint.

Pravidlo `no-unused-content` je výše záměrně vynecháno: vyžaduje pracovní adresář a cestu ke kontrolovanému souboru z kontextu pravidla, což alfa můstek JS pluginů nezaručuje. Spusťte jej pod ESLint nebo `bun lint`em.

  </Tab>
  <Tab label="bun lint" value="bun">

`bun lint` čte stejný `.oxlintrc.json` jako oxlint. Běží v něm všechna pravidla, včetně `no-unused-content`:

```json fileName=".oxlintrc.json"
{
  "jsPlugins": ["eslint-plugin-intlayer"],
  "rules": {
    "intlayer/no-raw-text": "warn",
    "intlayer/static-dictionary-key": "error",
    "intlayer/no-dynamic-field-access": "error",
    "intlayer/enforce-adapter-import": "warn",
    "intlayer/no-node-as-string": "warn",
    "intlayer/no-unused-content": "warn"
  }
}
```

```bash
bun lint
bun lint --fix
```

Pokud váš projekt už `eslint.config.mjs` má, `bun lint` ho spustí tak, jak je, včetně parserů, takže se kontrolují i soubory čtené vlastním parserem (`.vue` s `vue-eslint-parser`, …). Viz [Frameworky](#frameworky). Pokud existují oba soubory, jeden vyberte pomocí `--flavor=eslint` nebo `--flavor=oxlint`.

Pokud má `package.json` script `lint`, `bun lint` místo toho spustí tento script. Nastavte script na `bun lint` nebo předejte `--no-script`.

  </Tab>
</Tabs>

### Konfigurace (Configs)

| Konfigurace     | `no-raw-text`               | `static-dictionary-key` | `no-dynamic-field-access` | `no-node-as-string` | `enforce-adapter-import` | `no-unused-content` |
| --------------- | --------------------------- | ----------------------- | ------------------------- | ------------------- | ------------------------ | ------------------- |
| `recommended`   | warn                        | error                   | error                     | warn                | off                      | off                 |
| `strict`        | error (+ literály mimo JSX) | error                   | error                     | error               | error                    | off                 |
| `contract-only` | off                         | error                   | error                     | off                 | off                      | off                 |

Předvolba `recommended` záměrně ponechává `no-raw-text` na úrovni `warn`: její spuštění nad existující kódovou bází zobrazí všechny nepřeložené řetězce najednou, což by nemělo rozbít váš build hned první den.

`enforce-adapter-import` je ve výchozím nastavení vypnuto, pokud jej chcete, explicitně jej zapněte.

`no-unused-content` je vypnuto ve všech konfiguracích včetně `strict`. Je to jediné pravidlo, které čte vaši konfiguraci Intlayer a prochází zdrojové soubory z disku, takže jeho zapnutí by mělo být záměrnou volbou, nikoli automatickou předvolbou.

## Pravidla

### `no-raw-text`

Hlásí text určený pro uživatele, který není deklarován ve slovníku. Používá stejnou detekci jako `intlayer extract`, takže názvy značek, třídy CSS a technické identifikátory jsou ignorovány.

```jsx
// ✗ Nahlášeno
<h1>Welcome to our documentation</h1>
<input placeholder="Enter your email address" />

// ✓ V pořádku
const { title } = useIntlayer("home");
<h1>{title}</h1>
```

Soubory deklarace obsahu (`*.content.ts`, …) jsou přeskočeny.

Chcete-li opravit celý soubor najednou, spusťte `npx intlayer extract` a nechte kompilátor přesunout řetězce do slovníku za vás.

**Možnosti**

```javascript fileName="eslint.config.mjs"
{
  "intlayer/no-raw-text": [
    "warn",
    {
      // Atributy, jejichž hodnotou je text pro uživatele.
      // Výchozí: title, placeholder, alt, aria-label, label
      attributes: ["title", "placeholder", "alt", "aria-label", "label"],

      // Elementy, jejichž obsah nikdy není textem pro uživatele.
      // Výchozí: code, pre, script, style
      ignoreElements: ["code", "pre", "script", "style"],

      // Regulární výrazy pro text, který se nemá nikdy hlásit.
      ignorePatterns: ["^Powered by"],

      // Hlásit také řetězcové literály mimo značky. Výchozí: false
      includeStringLiterals: false,
    },
  ],
}
```

### `static-dictionary-key`

Vyžaduje, aby klíč slovníku byl řetězcový literál.

Kompilátor může přednačíst slovník pouze tehdy, když dokáže přečíst klíč přímo v místě volání. Při použití vypočteného klíče optimalizaci tiše přeskočí a místo toho přibalí každý slovník.

```typescript
// ✗ Nahlášeno
useIntlayer(dictionaryKey);
useIntlayer(`home-${suffix}`);
getTranslations({ namespace: page });

// ✗ Proměnná stále není literál
const key = "home";
useIntlayer(key);

// ✓ V pořádku
useIntlayer("home");
getTranslations({ namespace: "home" });
```

To platí pro `useIntlayer`, `getIntlayer` a všechny kompatibilní adaptéry (`useTranslation`, `useTranslations`, `formatMessage`, `<FormattedMessage id>`, `<Trans i18nKey>`, …).

### `no-dynamic-field-access`

Vyžaduje, aby pole, které čtete ze slovníku, bylo staticky známé.

Kompilátor nepozná, který klíč dynamický přístup čte, takže v bundlu ponechá celou větev a její klíče neminifikuje. Přístup je nahlášen v jakékoli hloubce.

```typescript
// ✗ Nahlášeno
const content = useIntlayer("home");
content[fieldName];
content.actions[transition].value;

const { actions } = useIntlayer("home");
actions[transition].value;

const t = useTranslations("home");
t(messageKey);

// ✓ V pořádku
content.title;
content["title"];
content.items[0];
actions(transition).value; // `actions` deklarováno pomocí select()
t("hero.title");
```

Chcete-li číst obsah podle hodnoty známé až za běhu, deklarujte pole pomocí [`select()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dictionary/select.md) a zavolejte ho:

```typescript fileName="home.content.ts"
import { select, t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    actions: select({
      start: t({ en: "Start", fr: "Lancer" }),
      pause: t({ en: "Pause", fr: "Mettre en pause" }),
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

### `no-node-as-string`

Vyžaduje `.value`, když je obsah použit jako string. Automaticky opravitelné.

S `editor.enabled: true` je každé pole vrácené z `useIntlayer` / `getIntlayer` vykreslitelný uzel (`ReactNode`, `JSX.Element`, `VNode`…), ne string, takže níže uvedené zápisy přestanou projít type-checkem. `.value` obsahuje string v obou režimech.

```tsx
const content = useIntlayer("home");

// ✗ Nahlášeno
content.name.toUpperCase();
<img alt={content.alt} />;
<h1>{content.title.value}</h1>; // React, Preact, Solid

// ✓ V pořádku
content.name.value.toUpperCase();
<img alt={content.alt.value} />;
<h1>{content.title}</h1>; // vykresleno jako uzel
<Card title={content.title} />; // props komponenty mohou přijmout uzel
html`<h1>${content.title}</h1>`; // tagged templates (Lit) dostanou uzel
```

Také odstraňuje `.value` z potomka JSX: z `<h1>{content.title.value}</h1>` se stane `<h1>{content.title}</h1>`, aby vizuální editor mohl text vybrat. Platí pro React, Next.js, Preact, Solid a React Native.

Pokrývá React, Next.js, Preact, Solid, React Native, Vue (script a bindingy `:attr`), Svelte (script a čtení `$content` v markupu), Angular (`content().title`), Lit, vanilla a Astro. `getIntlayer` z `intlayer` a serverové adaptéry vracejí prosté stringy a nekontrolují se.

### `enforce-adapter-import`

Dává přednost kompatibilnímu adaptéru `@intlayer/*` před původním balíčkem. Původní balíček se na Intlayer překládá pouze při nakonfigurovaném aliasu bundleru; adaptér funguje vždy. Automaticky opravitelné pomocí `--fix`.

```typescript
// ✗ Nahlášeno
import { useTranslation } from "react-i18next";
import { getTranslations } from "next-intl/server";

// ✓ V pořádku
import { useTranslation } from "@intlayer/react-i18next";
import { getTranslations } from "@intlayer/next-intl/server";
```

### `no-unused-content`

**Ve výchozím nastavení vypnuto.** Hlásí obsah, který v projektu nic nečte, a navíc klíče slovníků deklarované na více než jednom místě.

```typescript fileName="src/home.content.ts"
export default {
  key: "home", // ✗ Nahlášeno, pokud žádný volající v projektu nežádá "home"
  content: {
    title: t({ cs: "Název", en: "Title" }),

    // ✗ Nahlášeno, pokud nic nečte `hero`
    hero: {
      subtitle: t({ cs: "Podnázev", en: "Subtitle" }),
    },
  },
};
```

Na rozdíl od jiných pravidel toto pravidlo nemůže rozhodnout pouze na základě otevřeného souboru, pole je nepoužité pouze ve vztahu k celému projektu. Při první deklaraci obsahu v běhu lintu načte vaši konfiguraci Intlayer, prohledá zdrojové soubory podle konfigurace (`build.traversePattern`, `compiler.transformPattern`) a spustí stejný analyzátor využití, který pohání `@intlayer/lsp` a přeškrtnutí „nepoužitého“ v rozšíření VS Code. Výsledek se ukládá do mezipaměti na `cacheTtl` milisekund, takže skenování proběhne jednou za běh a nikoli pro každý soubor.

**Možnosti**

```javascript fileName="eslint.config.mjs"
{
  "intlayer/no-unused-content": [
    "warn",
    {
      // Hlásit klíče slovníků, na které nic neodkazuje. Výchozí: true
      reportUnusedDictionaries: true,

      // Hlásit pole obsahu, která nic nečte. Výchozí: true
      reportUnusedFields: true,

      // Hlásit duplicitní klíče deklarované na více místech. Výchozí: true
      reportDuplicateKeys: true,

      // Regulární výrazy pro cesty polí, které se nemají nikdy hlásit.
      ignoreFields: ["^meta"],

      // Kořen projektu, od kterého skenování začíná. Výchozí: pracovní adresář ESLint
      baseDir: process.cwd(),

      // Doba opětovného použití skenu projektu (v ms). Výchozí: 30000
      cacheTtl: 30000,
    },
  ],
}
```

Snižte `cacheTtl`, pokud lintujete z dlouhotrvajícího serveru editoru a chcete, aby se úpravy projevily dříve; nastavte `baseDir`, když jeden běh lintu zahrnuje několik projektů Intlayer v monorepu.

> **Přiklání se k tichu.** Falešně pozitivní výsledek by zde smazal překlad, proto se nic nehlásí, pokud je slovník konzumován způsobem, který analýza nedokáže sledovat: objekt obsahu předaný jako celek, překladatelská funkce vázaná z něj (`const t = useTranslations("home")`), deklarace dosažená přímým importem (`useDictionary(myDictionary)`), volání `nest()` z jiného slovníku nebo seznam polí neúplný kvůli operátoru spread. Jednosouborové komponenty (`.vue`, `.svelte`, `.astro`) se počítají jako využívající každé pole zmíněných slovníků, protože jejich bloky skriptů se zde neparsují.

`reportDuplicateKeys` čte nesloučené slovníky, které build zapisuje do `.intlayer/`, takže zůstává neaktivní, dokud projekt nebyl alespoň jednou sestaven. Dvě deklarace sdílející klíč se sloučí, což je legitimní vzor, hlášení existuje proto, že pole definované na obou stranách tiše zachová pouze jednu ze dvou hodnot.

Analyzátor se načítá z `@intlayer/lsp`, který je distribuován jako ESM. Pravidlo proto vyžaduje verzi Node schopnou provést `require()` modulu ES, Node 20.19+ nebo 22.12+. Na starších verzích raději nehlásí nic, než aby způsobilo selhání lintu.

## Frameworky

Každé pravidlo funguje ve všech integracích Intlayer, včetně šablon Vue, Svelte a Angularu. Stačí pouze určit ESLintu, který parser má číst daný typ souboru.

| Framework                 | Soubory           | Parser                            |
| ------------------------- | ----------------- | --------------------------------- |
| React, Preact, Solid, Lit | `.jsx` `.tsx`     | `typescript-eslint`               |
| Next.js                   | `.jsx` `.tsx`     | `typescript-eslint`               |
| Vue, Nuxt                 | `.vue`            | `vue-eslint-parser`               |
| Svelte, SvelteKit         | `.svelte`         | `svelte-eslint-parser`            |
| Angular                   | `.ts`             | `typescript-eslint`               |
| Šablony Angularu          | `.component.html` | `@angular-eslint/template-parser` |
| Astro                     | `.astro`          | `astro-eslint-parser`             |

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";
import tseslint from "typescript-eslint";
import vueParser from "vue-eslint-parser";
import svelteParser from "svelte-eslint-parser";
import angularTemplateParser from "@angular-eslint/template-parser";

export default [
  ...intlayer.configs.recommended,

  {
    files: ["**/*.{ts,tsx,jsx}"],
    languageOptions: { parser: tseslint.parser },
  },
  {
    files: ["**/*.vue"],
    languageOptions: {
      parser: vueParser,
      parserOptions: { parser: tseslint.parser },
    },
  },
  {
    files: ["**/*.svelte"],
    languageOptions: {
      parser: svelteParser,
      parserOptions: { parser: tseslint.parser },
    },
  },
  {
    files: ["**/*.component.html"],
    languageOptions: { parser: angularTemplateParser },
  },
];
```

Nainstalujte pouze ty parsery, které váš projekt vyžaduje.

> **Známé omezení.** V šablonách Vue a Angularu výraz jako `{{ content[key] }}` není kontrolován pravidlem `no-dynamic-field-access`. Dynamická čtení zapsaná ve skriptovém bloku jsou zachycena normálně.
