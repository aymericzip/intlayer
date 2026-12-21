---
createdAt: 2024-08-13
updatedAt: 2026-12-20
priority: 8
title: Konfigurace (Configuration)
description: Naučte se, jak nakonfigurovat Intlayer pro vaši aplikaci. Porozumějte různým nastavením a možnostem dostupným pro přizpůsobení Intlayer vašim potřebám.
keywords:
  - Konfigurace
  - Nastavení
  - Přizpůsobení
  - Intlayer
  - Možnosti
slugs:
  - doc
  - concept
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "Nahradit `system.codeDir` a `system.excludedPath` poli `code` a `exclude` pravidel obsahu"
  - version: 10.0.0
    date: 2026-12-20
    changes: "Přesunout `codeDir`, `excludedPath` a `outputFormat` do `system`, přejmenovat `liveSync` na `liveContent`. `excludedPath` ve výchozím stavu vynechává `out` a další výstupy buildu, čte názvy jako `.gitignore` a platí i pro extrakci. Zdokumentovat `flags`, `experiments` a `database`"
  - version: 10.0.0
    date: 2026-12-19
    changes: "`editor` je rozdělen na `auth`, `editor`, `studio` a `liveContent`: přihlašovací údaje a `applicationURL` se přesouvají do `auth`, `cmsURL` a `backendURL` do `studio`, pole `liveSync*` do `liveContent` a z `editorURL` se stává `editor.url`. Spusťte `npx intlayer config migrate` pro aktualizaci konfiguračního souboru"
  - version: 9.11.0
    date: 2026-12-08
    changes: "Ve výchozím nastavení vyloučit soubory test a spec v `excludedPath`"
  - version: 9.10.0
    date: 2026-12-04
    changes: "Přidáno pole `preset` pro dědění konfiguračních souborů"
  - version: 9.9.7
    date: 2026-12-02
    changes: "Výchozí extrakce `description`; přidány volby `compiler.extractAttributes`, `compiler.extractComponentProps` a `compiler.cache`"
  - version: 9.3.3
    date: 2026-08-22
    changes: "Analytika je nyní ve výchozím stavu zapnutá, pokud je nainstalován `@intlayer/analytics`"
  - version: 9.1.3
    date: 2026-08-06
    changes: "Změna `routing.enableProxy` na tři stavy: nenastaveno (auto), `true`, `false`"
  - version: 9.0.0
    date: 2026-07-11
    changes: "Přidána konfigurace `analytics`"
  - version: 9.0.0
    date: 2026-06-24
    changes: "Add `enableProxy` option to the routing configuration"
  - version: 8.10.0
    date: 2026-06-17
    changes: "Přidání možnosti `format` do konfigurace slovníku"
  - version: 8.9.4
    date: 2026-05-12
    changes: "Přidána podpora pro poskytovatele LM Studio"
  - version: 8.7.0
    date: 2026-04-08
    changes: "Přidány volby `prune` a `minify` do konfigurace sestavení"
  - version: 8.7.0
    date: 2026-04-03
    changes: "Přidána volba `currentDomain`"
  - version: 8.4.0
    date: 2026-03-20
    changes: "Přidána objektová notace pro jednotlivé lokality pro 'compiler.output' a 'dictionary.fill'"
  - version: 8.3.0
    date: 2026-03-11
    changes: "'baseDir' přesunut z konfigurace 'content' do konfigurace 'system'"
  - version: 8.2.0
    date: 2026-03-09
    changes: "Aktualizovány volby kompilátoru, přidána podpora pro 'output' a 'noMetadata'"
  - version: 8.1.7
    date: 2026-02-25
    changes: "Aktualizovány volby kompilátoru"
  - version: 8.1.5
    date: 2026-02-23
    changes: "Přidána volba kompilátoru 'build-only' a prefix slovníku"
  - version: 8.0.6
    date: 2026-02-12
    changes: "Přidána podpora pro poskytovatele Open Router, Alibaba, Amazon, Google Vertex Bedrock, Fireworks, Groq, Hugging Face a Together.ai"
  - version: 8.0.5
    date: 2026-02-06
    changes: "Přidán `dataSerialization` do konfigurace AI"
  - version: 8.0.0
    date: 2026-01-24
    changes: "Režim importu `live` přejmenován na `fetch` pro lepší popis základního mechanismu."
  - version: 8.0.0
    date: 2026-01-22
    changes: "Konfigurace sestavení `importMode` přesunuta do konfigurace `dictionary`."
  - version: 8.0.0
    date: 2026-01-22
    changes: "Přidána volba `rewrite` do konfigurace routování"
  - version: 8.0.0
    date: 2026-01-18
    changes: "Konfigurace systému oddělena od konfigurace obsahu. Interní cesty přesunuty do vlastnosti `system`. Přidán `codeDir` pro oddělení souborů obsahu od transformace kódu."
  - version: 8.0.0
    date: 2026-01-18
    changes: "Přidány volby slovníku `location` a `schema`"
  - version: 7.5.1
    date: 2026-01-10
    changes: "Přidána podpora pro formáty souborů JSON5 a JSONC"
  - version: 7.5.0
    date: 2025-12-17
    changes: "Přidána volba `buildMode`"
  - version: 7.0.0
    date: 2025-10-25
    changes: "Přidána konfigurace `dictionary`"
  - version: 7.0.0
    date: 2025-10-21
    changes: "`middleware` nahrazen konfigurací `routing`"
  - version: 7.0.0
    date: 2025-10-12
    changes: "Přidána volba `formatCommand`"
  - version: 6.2.0
    date: 2025-10-12
    changes: "Aktualizována volba `excludedPath`"
  - version: 6.0.2
    date: 2025-09-23
    changes: "Přidána volba `outputFormat`"
  - version: 6.0.0
    date: 2025-09-21
    changes: "Odstraněna pole `dictionaryOutput` a `i18nextResourcesDir`"
  - version: 6.0.0
    date: 2025-09-16
    changes: "Přidán režim importu `live`"
  - version: 6.0.0
    date: 2025-09-04
    changes: "Pole `hotReload` nahrazeno `liveSync` a přidána pole `liveSyncPort`, `liveSyncURL`"
  - version: 5.6.1
    date: 2025-07-25
    changes: "`activateDynamicImport` nahrazen volbou `importMode`"
  - version: 5.6.0
    date: 2025-07-13
    changes: "Výchozí `contentDir` změněn z `['src']` na `['.']`"
  - version: 5.5.11
    date: 2025-06-29
    changes: "Přidány příkazy `docs`"
author: aymericzip
---

# Konfigurace

## Přehled

Konfigurační soubory Intlayer umožňují přizpůsobit různé aspekty pluginu, jako je internacionalizace, middleware a správa obsahu. Tento dokument poskytuje podrobný popis každé vlastnosti v konfiguraci.

## Obsah

<TOC/>

## Podpora konfiguračních souborů

Intlayer přijímá formáty konfiguračních souborů JSON, JS, MJS a TS:

- `intlayer.config.ts`
- `intlayer.config.js`
- `intlayer.config.json`
- `intlayer.config.json5`
- `intlayer.config.jsonc`
- `intlayer.config.cjs`
- `intlayer.config.mjs`
- `.intlayerrc`

## Příklad konfiguračního souboru

````typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";
import { nextjsRewrite } from "intlayer/routing";
import { syncJSON } from "@intlayer/sync-json-plugin";
import { z } from "zod";

/**
 * Příklad konfiguračního souboru Intlayer se všemi dostupnými možnostmi.
 */
const config: IntlayerConfig = {
  /**
   * Vytvoří konfiguraci na základě jiného konfiguračního souboru Intlayer.
   * Cesty se řeší relativně k souboru, který je deklaruje
   */
  preset: "../../packages/i18n/intlayer.config.ts",
  /**
   * Konfigurace internacionalizace.
   */
  internationalization: {
    /**
     * Seznam podporovaných lokalit v aplikaci.
     * Výchozí: [Locales.ENGLISH]
     */
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],

    /**
     * Seznam povinných lokalit, které musí být definovány v každém slovníku.
     * Pokud je prázdný, jsou v režimu `strict` povinné všechny lokality.
     * Výchozí: []
     */
    requiredLocales: [Locales.ENGLISH],

    /**
     * Úroveň přísnosti pro internacionalizovaný obsah.
     * - "strict": Vyvolá chybu, pokud deklarovaná lokalita chybí nebo není deklarována.
     * - "inclusive": Vyvolá varování, pokud deklarovaná lokalita chybí.
     * - "loose": Přijímá jakoukoli existující lokalitu.
     * Výchozí: "inclusive"
     */
    strictMode: "inclusive",

    /**
     * Výchozí lokalita použitá jako záložní, pokud požadovaná lokalita není nalezena.
     * Výchozí: Locales.ENGLISH
     */
    defaultLocale: Locales.ENGLISH,
  },

  /**
   * Nastavení ovládající operace se slovníky a chování při chybějícím obsahu.
   */
  dictionary: {
    /**
     * Ovládá způsob importu slovníků.
     * - "static": Statický import během sestavení.
     * - "dynamic": Dynamický import pomocí Suspense.
     * - "fetch": Načítá se za běhu z Live Content.
     * Výchozí: "static"
     */
    importMode: "static",

    /**
     * Výchozí formát zpráv slovníků.
     * - "intlayer": nativní formát Intlayer.
     * - "icu": formát zpráv ICU (next-intl, react-intl…).
     * - "i18next": interpolační formát i18next.
     * - "vue-i18n": formát vue-i18n.
     * - "po": formát GNU gettext.
     * Výchozí: "intlayer"
     */
    format: "intlayer",

    /**
     * Strategie pro automatické doplnění chybějících překladů pomocí AI.
     * Může být boolean nebo vzor cesty pro uložení doplněného obsahu.
     * Výchozí: true
     */
    fill: true,

    /**
     * Fyzické umístění souborů slovníku.
     * - "local": Uloženo v lokálním souborovém systému.
     * - "remote": Uloženo v Intlayer Studio.
     * - "hybrid": Uloženo lokálně i v Intlayer Studio.
     * - "plugin" (nebo libovolný vlastní řetězec): Poskytováno pluginem nebo vlastním zdrojem.
     * Výchozí: "local"
     */
    location: "local",

    /**
     * Zda automaticky transformovat obsah (např. Markdown na HTML).
     * Výchozí: false
     */
    contentAutoTransformation: false,
  },

  /**
   * Konfigurace routování a middleware.
   */
  routing: {
    /**
     * Strategie routování podle lokality.
     * - "prefix-no-default": Prefix pro všechny lokality kromě výchozí (např. /dashboard, /fr/dashboard).
     * - "prefix-all": Prefix pro všechny lokality (např. /en/dashboard, /fr/dashboard).
     * - "no-prefix": Žádná lokalita v URL.
     * - "search-params": Použití ?locale=...
     * Výchozí: "prefix-no-default"
     */
    mode: "prefix-no-default",

    /**
     * Zapíná proxy pro směrování locale v Intlayeru (middleware).
     * Řeší detekci locale, přesměrování a přepisy URL ve dev, preview a SSR.
     * - nenastaveno (auto): dev a preview servery drží směrování řízené URL a ignorují
     *   locale uloženou v cookies a hlavičkách. Prefixy se stále vyhodnocují, locale
     *   se stále ukládá a detekce Accept-Language stále platí.
     *   V produkci se chová jako `true`.
     * - true: plné chování ve všech prostředích.
     * - false: žádné směrování locale.
     * Výchozí: undefined (auto)
     */
    enableProxy: undefined,

    /**
     * Kde ukládat uživatelem zvolenou lokalitu.
     * Možnosti: 'cookie', 'localStorage', 'sessionStorage', 'header' nebo jejich pole.
     * Výchozí: ['cookie', 'header']
     */
    storage: ["cookie", "header"],

    /**
     * Základní cesta pro URL aplikace.
     * Výchozí: ""
     */
    basePath: "",

    /**
     * Vlastní pravidla přepisu URL pro cesty v konkrétních lokalitách.
     */
    rewrite: nextjsRewrite({
      "/[locale]/about": {
        en: "/[locale]/about",
        fr: "/[locale]/a-propos",
      },
    }),

    /**
     * Mapuje lokality na doménová jména hostitelů pro směrování založené na doménách.
     * URL pro tyto lokality budou absolutní (např. https://intlayer.cn/).
     * Doména implikuje lokalitu, takže do cesty není přidán žádný prefix lokality.
     * Výchozí: undefined
     */
    domains: {
      en: "intlayer.org",
      zh: "intlayer.cn",
    },
  },

  /**
   * Nastavení pro hledání a zpracování souborů obsahu.
   */
  content: {
    /**
     * Přípony souborů pro skenování slovníků.
     * Výchozí: ['.content.ts', '.content.js', '.content.json', atd.]
     */
    fileExtensions: [".content.ts", ".content.js", ".content.json"],

    /**
     * Adresáře, kde se nacházejí soubory .content.
     * Výchozí: ["."]
     */
    contentDir: ["src"],

    /**
     * Zda sledovat změny a regenerovat slovníky během vývoje.
     * Výchozí: true ve vývojovém režimu
     */
    watch: true,

    /**
     * Příkaz pro formátování nově vytvořených / aktualizovaných souborů .content.
     */
    formatCommand: 'npx prettier --write "{{file}}"',
  },

  /**
   * Přihlašovací údaje, které propojují projekt s platformou Intlayer.
   */
  auth: {
    /**
     * Přístupový klíč projektu z Intlayer Studio.
     */
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,

    /**
     * URL vaší aplikace pro validaci původu (origin).
     * Výchozí: ""
     */
    applicationURL: "http://localhost:3000",
  },

  /**
   * Konfigurace vizuálního editoru.
   */
  editor: {
    /**
     * Zda je vizuální editor povolen.
     * Výchozí: false
     */
    enabled: true,

    /**
     * Port pro lokální editor server.
     * Výchozí: 8000
     */
    port: 8000,

    /**
     * Veřejná URL pro editor.
     * Výchozí: "http://localhost:8000"
     */
    url: "http://localhost:8000",
  },

  /**
   * Konfigurace Intlayer Studio.
   */
  studio: {
    /**
     * Načítá slovníky z Intlayer Studio při buildu.
     * Výchozí: true
     */
    enabled: true,

    /**
     * URL Intlayer Studio.
     * Výchozí: "https://studio.intlayer.org"
     */
    url: "https://studio.intlayer.org",

    /**
     * URL backend API serveru.
     * Výchozí: "https://back.intlayer.org"
     */
    backendURL: "https://back.intlayer.org",

    /**
     * Která strana vyhraje, když slovník existuje lokálně i ve Studiu.
     * Výchozí: "local_first"
     */
    dictionaryPriorityStrategy: "local_first",
  },

  /**
   * Konfigurace Live Content.
   *
   * Aktualizujte obsah své aplikace v produkci
   * bez rebuildu nebo opětovného nasazení.
   */
  liveContent: {
    /**
     * Zda povolit aktualizace obsahu za běhu.
     * Výchozí: false
     */
    enabled: true,
  },

  /**
   * Konfigurace analytiky (analytics).
   */
  analytics: {
    /**
     * Zda je povoleno shromažďování analytiky (zobrazení stránek, expozice obsahu, A/B události).
     * Vyžaduje nainstalovaný balíček `@intlayer/analytics` a nastavení `auth.clientId` pro atribuci.
     * Výchozí: true
     */
    enabled: true,

    /**
     * Milisekundy mezi automatickým dávkovým odesíláním na backend.
     * Výchozí: 20000
     */
    flushInterval: 20000,

    /**
     * Podíl relací k zaznamenání, od 0 (žádná) do 1 (všechny).
     * Výchozí: 1
     */
    sampleRate: 1,
  },

  /**
   * Nastavení překladů a generování pomocí AI.
   */
  ai: {
    /**
     * Použitý poskytovatel AI.
     * Možnosti: 'openai', 'anthropic', 'mistral', 'deepseek', 'gemini', 'ollama', 'openrouter', 'alibaba', 'fireworks', 'groq', 'huggingface', 'bedrock', 'googlevertex', 'togetherai', 'lmstudio', 'moonshotai'
     * Výchozí: 'openai'
     */
    provider: "openai",

    /**
     * Použitý model zvoleného poskytovatele.
     */
    model: "gpt-5.6-terra",

    /**
     * API klíč poskytovatele.
     */
    apiKey: process.env.OPENAI_API_KEY,

    /**
     * Globální kontext pro vedení AI při generování překladů.
     */
    applicationContext: "Toto je aplikace pro rezervaci cest.",

    /**
     * Základní URL pro AI API.
     */
    baseURL: "http://localhost:3000",

    /**
     * Serializace dat
     *
     * Možnosti:
     * - "json": Výchozí, spolehlivé; spotřebovává více tokenů.
     * - "toon": Méně tokenů, méně stabilní než JSON.
     *
     * Výchozí: "json"
     */
    dataSerialization: "json",
  },

  /**
   * Nastavení sestavení a optimalizace.
   */
  build: {
    /**
     * Režim spuštění sestavení.
     * - "auto": Automatické sestavení během sestavení aplikace.
     * - "manual": Vyžaduje explicitní příkaz sestavení.
     * Výchozí: "auto"
     */
    mode: "auto",

    /**
     * Zda optimalizovat výsledný balíček odstraněním nepoužívaných slovníků.
     * Výchozí: true v produkci
     */
    optimize: true,

    /**
     * Minifikujte slovníky pro snížení velikosti balíčku.
     * Výchozí: false
     *
     * Poznámka:
     * - Tato možnost bude ignorována, pokud je `optimize` zakázáno.
     * - Tato možnost bude ignorována, pokud je `editor.enabled` nastaveno na true.
     */
    minify: true,

    /**
     * Odstraňte nepoužívané klíče ve slovnících.
     * Výchozí: false
     *
     * Poznámka:
     * - Tato možnost bude ignorována, pokud je `optimize` zakázáno.
     */
    purge: true,

    /**
     * Seskupit chunky slovníků podle jazyka na základě hranice dělení kódu, která
     * je používá, aby líně načtená stránka získala svůj obsah jedním požadavkem.
     * Výchozí: true
     *
     * Poznámka:
     * - Platí pouze pro slovníky používající `importMode: 'dynamic'`.
     */
    chunkGrouping: true,

    /**
     * Načíst slovník společně s chunkem, který jej používá, místo jeho stažení až
     * po vykreslení daného chunku. Čtení se vykreslí synchronně místo pozastavení,
     * takže navigace už neproblikne stavem načítání.
     * Výchozí: true
     *
     * Poznámka:
     * - Čeká se pouze na vyhodnocený jazyk, stránka tedy stahuje jen jazyk, který
     *   zobrazuje.
     */
    dictionariesPreload: true,

    /**
     * Zda má sestavení kontrolovat typy TypeScript.
     * Výchozí: false
     */
    checkTypes: false,
  },

  /**
   * Konfigurace logování.
   */
  log: {
    /**
     * Úroveň logování.
     * - "default": Standardní logování.
     * - "verbose": Podrobné ladicí logování.
     * - "disabled": Bez logování.
     * Výchozí: "default"
     */
    mode: "default",

    /**
     * Prefix pro všechny zprávy v logu.
     * Výchozí: "[intlayer]"
     */
    prefix: "[intlayer]",
  },

  /**
   * Konfigurace systému (pokročilé případy užití)
   */
  system: {
    /**
     * Formáty generovaných vstupních bodů slovníků.
     * Výchozí: ["esm", "cjs"]
     */
    outputFormat: ["esm", "cjs"],

    /**
     * Adresář pro uložení lokalizovaných slovníků.
     */
    dictionariesDir: ".intlayer/dictionary",

    /**
     * Adresář pro rozšíření modulů (module augmentation).
     */
    moduleAugmentationDir: ".intlayer/types",

    /**
     * Adresář pro uložení nesloučených slovníků.
     */
    unmergedDictionariesDir: ".intlayer/unmerged_dictionary",

    /**
     * Adresář pro uložení typů slovníků.
     */
    typesDir: ".intlayer/types",

    /**
     * Adresář, kde jsou uloženy hlavní soubory aplikace.
     */
    mainDir: ".intlayer/main",

    /**
     * Adresář, kde jsou uloženy zkompilované soubory konfigurace.
     */
    configDir: ".intlayer/config",

    /**
     * Adresář pro soubory mezipaměti (cache).
     */
    cacheDir: ".intlayer/cache",
  },

  /**
   * Konfigurace kompilátoru (pokročilé případy užití)
   */
  compiler: {
    /**
     * Zda povolit kompilátor.
     *
     * - false: Zakázat kompilátor.
     * - true: Povolit kompilátor.
     * - "build-only": Přeskočit kompilátor při vývoji pro rychlejší spuštění.
     *
     * Výchozí: false
     */
    enabled: true,

    /**
     * Definuje cestu pro výstupní soubory. Nahrazuje `outputDir`.
     *
     * - Cesty `./` se rozliší relativně k adresáři komponenty.
     * - Cesty `/` se rozliší relativně ke kořenu projektu (`baseDir`).
     *
     * - Přítomnost proměnné `{{locale}}` v cestě aktivuje generování samostatných slovníků pro každou lokalitu.
     *
     * Příklad:
     * ```ts
     * {
     *   // Vytvářet vícejazyčné soubory .content.ts vedle komponenty
     *   output: ({ fileName, extension }) => `./${fileName}${extension}`,
     *
     *   // output: './{{fileName}}{{extension}}', // Ekvivalentní přes šablonový řetězec
     * }
     * ```
     *
     * ```ts
     * {
     *   // Vytvářet centralizované JSON podle lokalit v kořenu projektu
     *   output: ({ key, locale }) => `/locales/${locale}/${key}.content.json`,
     *
     *   // output: '/locales/{{locale}}/{{key}}.content.json', // Ekvivalentní přes šablonový řetězec
     * }
     * ```
     *
     * Seznam proměnných:
     *   - `fileName`: Název souboru.
     *   - `key`: Klíč obsahu.
     *   - `locale`: Lokalita obsahu.
     *   - `extension`: Přípona souboru.
     *   - `componentFileName`: Název souboru komponenty.
     *   - `componentExtension`: Přípona souboru komponenty.
     *   - `format`: Formát slovníku.
     *   - `componentFormat`: Formát slovníku komponenty.
     *   - `componentDirPath`: Cesta k adresáři komponenty.
     */
    output: ({ locale, key }) => `compiler/${locale}/${key}.json`,

    /**
     * Zda ukládat komponenty po jejich transformaci.
     * Tímto způsobem lze kompilátor spustit jednou pro transformaci aplikace a poté jej odstranit.
     */
    saveComponents: false,

    /**
     * Do vygenerovaného souboru vložit pouze obsah. Užitečné pro výstupy ve formátu i18next nebo ICU MessageFormat JSON podle lokalit.
     */
    noMetadata: false,

    /**
     * Prefix klíče slovníku
     */
    dictionaryKeyPrefix: "", // Přidat volitelný prefix pro extrahované klíče slovníků
  },

  /**
   * Zod schémata podle názvu.
   * - Validují obsah slovníku (jeho pole `schema`).
   * - Definují tabulky Intlayer Database (viz `database`).
   */
  schemas: {
    "my-schema": z.object({
      title: z.string(),
    }),
    product: z.object({
      name: z.string(),
      price: z.number(),
    }),
  },

  /**
   * Intlayer Database: schémata, která se stávají tabulkami, a jejich volby.
   */
  database: {
    tables: {
      product: { indexes: [["price"]], autoFill: true, publicRead: true },
    },
  },

  /**
   * Feature flagy podle klíče. Čtěte je pomocí `useFlag` nebo `getFlag`.
   */
  flags: {
    "new-checkout": { type: "boolean", default: false },
    "cta-copy": { type: "string", values: ["default", "urgent"] },
  },

  /**
   * Experimenty nad flagy: kdo dostane kterou hodnotu,
   * a slovníky a tabulky, které flag sledují.
   */
  experiments: {
    "cta-copy": {
      flag: "cta-copy",
      dictionaries: ["cta"],
      rules: [
        {
          kind: "experiment",
          arms: [{ value: "default" }, { value: "urgent" }],
        },
      ],
    },
  },

  /**
   * Konfigurace pluginů.
   */
  plugins: [
    syncJSON({
      format: "icu",
      source: ({ locale }) => `./messages/${locale}.json`,
    }),
  ],
};

export default config;
````

## Referenční příručka ke konfiguraci

Níže jsou popsány různé parametry konfigurace dostupné v Intlayer.

### Konfigurace internacionalizace (Internationalization)

Definuje nastavení související s internacionalizací, včetně dostupných lokalit a výchozí lokality.

| Pole              | Popis                                                                             | Typ        | Výchozí             | Příklad              | Poznámka                                                                                                                                                                                                                                                                                                               |
| ----------------- | --------------------------------------------------------------------------------- | ---------- | ------------------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `locales`         | Seznam lokalit podporovaných v aplikaci.                                          | `string[]` | `[Locales.ENGLISH]` | `['en', 'fr', 'es']` |                                                                                                                                                                                                                                                                                                                        |
| `requiredLocales` | Seznam povinných lokalit v aplikaci.                                              | `string[]` | `[]`                | `[]`                 | • Pokud je prázdný, jsou v režimu `strict` povinné všechny lokality.<br/>• Ujistěte se, že povinné lokality jsou definovány také v poli `locales`.                                                                                                                                                                     |
| `strictMode`      | Zajišťuje robustní implementaci internacionalizovaného obsahu pomocí TypeScriptu. | `string`   | `'inclusive'`       |                      | • Pokud `"strict"`: funkce `t` vyžaduje definici každé deklarované lokality - vyvolá chybu, pokud některá chybí nebo není deklarována.<br/>• Pokud `"inclusive"`: varuje před chybějícími lokalitami, ale umožňuje použití existujících nedeklarovaných.<br/>• Pokud `"loose"`: přijímá jakoukoli existující lokalitu. |
| `defaultLocale`   | Výchozí lokalita použitá jako záložní, pokud požadovaná lokalita není nalezena.   | `string`   | `Locales.ENGLISH`   | `'en'`               | Používá se k určení lokality, když není uvedena v URL, cookie nebo hlavičce.                                                                                                                                                                                                                                           |

### Konfigurace ověřování (Auth)

Definuje přihlašovací údaje, které propojují projekt s platformou Intlayer (Studio, Live Content, Intlayer Database, feature flagy, analytika), a URL aplikace.

| Pole             | Popis                                                                                                                                                                  | Typ                               | Výchozí     | Příklad                                                                                         | Poznámka                                                                                                                                            |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ----------- | ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `clientId`       | Umožňuje balíčkům intlayer autentizovat se na backendu přes oAuth2. Pro získání přístupového tokenu přejděte n[Intlayer Studio](https://studio.intlayer.org/projects). | `string` &#124; <br/> `undefined` | `undefined` |                                                                                                 | Musí být uchováváno v tajnosti; použijte proměnné prostředí.                                                                                        |
| `clientSecret`   | Umožňuje balíčkům intlayer autentizovat se na backendu přes oAuth2. Pro získání přístupového tokenu přejděte n[Intlayer Studio](https://studio.intlayer.org/projects). | `string` &#124; <br/> `undefined` | `undefined` |                                                                                                 | Musí být uchováváno v tajnosti; použijte proměnné prostředí.                                                                                        |
| `applicationURL` | URL aplikace.                                                                                                                                                          | `string`                          | `undefined` | `'http://localhost:3000'` <br/> `'https://example.com'` <br/> `process.env.INTLAYER_EDITOR_URL` | • Používá se k omezení původu (origin) editoru z bezpečnostních důvodů.<br/>• Pokud je nastaveno na `'*'`, je editor přístupný z jakéhokoli původu. |

### Konfigurace editoru (Editor)

Definuje nastavení pro vestavěný vizuální editor, včetně portu serveru a stavu povolení.

| Pole      | Popis                                             | Typ       | Výchozí                   | Příklad                                                                                         | Poznámka                                                                                                                                                                                                                        |
| --------- | ------------------------------------------------- | --------- | ------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled` | Zda má aplikace komunikovat s vizuálním editorem. | `boolean` | `false`                   | `process.env.NODE_ENV !== 'production'`                                                         | • Pokud `false`, editor nemůže s aplikací komunikovat.<br/>• Zakázání pro určitá prostředí zvyšuje bezpečnost.                                                                                                                  |
| `port`    | Port používaný serverem vizuálního editoru.       | `number`  | `8000`                    |                                                                                                 |                                                                                                                                                                                                                                 |
| `url`     | URL serveru editoru.                              | `string`  | `'http://localhost:8000'` | `'http://localhost:3000'` <br/> `'https://example.com'` <br/> `process.env.INTLAYER_EDITOR_URL` | • Používá se k omezení původů, které mohou komunikovat s aplikací.<br/>• Pokud je nastaveno na `'*'`, je přístupný z jakéhokoli původu.<br/>• Musí být nastaveno, pokud byl změněn port nebo je editor hostován na jiné doméně. |

### Konfigurace Intlayer Studio

Definuje, kde běží Intlayer Studio a jak se jeho slovníky slučují s lokálními.

| Pole                         | Popis                                                                    | Typ       | Výchozí                         | Příklad                         | Poznámka                                                                                                                                  |
| ---------------------------- | ------------------------------------------------------------------------ | --------- | ------------------------------- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`                    | Načítá slovníky Studio během buildu.                                     | `boolean` | `true`                          | `false`                         | Vyžaduje `auth.clientId` a `auth.clientSecret`.                                                                                           |
| `url`                        | URL Intlayer Studio.                                                     | `string`  | `'https://studio.intlayer.org'` | `'https://studio.intlayer.org'` |                                                                                                                                           |
| `backendURL`                 | URL backend serveru.                                                     | `string`  | `https://back.intlayer.org`     | `http://localhost:4000`         |                                                                                                                                           |
| `dictionaryPriorityStrategy` | Strategie priority slovníků, pokud existují lokální i vzdálené slovníky. | `string`  | `'local_first'`                 | `'distant_first'`               | • `'distant_first'`: prioritizuje vzdálené slovníky před lokálními.<br/>• `'local_first'`: prioritizuje lokální slovníky před vzdálenými. |

### Konfigurace Live Content (Live Content)

Live Content aktualizuje obsah běžící aplikace, i v produkci, bez rebuildu nebo opětovného nasazení. Úpravy provedené v Intlayer Studio nebo ve vizuálním editoru se dostanou na otevřené stránky. Viz [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/live-sync.md).

| Pole      | Popis                                                                                              | Typ       | Výchozí                      | Příklad                   | Poznámka                                                                                                                                          |
| --------- | -------------------------------------------------------------------------------------------------- | --------- | ---------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled` | Aktualizuje otevřené stránky, když se obsah změní ve Studiu, ve vizuálním editoru nebo v backendu. | `boolean` | `false`                      | `true`                    | • Build bez Live Content odstraní jeho kód z bundlu.<br/>• Stránky čtou obsah z `intlayer live`: hostujte jej blízko aplikace.                    |
| `port`    | Port, na kterém `intlayer live` naslouchá, když se spustí bez portů (bez proxy).                   | `number`  | port z `url`, jinak `4000`   | `4000`                    |                                                                                                                                                   |
| `url`     | Origin `intlayer live`, bez cesty. Live trasy jsou vždy pod `/_intlayer`.                          | `string`  | `undefined` (origin stránky) | `'http://localhost:4000'` | • Nechte nenastavené v režimu proxy (`intlayer live 3000:4143`).<br/>• Nastavte, když `intlayer live` běží na vlastním portu, a pro React Native. |

### Konfigurace analytiky (Analytics)

Definuje nastavení související s analytikou Intlayer: shromažďování informací o tom, jaký obsah je uživatelům skutečně zobrazován (zobrazení stránek, expozice obsahu), a podporu A/B testování obsahu.

Analytika je ve výchozím stavu zapnutá (opt-out): sbírat začne, jakmile je nainstalován balíček `@intlayer/analytics` **a** je nakonfigurován projektový klíč (`auth.clientId`) pro atribuci. Nastavte `analytics.enabled` na `false`, nebo balíček neinstalujte, a celá integrace analytiky je odstraněna z balíčku vaší aplikace (dead-code elimination).

| Pole            | Popis                                                                              | Typ       | Výchozí | Příklad | Poznámka                                                                                                                                                                 |
| --------------- | ---------------------------------------------------------------------------------- | --------- | ------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `enabled`       | Povolí shromažďování analytiky (zobrazení stránek, expozice obsahu, A/B události). | `boolean` | `true`  | `false` | Vyžaduje nainstalovaný balíček `@intlayer/analytics` a nastavení `auth.clientId` pro atribuci; jinak analytika zůstává vypnutá, i když je `enabled` nastaveno na `true`. |
| `flushInterval` | Milisekundy mezi automatickým dávkovým odesíláním na backend.                      | `number`  | `20000` | `10000` |                                                                                                                                                                          |
| `sampleRate`    | Podíl relací k zaznamenání, od `0` (žádná) do `1` (všechny).                       | `number`  | `1`     | `0.5`   | Vzorkování je deterministické pro každou relaci, takže zaznamenaná relace hlásí všechny své události (žádné částečné trychtýře).                                         |

### Konfigurace routování (Routing)

Nastavení ovládající chování routování, včetně struktury URL, ukládání lokalit a správy middleware.

| Pole          | Popis                                                                                                                                                                                                                      | Typ                                                                                                                                                                                                          | Výchozí                | Příklad                                                                                                                                                                                           | Poznámka                                                                                                                                                                                                                                                                                                                                                |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mode`        | Režim routování URL pro správu lokalit.                                                                                                                                                                                    | `'prefix-no-default'` &#124; <br/> `'prefix-all'` &#124; <br/> `'no-prefix'` &#124; <br/> `'search-params'`                                                                                                  | `'prefix-no-default'`  | `'prefix-no-default'`: `/dashboard` (en) nebo `/fr/dashboard` (fr). `'prefix-all'`: `/en/dashboard`. `'no-prefix'`: lokalita spravována jinými způsoby. `'search-params'`: `/dashboard?locale=fr` | Neovlivňuje správu cookies nebo úložiště lokalit.                                                                                                                                                                                                                                                                                                       |
| `enableProxy` | Zapíná proxy pro směrování locale v Intlayeru (middleware).                                                                                                                                                                | `boolean` &#124; <br/> `undefined`                                                                                                                                                                           | `undefined` (auto)     | `true`                                                                                                                                                                                            | • Nenastaveno (auto): dev a preview servery ignorují locale uloženou v cookies/hlavičkách jako zdroj přesměrování; prefixy, ukládání locale a detekce `Accept-Language` stále platí. V produkci se chová jako `true`.<br/>• `true`: plné chování všude.<br/>• `false`: žádné směrování locale. V Next.js se middleware `intlayerProxy` stane průchozím. |
| `storage`     | Konfigurace ukládání lokality na klientovi.                                                                                                                                                                                | `false` &#124; <br/> `'cookie'` &#124; <br/> `'localStorage'` &#124; <br/> `'sessionStorage'` &#124; <br/> `'header'` &#124; <br/> `CookiesAttributes` &#124; <br/> `StorageAttributes` &#124; <br/> `Array` | `['cookie', 'header']` | `'localStorage'` <br/> `[{ type: 'cookie', name: 'custom-locale', secure: true }]`                                                                                                                | Viz tabulka parametrů úložiště níže.                                                                                                                                                                                                                                                                                                                    |
| `basePath`    | Základní cesta pro URL aplikace.                                                                                                                                                                                           | `string`                                                                                                                                                                                                     | `''`                   | `'/my-app'`                                                                                                                                                                                       | Pokud aplikace běží na adrese `https://example.com/my-app`, basePath je `'/my-app'` a URL se stanou `https://example.com/my-app/en`.                                                                                                                                                                                                                    |
| `rewrite`     | Vlastní pravidla přepisu URL, která přebíjejí výchozí režim routování pro konkrétní cesty. Podporuje dynamické parametry `[param]`.                                                                                        | `Record<string, StrictModeLocaleMap<string>>`                                                                                                                                                                | `undefined`            | Viz příklad níže                                                                                                                                                                                  | • Pravidla přepisu mají prioritu před `mode`.<br/>• Funguje s Next.js a Vite.<br/>• `getLocalizedUrl()` automaticky aplikuje odpovídající pravidla.<br/>• Viz [Vlastní přepisy URL](https://github.com/aymericzip/intlayer/blob/main/docs/docs/cs/custom_url_rewrites.md).                                                                              |
| `domains`     | Mapuje lokality na doménová jména hostitelů pro směrování založené na doménách. Pokud je nastaveno, URL pro danou lokalitu používají tuto doménu jako základ (absolutní URL) a do cesty není přidán žádný prefix lokality. | `Partial<Record<Locale, string>>`                                                                                                                                                                            | `undefined`            | `{ zh: 'intlayer.zh', fr: 'intlayer.org' }`                                                                                                                                                       | • Výchozí protokol je `https://`, pokud není součástí hostitele.<br/>• Doména sama identifikuje lokalitu, takže prefix `/zh/` není přidán.<br/>• `getLocalizedUrl('/', 'zh')` vrací `https://intlayer.zh/`.                                                                                                                                             |

**Příklad `rewrite`**:

```typescript
routing: {
  mode: "prefix-no-default", // Záložní strategie
  rewrite: nextjsRewrite({
    "/about": {
      en: "/about",
      fr: "/a-propos",
    },
    "/product/[slug]": {
      en: "/product/[slug]",
      fr: "/produit/[slug]",
    },
    "/blog/[category]/[id]": {
      en: "/blog/[category]/[id]",
      fr: "/journal/[category]/[id]",
    },
  }),
}
```

#### Parametry úložiště (Storage)

| Hodnota            | Poznámka                                                                                                                                                                              | Popis                                                                      |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `'cookie'`         | • Pro soulad s GDPR zajistěte řádný souhlas uživatele.<br/>• Nastavitelné přes `CookiesAttributes` (`{ type: 'cookie', name: 'custom-locale', secure: true, httpOnly: false }`).      | Ukládá lokalitu v cookies - dostupné na klientovi i serveru.               |
| `'localStorage'`   | • Nevyprší, dokud není explicitně smazáno.<br/>• Proxy Intlayer k tomu nemá přístup.<br/>• Nastavitelné přes `StorageAttributes` (`{ type: 'localStorage', name: 'custom-locale' }`). | Ukládá lokalitu v prohlížeči bez omezení doby - pouze na straně klienta.   |
| `'sessionStorage'` | • Smaže se po zavření karty/okna.<br/>• Proxy Intlayer k tomu nemá přístup.<br/>• Nastavitelné přes `StorageAttributes` (`{ type: 'sessionStorage', name: 'custom-locale' }`).        | Ukládá lokalitu po dobu relace stránky - pouze na straně klienta.          |
| `'header'`         | • Užitečné pro volání API.<br/>• Strana klienta k tomu nemá přístup.<br/>• Nastavitelné přes `StorageAttributes` (`{ type: 'header', name: 'custom-locale' }`).                       | Ukládá nebo předává lokalitu přes HTTP hlavičky - pouze na straně serveru. |

#### Atributy cookie (Cookies Attributes)

Při použití ukládání v cookies lze nastavit další atributy:

| Pole       | Popis                                                                                                         | Typ                                                   |
| ---------- | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| `name`     | Název cookie. Výchozí: `'INTLAYER_LOCALE'`                                                                    | `string`                                              |
| `domain`   | Doména cookie. Výchozí: `undefined`                                                                           | `string`                                              |
| `path`     | Cesta cookie. Výchozí: `undefined`                                                                            | `string`                                              |
| `secure`   | Vyžadovat HTTPS. Výchozí: `undefined`                                                                         | `boolean`                                             |
| `httpOnly` | Vlajka HTTP-only. Výchozí: `undefined`                                                                        | `boolean`                                             |
| `sameSite` | Politika SameSite.                                                                                            | `'strict'` &#124; <br/> `'lax'` &#124; <br/> `'none'` |
| `expires`  | Číslo udává dny od vytvoření; datum (nebo ISO řetězec data) je absolutní datum vypršení. Výchozí: `undefined` | `Date` &#124; <br/> `number` &#124; <br/> `string`    |
| `maxAge`   | Životnost v sekundách od vytvoření. Má přednost před `expires`. Výchozí: `undefined`                          | `number`                                              |

#### Atributy úložiště (Storage Attributes)

Při použití localStorage nebo sessionStorage:

| Pole   | Popis                                                | Typ                                              |
| ------ | ---------------------------------------------------- | ------------------------------------------------ |
| `type` | Typ úložiště.                                        | `'localStorage'` &#124; <br/> `'sessionStorage'` |
| `name` | Název klíče v úložišti. Výchozí: `'INTLAYER_LOCALE'` | `string`                                         |

#### Příklady konfigurace

Zde je několik běžných příkladů konfigurace pro novou strukturu routování v7:

**Základní konfigurace (výchozí)**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
    storage: "localStorage",
    basePath: "",
  },
};

export default config;
```

**Konfigurace se souladem s GDPR**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
    storage: [
      {
        type: "localStorage",
        name: "user-locale",
      },
      {
        type: "cookie",
        name: "user-locale",
        secure: true,
        sameSite: "strict",
        httpOnly: false,
      },
    ],
    basePath: "",
  },
};

export default config;
```

**Režim parametrů hledání (Search Params)**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "search-params",
    storage: "localStorage",
    basePath: "",
  },
};

export default config;
```

**Režim bez prefixu s vlastním úložištěm**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "no-prefix",
    storage: {
      type: "sessionStorage",
      name: "app-locale",
    },
    basePath: "/my-app",
  },
};

export default config;
```

**Vlastní přepis URL s dynamickými cestami**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { nextjsRewrite } from "intlayer/routing";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default", // Záloha pro nepřepsané cesty
    storage: "cookie",
    rewrite: nextjsRewrite({
      "/about": {
        en: "/about",
        fr: "/a-propos",
      },
      "/product/[slug]": {
        en: "/product/[slug]",
        fr: "/produit/[slug]",
      },
      "/blog/[category]/[id]": {
        en: "/blog/[category]/[id]",
        fr: "/journal/[category]/[id]",
      },
    }),
  },
};

export default config;
```

### Konfigurace obsahu (Content)

Nastavení související s tím, jak se obsah spravuje v aplikaci, včetně názvů adresářů, přípon souborů a odvozených konfigurací.

| Pole             | Popis                                                                                       | Typ        | Výchozí                                                                                                                                               | Příklad                                                                                                                                                                                                                                                | Poznámka                                                                                                                                |
| ---------------- | ------------------------------------------------------------------------------------------- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| `watch`          | Udává, zda má Intlayer sledovat změny v souborech deklarace obsahu pro regeneraci slovníků. | `boolean`  | `true`                                                                                                                                                |                                                                                                                                                                                                                                                        |                                                                                                                                         |
| `fileExtensions` | Přípony souborů pro skenování při kompilaci slovníků.                                       | `string[]` | `['.content.ts', '.content.js', '.content.cjs', '.content.mjs', '.content.json', '.content.json5', '.content.jsonc', '.content.tsx', '.content.jsx']` | `['.data.ts', '.data.js', '.data.json']`                                                                                                                                                                                                               | Přizpůsobení pomůže vyhnout se konfliktům.                                                                                              |
| `contentDir`     | Cesta k adresáři, kde jsou uloženy soubory definice obsahu (`.content.*`).                  | `string[]` | `['.']`                                                                                                                                               | `['src', '../../ui-library', require.resolve("@my-package/content"), '@my-package/content']`                                                                                                                                                           | Používá se pro sledování souborů obsahu a regeneraci slovníků.                                                                          |
| `formatCommand`  | Příkaz pro formátování souborů obsahu při jejich lokálním zápisu Intlayerem.                | `string`   | `undefined`                                                                                                                                           | `'npx oxfmt "{{file}}"'` (oxfmt), `'vp fmt "{{file}}"'` (Vite+), `'npx prettier --write "{{file}}" --log-level silent'` (Prettier), `'npx biome format "{{file}}" --write --log-level none'` (Biome), `'npx eslint --fix "{{file}}" --quiet'` (ESLint) | • `{{file}}` bude nahrazeno cestou k souboru.<br/>• Pokud není definováno, Intlayer určí automaticky (testuje prettier, biome, eslint). |

### Konfigurace slovníků (Dictionary)

Parametry ovládající operace se slovníky, včetně chování automatického doplnění a generování obsahu.

| Pole                        | Popis                                                                                                                                                     | Typ                                                                                                             | Výchozí      | Příklad                                                                                     | Poznámka                                                                                                                                                                                                                                                                                                                                                                                   |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------ | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `fill`                      | Ovládá, jak se generují výstupní soubory automatického doplnění (překlad AI).                                                                             | `boolean` &#124; <br/> `FilePathPattern` &#124; <br/> `Partial<Record<Locale, boolean &#124; FilePathPattern>>` | `true`       | `{ en: '/locales/en/{{key}}.json', fr: ({ key }) => '/locales/fr/${key}.json', es: false }` | • `true`: výchozí cesta (stejný soubor jako zdroj).<br/>• `false`: zakázat.<br/>• Šablona řetězec/funkce generuje soubory podle lokalit.<br/>• Objekt podle lokalit: každá lokalita odpovídá své šabloně; `false` ignoruje tuto lokalitu.<br/>• Zahrnutí `{{locale}}` aktivuje generování podle lokalit.<br/>• `fill` na úrovni slovníku má vždy prioritu před tímto globálním nastavením. |
| `description`               | Pomáhá editoru a CMS pochopit účel slovníku. Také se používá jako kontext pro generování překladů pomocí AI.                                              | `string`                                                                                                        | `undefined`  | `'User profile section'`                                                                    |                                                                                                                                                                                                                                                                                                                                                                                            |
| `locale`                    | Transformuje slovník do formátu pro konkrétní lokalitu. Každé deklarované pole se stává uzlem překladu. Pokud chybí, slovník je považován za vícejazyčný. | `LocalesValues`                                                                                                 | `undefined`  | `'en'`                                                                                      | Použijte toto, pokud je slovník určen pro jednu konkrétní lokalitu, nikoli pro více překladů.                                                                                                                                                                                                                                                                                              |
| `contentAutoTransformation` | Automaticky transformuje řetězce obsahu do typovaných uzlů (markdown, HTML nebo vložení).                                                                 | `boolean` &#124; <br/> `{ markdown?: boolean; html?: boolean; insertion?: boolean }`                            | `false`      | `true`                                                                                      | • Markdown : `### Title` → `md('### Title')`.<br/>• HTML : `<div>Title</div>` → `html('<div>Title</div>')`.<br/>• Vložení : `Hello {{name}}` → `insert('Hello {{name}}')`.                                                                                                                                                                                                                 |
| `location`                  | Udává, kde jsou uloženy soubory slovníků a jak jsou synchronizovány s Studio.                                                                             | `'local'` &#124; <br/> `'remote'` &#124; <br/> `'hybrid'` &#124; <br/> `'plugin'` &#124; <br/> `string`         | `'local'`    | `'hybrid'`                                                                                  | • `'local'`: správa pouze lokálně.<br/>• `'remote'`: správa pouze vzdáleně (Studio).<br/>• `'hybrid'`: správa lokálně i vzdáleně.<br/>• `'plugin'` nebo vlastní řetězec: správa pluginem nebo vlastním zdrojem.                                                                                                                                                                            |
| `importMode`                | Ovládá způsob importu slovníků.                                                                                                                           | `'static'` &#124; <br/> `'dynamic'` &#124; <br/> `'fetch'`                                                      | `'static'`   | `'dynamic'`                                                                                 | • `'static'`: statický import.<br/>• `'dynamic'`: dynamický import přes Suspense.<br/>• `'fetch'`: načítá se za běhu z Live Content; při selhání se vrací k `'dynamic'`.<br/>• Vyžaduje pluginy `@intlayer/babel` a `@intlayer/swc`.<br/>• Klíče musí být deklarovány staticky.<br/>• Ignorováno, pokud je `optimize` vypnuto.<br/>• Neovlivňuje `getIntlayer`, `getDictionary` atd.       |
| `format`                    | Výchozí formát zpráv pro všechny slovníky v projektu.                                                                                                     | `'intlayer'` &#124; <br/> `'icu'` &#124; <br/> `'i18next'` &#124; <br/> `'vue-i18n'` &#124; <br/> `'po'`        | `'intlayer'` | `'icu'`                                                                                     | • `'intlayer'`: Nativní formát intlayer.<br/>• `'icu'`: Formát zpráv ICU.<br/>• `'i18next'`: Formát i18next.<br/>• `'vue-i18n'`: Formát Vue I18n.<br/>• `'po'`: Formát GNU Gettext PO.                                                                                                                                                                                                     |
| `priority`                  | Priorita slovníku. Vyšší hodnoty vítězí nad nižšími při řešení konfliktů mezi slovníky.                                                                   | `number`                                                                                                        | `undefined`  | `1`                                                                                         |                                                                                                                                                                                                                                                                                                                                                                                            |
| `title`                     | Pomáhá identifikovat slovník v editoru a CMS.                                                                                                             | `string`                                                                                                        | `undefined`  | `'User Profile'`                                                                            |                                                                                                                                                                                                                                                                                                                                                                                            |
| `tags`                      | Kategorizuje slovníky a poskytuje kontext nebo instrukce pro editor a AI.                                                                                 | `string[]`                                                                                                      | `undefined`  | `['user', 'profile']`                                                                       |                                                                                                                                                                                                                                                                                                                                                                                            |

**Příklad `fill`**:

```ts
dictionary: {
  fill: {
    en: "/locales/en/{{key}}.content.json",
    fr: ({ key }) => `/locales/fr/${key}.content.json`,
    es: false,
  },
};
```

### Konfigurace logování (Log)

Parametry pro přizpůsobení výstupu logování Intlayer.

| Pole     | Popis                             | Typ                                                            | Výchozí         | Příklad          | Poznámka                                                                                   |
| -------- | --------------------------------- | -------------------------------------------------------------- | --------------- | ---------------- | ------------------------------------------------------------------------------------------ |
| `mode`   | Udává režim logování.             | `'default'` &#124; <br/> `'verbose'` &#124; <br/> `'disabled'` | `'default'`     | `'verbose'`      | • `'verbose'`: loguje více informací pro ladění.<br/>• `'disabled'`: úplně vypne logování. |
| `prefix` | Prefix pro všechny zprávy v logu. | `string`                                                       | `'[intlayer] '` | `'[my prefix] '` |                                                                                            |

### Konfigurace AI (AI)

Nastavení ovládající AI funkce Intlayer, včetně poskytovatele, modelu a API klíče.

Tato konfigurace je volitelná, pokud jste registrováni v [Intlayer Studio](https://studio.intlayer.org/projects) s přístupovým klíčem. Intlayer bude automaticky spravovat nejefektivnější a nejúspornější řešení AI pro vaše potřeby. Použití výchozích možností zaručuje nejlepší dlouhodobou podporu, protože Intlayer se neustále aktualizuje pro použití nejaktuálnějších modelů.

Pokud dáváte přednost použití vlastního API klíče nebo konkrétního modelu, můžete definovat svou konfiguraci AI.
Tato konfigurace AI bude použita globálně ve vašem prostředí Intlayer. Příkazy CLI budou používat tato nastavení jako výchozí pro příkazy jako `fill`, stejně jako SDK, vizuální editor a CMS. Tyto výchozí hodnoty můžete přebít pro konkrétní případy užití přes parametry příkazů.

Intlayer podporuje několik AI poskytovatelů pro maximální flexibilitu. V současnosti jsou podporováni tito poskytovatelé:

- **OpenAI** (Výchozí)
- **Anthropic Claude**
- **Mistral AI**
- **DeepSeek**
- **Google Gemini**
- **Google AI Studio**
- **Google Vertex**
- **Meta Llama**
- **Ollama**
- **OpenRouter**
- **Alibaba Cloud**
- **Fireworks**
- **Hugging Face**
- **Groq**
- **Amazon Bedrock**
- **Together.ai**
- **LM Studio**

| Pole                 | Popis                                                                                                                        | Typ                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Výchozí     | Příklad                                                       | Poznámka                                                                                                                                                                              |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `provider`           | Poskytovatel použitý pro AI funkce Intlayer.                                                                                 | `'openai'` &#124; <br/> `'anthropic'` &#124; <br/> `'mistral'` &#124; <br/> `'deepseek'` &#124; <br/> `'gemini'` &#124; <br/> `'ollama'` &#124; <br/> `'openrouter'` &#124; <br/> `'alibaba'` &#124; <br/> `'fireworks'` &#124; <br/> `'groq'` &#124; <br/> `'huggingface'` &#124; <br/> `'bedrock'` &#124; <br/> `'googleaistudio'` &#124; <br/> `'googlevertex'` &#124; <br/> `'togetherai'` &#124; <br/> `'lmstudio'` &#124; <br/> `'moonshotai'` | `undefined` | `'anthropic'`                                                 | Různí poskytovatelé vyžadují různé API klíče a mají různé ceny.                                                                                                                       |
| `model`              | Model použitý pro AI funkce.                                                                                                 | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Žádný       | `'gpt-5.6-terra'`                                             | Konkrétní model závisí na poskytovateli.                                                                                                                                              |
| `temperature`        | Ovládá náhodnost odpovědí AI.                                                                                                | `number`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Žádný       | `0.1`                                                         | Vyšší teplota = kreativnější a méně předvídatelné.                                                                                                                                    |
| `apiKey`             | Váš API klíč pro zvoleného poskytovatele.                                                                                    | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Žádný       | `process.env.OPENAI_API_KEY`                                  | Musí být uchováváno v tajnosti; použijte proměnné prostředí.                                                                                                                          |
| `applicationContext` | Dodatečný kontext o vaší aplikaci, který pomůže AI generovat přesnější překlady (doména, cílová skupina, tón, terminologie). | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Žádný       | `'Můj vlastní kontext aplikace'`                              | Lze použít k přidání pravidel (např.: `"Neměli byste transformovat URL"`).                                                                                                            |
| `baseURL`            | Základní URL pro AI API.                                                                                                     | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Žádný       | `'https://api.openai.com/v1'` <br/> `'http://localhost:5000'` | Může ukazovat na lokální nebo vlastní endpoint AI API.                                                                                                                                |
| `dataSerialization`  | Formát serializace dat pro AI funkce.                                                                                        | `'json'` &#124; <br/> `'toon'`                                                                                                                                                                                                                                                                                                                                                                                                                       | `undefined` | `'toon'`                                                      | • `'json'`: výchozí, spolehlivé; spotřebovává více tokenů.<br/>• `'toon'`: méně tokenů, méně stabilní.<br/>• Další parametry se předávají modelu jako kontext (úsilí uvažování atd.). |

### Konfigurace sestavení (Build)

Parametry ovládající, jak Intlayer optimalizuje a kompiluje internacionalizaci vaší aplikace.

Volby sestavení se aplikují na pluginy `@intlayer/babel` a `@intlayer/swc`.

> Ve vývojovém režimu používá Intlayer statický import slovníků pro zjednodušení vývojového procesu.

> Během optimalizace Intlayer nahradí volání slovníků pro optimalizaci dělení kódu (chunking), aby výsledný balíček importoval pouze ty slovníky, které se skutečně používají.

| Pole                  | Popis                                                                                                                  | Typ                              | Výchozí                                                                                                                                                                           | Příklad                                                                       | Poznámka                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------- | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mode`                | Ovládá režim sestavení.                                                                                                | `'auto'` &#124; <br/> `'manual'` | `'auto'`                                                                                                                                                                          | `'manual'`                                                                    | • `'auto'`: sestavení se spustí automaticky během sestavení aplikace.<br/>• `'manual'`: provede se pouze při explicitním volání příkazu sestavení.<br/>• Lze použít k vypnutí sestavení slovníků (např. pro zamezení běhu v prostředích Node.js).                                                                                                                                                                                                                                                                           |
| `optimize`            | Ovládá, zda se má provádět optimalizace sestavení.                                                                     | `boolean`                        | `undefined`                                                                                                                                                                       | `process.env.NODE_ENV === 'production'`                                       | • Pokud není definováno, optimalizace se spustí při sestavení frameworku (Vite/Next.js).<br/>• `true` vynutí optimalizaci i v dev režimu.<br/>• `false` ji vypne.<br/>• Pokud je zapnuto, nahradí volání slovníků pro optimalizaci chunkingu.<br/>• Vyžaduje pluginy `@intlayer/babel` a `@intlayer/swc`.                                                                                                                                                                                                                   |
| `minify`              | Minifikujte slovníky pro snížení velikosti balíčku.                                                                    | `boolean`                        | `false`                                                                                                                                                                           |                                                                               | • Určuje, zda má být balíček minifikován.<br/>• Výchozí: `true` v produkci.<br/>• Tato volba bude ignorována, pokud je `optimize` zakázáno.<br/>• Tato volba bude ignorována, pokud je `editor.enabled` true.                                                                                                                                                                                                                                                                                                               |
| `purge`               | Odstraňte nepoužívané klíče ve slovnících.                                                                             | `boolean`                        | `false`                                                                                                                                                                           |                                                                               | • Určuje, zda má být balíček vyčištěn.<br/>• Výchozí: `true` v produkci.<br/>• Tato volba bude ignorována, pokud je `optimize` zakázáno.                                                                                                                                                                                                                                                                                                                                                                                    |
| `cache`               | Uchovává cache buildu na disku (`.intlayer/cache`) mezi spuštěními.                                                    | `boolean`                        | `true`                                                                                                                                                                            | `false`                                                                       |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `checkTypes`          | Udává, zda má sestavení kontrolovat typy TypeScript a logovat chyby.                                                   | `boolean`                        | `false`                                                                                                                                                                           |                                                                               | Může zpomalit proces sestavení.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `chunkGrouping`       | Určuje, zda se mají chunky slovníků podle jazyka seskupovat podle hranice dělení kódu, která je používá.               | `boolean`                        | `true`                                                                                                                                                                            |                                                                               | • Bez seskupení vyšle stránka složená z mnoha komponent jeden požadavek na každý slovník.<br/>• Slovníky dosažitelné z více hranic se přesunou do sdíleného chunku, takže žádná stránka nenese obsah jiné stránky.<br/>• Platí pouze pro slovníky používající `importMode: 'dynamic'`.<br/>• Platí pouze pro klientský build a jen při bundlování (ne ve vývojovém režimu).                                                                                                                                                 |
| `dictionariesPreload` | Určuje, zda se má slovník načítat společně s chunkem, který jej používá, místo stažení až po vykreslení daného chunku. | `boolean`                        | `true`                                                                                                                                                                            |                                                                               | • Vygenerovaný vstupní bod čeká na jazyk prohlížení na nejvyšší úrovni, takže líně načtená trasa není považována za načtenou, dokud není k dispozici její obsah.<br/>• Čtení se vykreslí synchronně místo pozastavení, takže navigace už neproblikne stavem načítání.<br/>• Čeká se pouze na vyhodnocený jazyk, stránka tedy stahuje jen jazyk, který zobrazuje.<br/>• Platí pouze pro slovníky používající `importMode: 'dynamic'` v klientském buildu.<br/>• Vyžaduje bundler s podporou top-level await (Vite, esbuild). |
| `traversePattern`     | Vzory definující, které soubory skenovat během optimalizace.                                                           | `string[]`                       | `['**/*.{tsx,ts,js,mjs,cjs,jsx,vue,svelte,svte}', '!**/node_modules/**', '!**/dist/**', '!**/.intlayer/**', '!**/*.config.*', '!**/*.test.*', '!**/*.spec.*', '!**/*.stories.*']` | `['src/**/*.{ts,tsx}', '../ui-library/**/*.{ts,tsx}', '!**/node_modules/**']` | • Omezte optimalizaci na relevantní soubory pro zvýšení výkonu sestavení.<br/>• Ignorovalo by se, kdyby byl `optimize` vypnutý.<br/>• Používá vzory glob.                                                                                                                                                                                                                                                                                                                                                                   |

### Systémová konfigurace (System)

Cesty, které Intlayer čte a zapisuje. Jsou interní a málokdy se mění. Chcete-li číst kód mimo projekt nebo vynechat složky, použijte pole `code` a `exclude` [pravidel obsahu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/content_rules.md).

| Pole                      | Popis                                                   | Typ                      | Výchozí                           | Příklad   | Poznámka                                                             |
| ------------------------- | ------------------------------------------------------- | ------------------------ | --------------------------------- | --------- | -------------------------------------------------------------------- |
| `dictionariesDir`         | Adresář pro zkompilované slovníky.                      | `string`                 | `'.intlayer/dictionary'`          |           |                                                                      |
| `moduleAugmentationDir`   | Adresář pro rozšíření modulů TypeScript.                | `string`                 | `'.intlayer/types'`               |           |                                                                      |
| `unmergedDictionariesDir` | Adresář pro uložení nesloučených slovníků.              | `string`                 | `'.intlayer/unmerged_dictionary'` |           |                                                                      |
| `typesDir`                | Adresář pro vygenerované typy.                          | `string`                 | `'.intlayer/types'`               |           |                                                                      |
| `mainDir`                 | Adresář hlavního souboru Intlayer.                      | `string`                 | `'.intlayer/main'`                |           |                                                                      |
| `configDir`               | Adresář zkompilovaných souborů konfigurace.             | `string`                 | `'.intlayer/config'`              |           |                                                                      |
| `cacheDir`                | Adresář souborů mezipaměti (cache).                     | `string`                 | `'.intlayer/cache'`               |           |                                                                      |
| `remoteDictionariesDir`   | Adresář, kam se ukládají slovníky načtené ze Studia.    | `string`                 | `'.intlayer/remote_dictionary'`   |           |                                                                      |
| `dynamicDictionariesDir`  | Adresář slovníků po locale pro `importMode: 'dynamic'`. | `string`                 | `'.intlayer/dynamic_dictionary'`  |           |                                                                      |
| `fetchDictionariesDir`    | Adresář slovníků pro `importMode: 'fetch'`.             | `string`                 | `'.intlayer/fetch_dictionary'`    |           |                                                                      |
| `tempDir`                 | Adresář dočasných souborů.                              | `string`                 | `'.intlayer/tmp'`                 |           |                                                                      |
| `flagsDir`                | Adresář aktuálních hodnot feature flagů (`flags.json`). | `string`                 | `'.intlayer/flag'`                |           | Zachovává se při čistém buildu: `flags.json` je upravitelný.         |
| `outputFormat`            | Formáty generovaných vstupních bodů slovníků.           | `('esm' &#124; 'cjs')[]` | `['esm', 'cjs']`                  | `['esm']` | Ponechte jen formát, který čte váš bundler, a zapíšete méně souborů. |

### Konfigurace kompilátoru (Compiler)

Nastavení ovládající kompilátor Intlayer, který extrahuje slovníky přímo z vašich komponent.

| Pole                    | Popis                                                                                                                                                                                                                                                                                                             | Typ                                                                                                             | Výchozí     | Příklad                                                                                                                                                  | Poznámka                                                                                                                                                                                                   |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`               | Udává, zda má být kompilátor povolen pro extrakci slovníků.                                                                                                                                                                                                                                                       | `boolean` &#124; <br/> `'build-only'`                                                                           | `false`     | `'build-only'`                                                                                                                                           | `'build-only'` přeskočí kompilátor při vývoji pro rychlejší sestavení; provede se pouze při příkazech sestavení.                                                                                           |
| `dictionaryKeyPrefix`   | Prefix pro extrahované klíče slovníků.                                                                                                                                                                                                                                                                            | `string`                                                                                                        | `''`        | `'my-prefix-'`                                                                                                                                           | Přidává se k vygenerovanému klíči (na základě názvu souboru) pro zamezení konfliktům.                                                                                                                      |
| `saveComponents`        | Zda mají být komponenty uloženy po jejich transformaci.                                                                                                                                                                                                                                                           | `boolean`                                                                                                       | `false`     |                                                                                                                                                          | • Pokud `true`, přepíše původní soubory jejich transformovanými verzemi.<br/>• Kompilátor lze po jednom spuštění odstranit.                                                                                |
| `output`                | Definuje cestu pro výstupní soubory. Nahrazuje `outputDir`. Podporuje proměnné šablony: `{{fileName}}`, <br/> `{{key}}`, <br/> `{{locale}}`, <br/> `{{extension}}`, <br/> `{{componentFileName}}`, <br/> `{{componentExtension}}`, <br/> `{{format}}`, <br/> `{{componentFormat}}`, <br/> `{{componentDirPath}}`. | `boolean` &#124; <br/> `FilePathPattern` &#124; <br/> `Partial<Record<Locale, boolean &#124; FilePathPattern>>` | `undefined` | `'./{{fileName}}{{extension}}'` <br/> `'/locales/{{locale}}/{{key}}.json'` <br/> `{ en: ({ key }) => './locales/en/${key}.json', fr: '...', es: false }` | • Cesty `./` se rozliší relativně k adresáři komponenty.<br/>• Cesty `/` relativně ke kořenu.<br/>• `{{locale}}` zahrnuje generování podle lokalit.<br/>• Podporuje objektovou notaci pro každou lokalitu. |
| `noMetadata`            | Pokud `true`, kompilátor vynechá metadata slovníku (klíč, obal obsahu) z výstupu.                                                                                                                                                                                                                                 | `boolean`                                                                                                       | `false`     | `false` → `{"key":"my-key","content":{"key":"value"}}` <br/> `true` → `{"key":"value"}`                                                                  | • Užitečné pro výstupy ve formátu i18next nebo ICU MessageFormat JSON.<br/>• Dobře funguje s pluginem `loadJSON`.                                                                                          |
| `extractAttributes`     | Atributy extrahované na každém elementu, navíc k `title`, `description`, `placeholder`, `alt`, `aria-label` a `label`.                                                                                                                                                                                            | `string[]`                                                                                                      | `undefined` | `['subtitle', 'tooltip']`                                                                                                                                | • Platí pro komponenty React, Vue a Svelte.                                                                                                                                                                |
| `extractComponentProps` | Extrahuje také textové props komponent připomínající běžný text (`<SettingsRow hint="Shown in the sidebar" />`).                                                                                                                                                                                                  | `boolean`                                                                                                       | `false`     | `true`                                                                                                                                                   | • Pouze u elementů začínajících velkým písmenem, pro hodnoty o dvou a více slovech.<br/>• Identifikátorové a stylové props se nikdy neextrahují: `className`, `variant`, `href`, `*Id`, `data-*`, `on*`…   |
| `cache`                 | Znovu použije extrakci komponenty, pokud se od posledního buildu nezměnil její zdrojový kód, konfigurace kompilátoru ani její deklarace obsahu.                                                                                                                                                                   | `boolean`                                                                                                       | `true`      | `false`                                                                                                                                                  | • Výsledky se ukládají do `.intlayer/cache/compiler`.<br/>• Úprava komponenty nebo jejího souboru s obsahem znovu extrahuje pouze tuto komponentu.                                                         |
| `dictionaryKeyPrefix`   | Prefix klíče slovníku                                                                                                                                                                                                                                                                                             | `string`                                                                                                        | `''`        |                                                                                                                                                          | Přidat volitelný prefix pro extrahované klíče slovníků                                                                                                                                                     |

### Vlastní schémata (Custom Schemas)

| Pole      | Popis                                                                                                                                                                     | Typ                         |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| `schemas` | Pojmenovaná Zod schémata. Připojte jedno ke slovníku jeho polem `schema`, aby se validoval obsah každé locale, nebo ho uveďte v `database.tables`, aby se stalo tabulkou. | `Record<string, ZodSchema>` |

Stejné schéma validuje slovníky a definuje pole tabulky Intlayer Database, takže obsah a záznamy sdílejí jeden zdroj pravdy. Viz [Validace slovníků pomocí schémat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dictionary/schema.md) a [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/cs/intlayer_database.md).

### Konfigurace databáze

`database` mění schémata na tabulky [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/cs/intlayer_database.md): vícejazyčné záznamy spravované ve Studiu, čtené a zapisované pomocí `@intlayer/db`. Každý klíč `database.tables` je název schématu ze `schemas`. Spusťte `npx intlayer config push`, abyste tabulky vytvořili nebo aktualizovali.

```ts
schemas: {
  product: z.object({ name: z.string(), price: z.number() }),
},
database: {
  tables: {
    product: { indexes: [["price"]], autoFill: true, publicRead: true },
  },
},
```

| Pole            | Popis                                                                                                 | Typ                                   | Výchozí             | Poznámka                                                                         |
| --------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------- | ------------------- | -------------------------------------------------------------------------------- |
| `tables`        | Tabulky k vytvoření, klíčované názvem jejich schématu ve `schemas`.                                   | `Record<string, DatabaseTableConfig>` | `undefined`         | Viz volby tabulky níže.                                                          |
| `auth`          | Vydavatel tokenů koncových uživatelů (`{ jwt: { jwksURL, issuer, audience } }`) pro pravidla `owner`. | `DatabaseAuthConfig`                  | `undefined`         | Více vydavatelů v poli během změny poskytovatele autentizace.                    |
| `migrationsDir` | Adresář migračních souborů, relativně ke kořeni projektu.                                             | `string`                              | `'./db/migrations'` |                                                                                  |
| `functions`     | Modul exportující funkce `query` a `mutation`, relativně ke kořeni projektu.                          | `string`                              | `undefined`         | Volají se přes `functions.<name>()` z `@intlayer/db`, na serveru i v prohlížeči. |

Volby tabulky (`database.tables.<name>`):

| Pole         | Popis                                                                                                     | Typ                                                            | Výchozí     |
| ------------ | --------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | ----------- |
| `indexes`    | Indexy tabulky.                                                                                           | `(string[] &#124; { fields: string[] })[]`                     | `undefined` |
| `autoFill`   | Po každém zápisu přeloží vícejazyčná pole pomocí AI.                                                      | `boolean` &#124; <br/> `{ locales?, mode?, overwriteManual? }` | `false`     |
| `publicRead` | Umožní prohlížeči číst tabulku s veřejným tokenem. Objektový tvar omezuje záznamy a pole.                 | `boolean` &#124; <br/> `{ where?, fields? }`                   | `false`     |
| `owner`      | Umožní koncovým uživatelům číst a zapisovat jejich vlastní záznamy (`{ field, allow, writableFields? }`). | `DatabaseOwnerConfig`                                          | `undefined` |
| `relations`  | Pojmenované relace, které může `include` načíst.                                                          | `Record<string, { table?, field }>`                            | `undefined` |
| `variants`   | Varianty záznamů (A/B testy, kampaně, přepisy pro jednotlivé tenanty).                                    | `boolean` &#124; <br/> `{ names?, objects? }`                  | `false`     |
| `tags`       | Tagy seskupující tabulku ve Studiu.                                                                       | `string[]`                                                     | `undefined` |

### Konfigurace feature flagů

`flags` deklaruje [feature flagy](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/feature_flags.md) projektu podle klíče. Čtěte je pomocí `useFlag` (`react-intlayer/flags`, …) nebo `getFlag` (`intlayer/flags`) a přepínejte je ze Studia bez rebuildu, když je zapnutý Live Content. Aktuální hodnoty jsou v `.intlayer/flag/flags.json`.

```ts
flags: {
  "new-checkout": { type: "boolean", default: false },
  "pricing-layout": { type: "string", values: ["grid", "list"] },
},
```

| Pole          | Popis                                                     | Typ                           | Výchozí                        |
| ------------- | --------------------------------------------------------- | ----------------------------- | ------------------------------ |
| `type`        | Typ hodnoty.                                              | `'boolean'` &#124; `'string'` |                                |
| `values`      | Povolené hodnoty flagu typu string.                       | `string[]`                    | Povinné pro `type: 'string'`   |
| `default`     | Hodnota, která se poskytne, když ji nic jiného nenastaví. | `boolean` &#124; `string`     | `false`, nebo první z `values` |
| `description` | Účel flagu, zobrazený ve Studiu.                          | `string`                      | `undefined`                    |

### Konfigurace experimentů

`experiments` rozhoduje pro každého návštěvníka, která hodnota flagu se poskytne a jaký obsah ji následuje: cílení, postupné rollouty a [A/B testy](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/ab_testing.md). Pravidla se zkoušejí popořadě; vyhraje první, které platí.

```ts
experiments: {
  "cta-copy": {
    flag: "cta-copy",
    dictionaries: ["cta"],
    rules: [
      { kind: "target", when: { countries: ["FR"] }, value: "urgent" },
      { kind: "experiment", arms: [{ value: "default" }, { value: "urgent" }] },
    ],
  },
},
```

| Pole           | Popis                                                                                                                                                                     | Typ        |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| `flag`         | Klíč flagu (`flags.<key>`), který experiment nastavuje.                                                                                                                   | `string`   |
| `dictionaries` | Slovníky, jejichž varianta sleduje flag. Flag typu string poskytne variantu pojmenovanou jako jeho hodnota, boolean flag variantu pojmenovanou jako flag, když je `true`. | `string[]` |
| `database`     | Databázové tabulky, jejichž varianta záznamu sleduje flag.                                                                                                                | `string[]` |
| `rules`        | Pravidla pro návštěvníka: `target` (publikum), `rollout` (stabilní podíl návštěvníků) nebo `experiment` (varianty porovnávané v analytice).                               | `Rule[]`   |
| `description`  | Účel experimentu.                                                                                                                                                         | `string`   |

Publikum (`when`) může odpovídat `locales`, `countries`, `urlPatterns` (`/blog/*`) a `devices`. Pravidlo `experiment` přijímá `arms` (`{ value, weight? }`, první je kontrolní) a `allocation` od 0 do 100.

### Pluginy (Plugins)

| Pole      | Popis                                                                                           | Typ                |
| --------- | ----------------------------------------------------------------------------------------------- | ------------------ |
| `plugins` | Pluginy, které přinášejí slovníky z jiného zdroje nebo je zapisují jinam kolem buildu Intlayer. | `IntlayerPlugin[]` |

Plugin propojuje Intlayer s externím systémem, například s překladatelskou platformou. Ke čtení nebo zápisu souborů zpráv knihovny (JSON, PO, katalogy Lingui…) použijte místo toho [pravidla obsahu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/content_rules.md): projektu stačí `content: { format: "next-intl" }`. Pluginy [`syncJSON`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/plugins/sync-json.md) a [`syncPO`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/plugins/sync-po.md) stále fungují a zachovávají chování z v9.
