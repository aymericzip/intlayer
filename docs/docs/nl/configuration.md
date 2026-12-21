---
createdAt: 2024-08-13
updatedAt: 2026-12-20
priority: 8
title: Configuratie (Configuration)
description: Leer hoe u Intlayer configureert voor uw applicatie. Begrijp de verschillende instellingen en opties die beschikbaar zijn om Intlayer aan uw behoeften aan te passen.
keywords:
  - Configuratie
  - Instellingen
  - Aanpassing
  - Intlayer
  - Opties
slugs:
  - doc
  - concept
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "`system.codeDir` en `system.excludedPath` vervangen door `code` en `exclude` van de contentregels"
  - version: 10.0.0
    date: 2026-12-20
    changes: "`codeDir`, `excludedPath` en `outputFormat` verplaatst naar `system`, `liveSync` hernoemd naar `liveContent`. `excludedPath` laat standaard `out` en de andere buildoutputs weg, leest namen zoals een `.gitignore` en geldt ook voor extractie. `flags`, `experiments` en `database` gedocumenteerd"
  - version: 10.0.0
    date: 2026-12-19
    changes: "`editor` is opgesplitst in `auth`, `editor`, `studio` en `liveContent`: de credentials en `applicationURL` gaan naar `auth`, `cmsURL` en `backendURL` naar `studio`, de `liveSync*`-velden naar `liveContent`, en `editorURL` wordt `editor.url`. Voer `npx intlayer config migrate` uit om een configuratiebestand bij te werken"
  - version: 9.11.0
    date: 2026-12-08
    changes: "Test- en spec-bestanden standaard uitsluiten in `excludedPath`"
  - version: 9.10.0
    date: 2026-12-04
    changes: "Veld `preset` toevoegen om configuratiebestanden over te erven"
  - version: 9.9.7
    date: 2026-12-02
    changes: "`description` standaard extraheren; opties `compiler.extractAttributes`, `compiler.extractComponentProps` en `compiler.cache` toegevoegd"
  - version: 9.3.3
    date: 2026-08-22
    changes: "Analytics standaard inschakelen wanneer `@intlayer/analytics` is geïnstalleerd"
  - version: 9.1.3
    date: 2026-08-06
    changes: "`routing.enableProxy` drieledig maken: niet ingesteld (auto), `true`, `false`"
  - version: 9.0.0
    date: 2026-07-11
    changes: "`analytics` configuratie toegevoegd"
  - version: 9.0.0
    date: 2026-06-24
    changes: "Add `enableProxy` option to the routing configuration"
  - version: 8.10.0
    date: 2026-06-17
    changes: "Optie `format` toegevoegd aan de woordenboekconfiguratie"
  - version: 8.9.4
    date: 2026-05-12
    changes: "Ondersteuning voor LM Studio-provider toegevoegd"
  - version: 8.7.0
    date: 2026-04-08
    changes: "Opties `prune` en `minify` toegevoegd aan de buildconfiguratie"
  - version: 8.7.0
    date: 2026-04-03
    changes: "`currentDomain` optie toegevoegd"
  - version: 8.4.0
    date: 2026-03-20
    changes: "Objectnotatie per locale toegevoegd voor 'compiler.output' en 'dictionary.fill'"
  - version: 8.3.0
    date: 2026-03-11
    changes: "'baseDir' verplaatst van 'content' configuratie naar 'system' configuratie"
  - version: 8.2.0
    date: 2026-03-09
    changes: "Compileropties bijgewerkt, ondersteuning voor 'output' en 'noMetadata' toegevoegd"
  - version: 8.1.7
    date: 2026-02-25
    changes: "Compileropties bijgewerkt"
  - version: 8.1.5
    date: 2026-02-23
    changes: "'build-only' compileroptie en dictionary prefix toegevoegd"
  - version: 8.0.6
    date: 2026-02-12
    changes: "Ondersteuning toegevoegd voor providers Open Router, Alibaba, Amazon, Google Vertex Bedrock, Fireworks, Groq, Hugging Face en Together.ai"
  - version: 8.0.5
    date: 2026-02-06
    changes: "`dataSerialization` toegevoegd aan AI-configuratie"
  - version: 8.0.0
    date: 2026-01-24
    changes: "De importmodus `live` is hernoemd naar `fetch` om het onderliggende mechanisme beter te beschrijven."
  - version: 8.0.0
    date: 2026-01-22
    changes: "De build-configuratie `importMode` is verplaatst naar de `dictionary` configuratie."
  - version: 8.0.0
    date: 2026-01-22
    changes: "De optie `rewrite` toegevoegd aan de routingconfiguratie"
  - version: 8.0.0
    date: 2026-01-18
    changes: "Systeemconfiguratie gescheiden van contentconfiguratie. Interne paden verplaatst naar de eigenschap `system`. `codeDir` toegevoegd om contentbestanden te scheiden van codetransformatie."
  - version: 8.0.0
    date: 2026-01-18
    changes: "Dictionary-opties `location` en `schema` toegevoegd"
  - version: 7.5.1
    date: 2026-01-10
    changes: "Ondersteuning voor JSON5- en JSONC-bestandsformaten toegevoegd"
  - version: 7.5.0
    date: 2025-12-17
    changes: "Optie `buildMode` toegevoegd"
  - version: 7.0.0
    date: 2025-10-25
    changes: "Configuratie `dictionary` toegevoegd"
  - version: 7.0.0
    date: 2025-10-21
    changes: "`middleware` vervangen door `routing` configuratie"
  - version: 7.0.0
    date: 2025-10-12
    changes: "Optie `formatCommand` toegevoegd"
  - version: 6.2.0
    date: 2025-10-12
    changes: "Optie `excludedPath` bijgewerkt"
  - version: 6.0.2
    date: 2025-09-23
    changes: "Optie `outputFormat` toegevoegd"
  - version: 6.0.0
    date: 2025-09-21
    changes: "Velden `dictionaryOutput` en `i18nextResourcesDir` verwijderd"
  - version: 6.0.0
    date: 2025-09-16
    changes: "Modus `live` import toegevoegd"
  - version: 6.0.0
    date: 2025-09-04
    changes: "Veld `hotReload` vervangen door `liveSync` en velden `liveSyncPort`, `liveSyncURL` toegevoegd"
  - version: 5.6.1
    date: 2025-07-25
    changes: "`activateDynamicImport` vervangen door de optie `importMode`"
  - version: 5.6.0
    date: 2025-07-13
    changes: "Standaard `contentDir` gewijzigd van `['src']` naar `['.']`"
  - version: 5.5.11
    date: 2025-06-29
    changes: "Opdrachten `docs` toegevoegd"
author: aymericzip
---

# Configuratie

## Overzicht

Intlayer-configuratiebestanden stellen u in staat om verschillende aspecten van de plugin aan te passen, zoals internationalisering, middleware en contentbeheer. Dit document geeft een gedetailleerde beschrijving van elke eigenschap in de configuratie.

## Inhoudsopgave

<TOC/>

## Ondersteuning voor configuratiebestanden

Intlayer accepteert JSON-, JS-, MJS- en TS-configuratiebestandsformaten:

- `intlayer.config.ts`
- `intlayer.config.js`
- `intlayer.config.json`
- `intlayer.config.json5`
- `intlayer.config.jsonc`
- `intlayer.config.cjs`
- `intlayer.config.mjs`
- `.intlayerrc`

## Voorbeeld van een configuratiebestand

````typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";
import { nextjsRewrite } from "intlayer/routing";
import { syncJSON } from "@intlayer/sync-json-plugin";
import { z } from "zod";

/**
 * Voorbeeld van een Intlayer-configuratiebestand met alle beschikbare opties.
 */
const config: IntlayerConfig = {
  /**
   * Baseert de configuratie op een ander Intlayer-configuratiebestand.
   * Paden worden opgelost vanaf het bestand dat ze declareert
   */
  preset: "../../packages/i18n/intlayer.config.ts",
  /**
   * Configuratie van instellingen voor internationalisering.
   */
  internationalization: {
    /**
     * Lijst van ondersteunde locales in de applicatie.
     * Standaard: [Locales.ENGLISH]
     */
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],

    /**
     * Lijst van vereiste locales die in elk woordenboek moeten worden gedefinieerd.
     * Indien leeg, zijn alle locales vereist in de `strict` modus.
     * Standaard: []
     */
    requiredLocales: [Locales.ENGLISH],

    /**
     * Het striktheidsniveau voor geinternationaliseerde content.
     * - "strict": Geeft een foutmelding als een gedeclareerde locale ontbreekt of niet gedeclareerd is.
     * - "inclusive": Geeft een waarschuwing als een gedeclareerde locale ontbreekt.
     * - "loose": Accepteert elke bestaande locale.
     * Standaard: "inclusive"
     */
    strictMode: "inclusive",

    /**
     * De standaard locale die wordt gebruikt als fallback als de gevraagde locale niet wordt gevonden.
     * Standaard: Locales.ENGLISH
     */
    defaultLocale: Locales.ENGLISH,
  },

  /**
   * Instellingen die operaties met woordenboeken en gedrag bij ontbrekende content regelen.
   */
  dictionary: {
    /**
     * Beheert de manier waarop woordenboeken worden geimporteerd.
     * - "static": Statische import tijdens de build.
     * - "dynamic": Dynamische import via Suspense.
     * - "fetch": Tijdens runtime opgehaald via Live Content.
     * Standaard: "static"
     */
    importMode: "static",

    /**
     * Standaard berichtformaat van de dictionaries.
     * - "intlayer": native Intlayer-formaat.
     * - "icu": ICU-berichtformaat (next-intl, react-intl…).
     * - "i18next": i18next-interpolatieformaat.
     * - "vue-i18n": vue-i18n-formaat.
     * - "po": GNU gettext-formaat.
     * Standaard: "intlayer"
     */
    format: "intlayer",

    /**
     * De strategie voor het automatisch invullen van ontbrekende vertalingen met AI.
     * Kan een boolean zijn of een pad-patroon om ingevulde content op te slaan.
     * Standaard: true
     */
    fill: true,

    /**
     * De fysieke locatie van de woordenboekbestanden.
     * - "local": Opgeslagen op het lokale bestandssysteem.
     * - "remote": Opgeslagen in de Intlayer Studio.
     * - "hybrid": Zowel lokaal als in de Intlayer Studio opgeslagen.
     * - "plugin" (of een aangepaste string): Geleverd door een plugin of aangepaste bron.
     * Standaard: "local"
     */
    location: "local",

    /**
     * Of content automatisch moet worden getransformeerd (bijv. Markdown naar HTML).
     * Standaard: false
     */
    contentAutoTransformation: false,
  },

  /**
   * Configuratie van routing en middleware.
   */
  routing: {
    /**
     * Strategie voor routing per locale.
     * - "prefix-no-default": Voorvoegsel voor alle locales behalve de standaard (bijv. /dashboard, /fr/dashboard).
     * - "prefix-all": Voorvoegsel voor alle locales (bijv. /en/dashboard, /fr/dashboard).
     * - "no-prefix": Geen locale in de URL.
     * - "search-params": Gebruik ?locale=...
     * Standaard: "prefix-no-default"
     */
    mode: "prefix-no-default",

    /**
     * Schakelt de Intlayer locale-routing proxy (middleware) in.
     * Verzorgt localedetectie, redirects en rewrites in dev, preview en SSR.
     * - niet ingesteld (auto): dev- en preview-servers houden de routing URL-gestuurd
     *   en negeren de locale die in cookies en headers is opgeslagen. Prefixen worden
     *   nog steeds opgelost, de locale wordt nog steeds bewaard en
     *   Accept-Language-detectie blijft gelden. In productie gedraagt het zich als `true`.
     * - true: volledig gedrag in elke omgeving.
     * - false: geen locale-routing.
     * Standaard: undefined (auto)
     */
    enableProxy: undefined,

    /**
     * Waar de door de gebruiker gekozen locale moet worden opgeslagen.
     * Opties: 'cookie', 'localStorage', 'sessionStorage', 'header' of een array hiervan.
     * Standaard: ['cookie', 'header']
     */
    storage: ["cookie", "header"],

    /**
     * Het basispad van de URL's van de applicatie.
     * Standaard: ""
     */
    basePath: "",

    /**
     * Aangepaste URL-herschrijfregels voor paden in specifieke locales.
     */
    rewrite: nextjsRewrite({
      "/[locale]/about": {
        en: "/[locale]/about",
        fr: "/[locale]/a-propos",
      },
    }),

    /**
     * Koppelt locales aan domeinhastnamen voor domeingebaseerde routing.
     * URL's voor deze locales zullen absoluut zijn (bijv. https://intlayer.cn/).
     * Het domein impliceert de locale, dus er wordt geen locale-voorvoegsel aan het pad toegevoegd.
     * Standaard: undefined
     */
    domains: {
      en: "intlayer.org",
      zh: "intlayer.cn",
    },
  },

  /**
   * Instellingen voor het zoeken en verwerken van contentbestanden.
   */
  content: {
    /**
     * Bestandsextensies voor het scannen van woordenboeken.
     * Standaard: ['.content.ts', '.content.js', '.content.json', enz.]
     */
    fileExtensions: [".content.ts", ".content.js", ".content.json"],

    /**
     * Mappen waar .content bestanden zich bevinden.
     * Standaard: ["."]
     */
    contentDir: ["src"],

    /**
     * Of wijzigingen moeten worden gevolgd en woordenboeken opnieuw moeten worden gegenereerd tijdens ontwikkeling.
     * Standaard: true in ontwikkelingsmodus
     */
    watch: true,

    /**
     * Opdracht voor het formatteren van nieuw aangemaakte / bijgewerkte .content bestanden.
     */
    formatCommand: 'npx prettier --write "{{file}}"',
  },

  /**
   * Credentials die het project verbinden met het Intlayer-platform.
   */
  auth: {
    /**
     * Toegangssleutel van het project, uit Intlayer Studio.
     */
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,

    /**
     * URL van uw applicatie voor origin-validatie.
     * Standaard: ""
     */
    applicationURL: "http://localhost:3000",
  },

  /**
   * Configuratie van de visuele editor.
   */
  editor: {
    /**
     * Of de visuele editor is ingeschakeld.
     * Standaard: false
     */
    enabled: true,

    /**
     * Poort voor de lokale editor server.
     * Standaard: 8000
     */
    port: 8000,

    /**
     * Publieke URL voor de editor.
     * Standaard: "http://localhost:8000"
     */
    url: "http://localhost:8000",
  },

  /**
   * Configuratie van het Intlayer Studio.
   */
  studio: {
    /**
     * Laadt de dictionaries van Intlayer Studio tijdens de build.
     * Standaard: true
     */
    enabled: true,

    /**
     * URL van de Intlayer Studio.
     * Standaard: "https://studio.intlayer.org"
     */
    url: "https://studio.intlayer.org",

    /**
     * URL van de backend API server.
     * Standaard: "https://back.intlayer.org"
     */
    backendURL: "https://back.intlayer.org",

    /**
     * Welke kant wint als een dictionary lokaal en in Studio bestaat.
     * Standaard: "local_first"
     */
    dictionaryPriorityStrategy: "local_first",
  },

  /**
   * Live Content-configuratie.
   *
   * Werk de content van je applicatie in productie bij
   * zonder opnieuw te bouwen of te deployen.
   */
  liveContent: {
    /**
     * Of contentupdates tijdens runtime zijn ingeschakeld.
     * Standaard: false
     */
    enabled: true,
  },

  /**
   * Analytics-configuratie.
   */
  analytics: {
    /**
     * Of het verzamelen van analytics is ingeschakeld (paginaweergaven, content-exposities, A/B-events).
     * Vereist dat `@intlayer/analytics` is geïnstalleerd en dat `auth.clientId` is ingesteld voor attributie.
     * Standaard: true
     */
    enabled: true,

    /**
     * Milliseconden tussen automatische gebundelde verzendingen naar de backend.
     * Standaard: 20000
     */
    flushInterval: 20000,

    /**
     * Fractie van sessies om te registreren, van 0 (geen) tot 1 (alle).
     * Standaard: 1
     */
    sampleRate: 1,
  },

  /**
   * Instellingen voor vertalingen en genereren met behulp van AI.
   */
  ai: {
    /**
     * Gebruikte AI-provider.
     * Opties: 'openai', 'anthropic', 'mistral', 'deepseek', 'gemini', 'ollama', 'openrouter', 'alibaba', 'fireworks', 'groq', 'huggingface', 'bedrock', 'googlevertex', 'togetherai', 'lmstudio', 'moonshotai'
     * Standaard: 'openai'
     */
    provider: "openai",

    /**
     * Gebruikte model van de gekozen provider.
     */
    model: "gpt-5.6-terra",

    /**
     * API sleutel van de provider.
     */
    apiKey: process.env.OPENAI_API_KEY,

    /**
     * Globale context voor het begeleiden van de AI bij het genereren van vertalingen.
     */
    applicationContext: "Dit is een applicatie voor het boeken van reizen.",

    /**
     * Basis URL voor de AI API.
     */
    baseURL: "http://localhost:3000",

    /**
     * Dataserialisatie
     *
     * Opties:
     * - "json": Standaard, betrouwbaar; verbruikt meer tokens.
     * - "toon": Minder tokens, minder stabiel dan JSON.
     *
     * Standaard: "json"
     */
    dataSerialization: "json",
  },

  /**
   * Instellingen voor build en optimalisatie.
   */
  build: {
    /**
     * Modus van uitvoering van de build.
     * - "auto": Automatische build tijdens build van de applicatie.
     * - "manual": Vereist een expliciete build-opdracht.
     * Standaard: "auto"
     */
    mode: "auto",

    /**
     * Of de resulterende bundel moet worden geoptimaliseerd door ongebruikte woordenboeken te verwijderen.
     * Standaard: true in productie
     */
    optimize: true,

    /**
     * Minimaliseer de woordenboeken om de bundelgrootte te verkleinen.
     * Standaard: false
     *
     * Opmerking:
     * - Deze optie wordt genegeerd als `optimize` is uitgeschakeld.
     * - Deze optie wordt genegeerd als `editor.enabled` op true staat.
     */
    minify: true,

    /**
     * Verwijder ongebruikte sleutels in woordenboeken.
     * Standaard: false
     *
     * Opmerking:
     * - Deze optie wordt genegeerd als `optimize` is uitgeschakeld.
     */
    purge: true,

    /**
     * Groepeer de dictionary-chunks per taal op de code-splitting-grens die ze
     * gebruikt, zodat een lazy geladen pagina haar inhoud in één verzoek ophaalt.
     * Standaard: true
     *
     * Opmerking:
     * - Geldt alleen voor dictionaries die `importMode: 'dynamic'` gebruiken.
     */
    chunkGrouping: true,

    /**
     * Laad een dictionary samen met de chunk die hem gebruikt, in plaats van hem
     * op te halen zodra die chunk rendert. Lezers renderen synchroon in plaats van
     * te suspenden, zodat navigeren geen laadstatus meer laat flitsen.
     * Standaard: true
     *
     * Opmerking:
     * - Alleen de opgeloste taal wordt afgewacht, dus de pagina downloadt alleen
     *   de taal die ze toont.
     */
    dictionariesPreload: true,

    /**
     * Of de build TypeScript types moet controleren.
     * Standaard: false
     */
    checkTypes: false,
  },

  /**
   * Configuratie van de logger.
   */
  log: {
    /**
     * Log-niveau.
     * - "default": Standaard logging.
     * - "verbose": Gedetailleerde debug-logging.
     * - "disabled": Geen logging.
     * Standaard: "default"
     */
    mode: "default",

    /**
     * Voorvoegsel voor alle berichten in het log.
     * Standaard: "[intlayer]"
     */
    prefix: "[intlayer]",
  },

  /**
   * Systeemconfiguratie (geavanceerde use cases)
   */
  system: {
    /**
     * Formaten van de gegenereerde entrypoints van de dictionaries.
     * Standaard: ["esm", "cjs"]
     */
    outputFormat: ["esm", "cjs"],

    /**
     * Map voor het opslaan van gelocaliseerde woordenboeken.
     */
    dictionariesDir: ".intlayer/dictionary",

    /**
     * Map voor module uitbreiding (module augmentation).
     */
    moduleAugmentationDir: ".intlayer/types",

    /**
     * Map voor het opslaan van ongevouwen (unmerged) woordenboeken.
     */
    unmergedDictionariesDir: ".intlayer/unmerged_dictionary",

    /**
     * Map voor het opslaan van types van woordenboeken.
     */
    typesDir: ".intlayer/types",

    /**
     * Map waar de hoofdbestanden van de applicatie worden bewaard.
     */
    mainDir: ".intlayer/main",

    /**
     * Map waar de gecompileerde configuratiebestanden worden bewaard.
     */
    configDir: ".intlayer/config",

    /**
     * Map voor cachebestanden.
     */
    cacheDir: ".intlayer/cache",
  },

  /**
   * Compilerconfiguratie (geavanceerde use cases)
   */
  compiler: {
    /**
     * Of de compiler moet worden ingeschakeld.
     *
     * - false: Compiler uitschakelen.
     * - true: Compiler inschakelen.
     * - "build-only": Sla de compiler over tijdens ontwikkeling voor een snellere start.
     *
     * Standaard: false
     */
    enabled: true,

    /**
     * Definieert het pad voor de uitvoerbestanden. Vervangt `outputDir`.
     *
     * - Paden `./` worden relatief aan de map van de component opgelost.
     * - Paden `/` worden relatief aan de hoofdmap van het project (`baseDir`) opgelost.
     *
     * - De aanwezigheid van de variabele `{{locale}}` in het pad activeert het genereren van afzonderlijke woordenboeken voor elke locale.
     *
     * Voorbeeld:
     * ```ts
     * {
     *   // Meertalige .content.ts bestanden aanmaken naast de component
     *   output: ({ fileName, extension }) => `./${fileName}${extension}`,
     *
     *   // output: './{{fileName}}{{extension}}', // Equivalent via een template string
     * }
     * ```
     *
     * ```ts
     * {
     *   // Gecentraliseerde JSON's aanmaken per locale in de hoofdmap van het project
     *   output: ({ key, locale }) => `/locales/${locale}/${key}.content.json`,
     *
     *   // output: '/locales/{{locale}}/{{key}}.content.json', // Equivalent via een template string
     * }
     * ```
     *
     * Lijst met variabelen:
     *   - `fileName`: Bestandsnaam.
     *   - `key`: Content-sleutel.
     *   - `locale`: Content-locale.
     *   - `extension`: Bestandsextensie.
     *   - `componentFileName`: Bestandsnaam van de component.
     *   - `componentExtension`: Bestandsextensie van de component.
     *   - `format`: Woordenboekformaat.
     *   - `componentFormat`: Woordenboekformaat van de component.
     *   - `componentDirPath`: Pad naar de map van de component.
     */
    output: ({ locale, key }) => `compiler/${locale}/${key}.json`,

    /**
     * Of componenten moeten worden bewaard na hun transformatie.
     * Op deze manier kan de compiler eenmalig worden uitgevoerd voor de transformatie van de applicatie en daarna worden verwijderd.
     */
    saveComponents: false,

    /**
     * Alleen de content in het gegenereerde bestand plaatsen. Handig voor uitvoer in i18next-formaat of ICU MessageFormat JSON per locale.
     */
    noMetadata: false,

    /**
     * Prefix voor woordenboeksleutel
     */
    dictionaryKeyPrefix: "", // Optionele prefix toevoegen voor geextraheerde woordenboeksleutels
  },

  /**
   * Zod-schema's, op naam.
   * - Valideren de content van een dictionary (het veld `schema`).
   * - Definiëren de tabellen van Intlayer Database (zie `database`).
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
   * Intlayer Database: de schema's die tabellen worden, en hun opties.
   */
  database: {
    tables: {
      product: { indexes: [["price"]], autoFill: true, publicRead: true },
    },
  },

  /**
   * Feature flags, op sleutel. Lees ze met `useFlag` of `getFlag`.
   */
  flags: {
    "new-checkout": { type: "boolean", default: false },
    "cta-copy": { type: "string", values: ["default", "urgent"] },
  },

  /**
   * Experimenten op de flags: wie welke waarde krijgt,
   * en de dictionaries en tabellen die de flag volgen.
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
   * Plugin-configuratie.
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

## Configuratiegids

Hieronder worden de verschillende configuratieparameters beschreven die beschikbaar zijn in Intlayer.

### Internationaliseringsconfiguratie (Internationalization)

Definieert instellingen met betrekking tot internationalisering, waaronder beschikbare locales en de standaard locale.

| Veld              | Beschrijving                                                                                        | Type       | Standaard           | Voorbeeld            | Opmerking                                                                                                                                                                                                                                                                                                                                         |
| ----------------- | --------------------------------------------------------------------------------------------------- | ---------- | ------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `locales`         | Lijst van ondersteunde locales in de applicatie.                                                    | `string[]` | `[Locales.ENGLISH]` | `['en', 'fr', 'es']` |                                                                                                                                                                                                                                                                                                                                                   |
| `requiredLocales` | Lijst van vereiste locales in de applicatie.                                                        | `string[]` | `[]`                | `[]`                 | • Indien leeg, zijn alle locales vereist in de `strict` modus.<br/>• Zorg ervoor dat vereiste locales ook zijn gedefinieerd in het veld `locales`.                                                                                                                                                                                                |
| `strictMode`      | Zorgt voor een robuuste implementatie van geinternationaliseerde content met behulp van TypeScript. | `string`   | `'inclusive'`       |                      | • Indien `"strict"`: de functie `t` vereist definitie van elke gedeclareerde locale - geeft een foutmelding als er een ontbreekt of niet gedeclareerd is.<br/>• Indien `"inclusive"`: waarschuwt voor ontbrekende locales, maar staat het gebruik van bestaande niet-gedeclareerde toe.<br/>• Indien `"loose"`: accepteert elke bestaande locale. |
| `defaultLocale`   | De standaard locale die wordt gebruikt als fallback als de gevraagde locale niet wordt gevonden.    | `string`   | `Locales.ENGLISH`   | `'en'`               | Wordt gebruikt om de locale te bepalen wanneer deze niet is opgegeven in de URL, cookie of header.                                                                                                                                                                                                                                                |

### Authenticatieconfiguratie (Auth)

Definieert de credentials die het project verbinden met het Intlayer-platform (Studio, Live Content, Intlayer Database, feature flags, analytics) en de URL van de applicatie.

| Veld             | Beschrijving                                                                                                                                                           | Type                              | Standaard   | Voorbeeld                                                                                       | Opmerking                                                                                                                                                    |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ----------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `clientId`       | Stelt intlayer-pakketten in staat om te authentiseren op de backend via oAuth2. Ga naar [Intlayer Studio](https://studio.intlayer.org/projects) voor uw toegangstoken. | `string` &#124; <br/> `undefined` | `undefined` |                                                                                                 | Moet geheim worden gehouden; gebruik omgevingsvariabelen.                                                                                                    |
| `clientSecret`   | Stelt intlayer-pakketten in staat om te authentiseren op de backend via oAuth2. Ga naar [Intlayer Studio](https://studio.intlayer.org/projects) voor uw toegangstoken. | `string` &#124; <br/> `undefined` | `undefined` |                                                                                                 | Moet geheim worden gehouden; gebruik omgevingsvariabelen.                                                                                                    |
| `applicationURL` | URL van de applicatie.                                                                                                                                                 | `string`                          | `undefined` | `'http://localhost:3000'` <br/> `'https://example.com'` <br/> `process.env.INTLAYER_EDITOR_URL` | • Wordt gebruikt om de origin van de editor te beperken om veiligheidsredenen.<br/>• Indien ingesteld op `'*'`, is de editor toegankelijk vanaf elke origin. |

### Editorconfiguratie (Editor)

Definieert de instellingen voor de ingebouwde visuele editor, inclusief de serverpoort en inschakelingsstatus.

| Veld      | Beschrijving                                                   | Type      | Standaard                 | Voorbeeld                                                                                       | Opmerking                                                                                                                                                                                                                                                       |
| --------- | -------------------------------------------------------------- | --------- | ------------------------- | ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled` | Of de applicatie moet communiceren met de visuele editor.      | `boolean` | `false`                   | `process.env.NODE_ENV !== 'production'`                                                         | • Indien `false`, kan de editor niet communiceren met de applicatie.<br/>• Uitschakelen voor bepaalde omgevingen verhoogt de veiligheid.                                                                                                                        |
| `port`    | Poort die wordt gebruikt door de server van de visuele editor. | `number`  | `8000`                    |                                                                                                 |                                                                                                                                                                                                                                                                 |
| `url`     | URL van de editorserver.                                       | `string`  | `'http://localhost:8000'` | `'http://localhost:3000'` <br/> `'https://example.com'` <br/> `process.env.INTLAYER_EDITOR_URL` | • Wordt gebruikt om origins te beperken die kunnen communiceren met de applicatie.<br/>• Indien ingesteld op `'*'`, is het toegankelijk vanaf elke origin.<br/>• Moet worden ingesteld als de poort is gewijzigd of de editor op een ander domein wordt gehost. |

### Studio-configuratie (Studio)

Definieert waar het Intlayer Studio draait en hoe de woordenboeken ervan worden samengevoegd met de lokale.

| Veld                         | Beschrijving                                                                                           | Type      | Standaard                       | Voorbeeld                       | Opmerking                                                                                                                                                     |
| ---------------------------- | ------------------------------------------------------------------------------------------------------ | --------- | ------------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`                    | Laadt de woordenboeken van het Studio tijdens de build.                                                | `boolean` | `true`                          | `false`                         | Vereist `auth.clientId` en `auth.clientSecret`.                                                                                                               |
| `url`                        | URL van de Intlayer Studio.                                                                            | `string`  | `'https://studio.intlayer.org'` | `'https://studio.intlayer.org'` |                                                                                                                                                               |
| `backendURL`                 | URL van de backendserver.                                                                              | `string`  | `https://back.intlayer.org`     | `http://localhost:4000`         |                                                                                                                                                               |
| `dictionaryPriorityStrategy` | Strategie voor prioriteit van woordenboeken wanneer er zowel lokale als externe woordenboeken bestaan. | `string`  | `'local_first'`                 | `'distant_first'`               | • `'distant_first'`: geeft prioriteit aan externe woordenboeken boven lokale.<br/>• `'local_first'`: geeft prioriteit aan lokale woordenboeken boven externe. |

### Live Content-configuratie (Live Content)

Live Content werkt de content van een draaiende applicatie bij, ook in productie, zonder opnieuw te bouwen of te deployen. Wijzigingen in Intlayer Studio of de visuele editor bereiken geopende pagina's. Zie [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/live-sync.md).

| Veld      | Beschrijving                                                                                         | Type      | Standaard                          | Voorbeeld                 | Opmerking                                                                                                                                                |
| --------- | ---------------------------------------------------------------------------------------------------- | --------- | ---------------------------------- | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled` | Werkt geopende pagina's bij wanneer de content verandert in Studio, de visuele editor of de backend. | `boolean` | `false`                            | `true`                    | • Een build zonder Live Content laat de code ervan uit de bundle.<br/>• Pagina's lezen de content van `intlayer live`: host het dicht bij de applicatie. |
| `port`    | De poort waarop `intlayer live` luistert wanneer het zonder poorten wordt gestart (geen proxy).      | `number`  | poort van `url`, anders `4000`     | `4000`                    |                                                                                                                                                          |
| `url`     | Origin van `intlayer live`, zonder pad. De live-routes staan altijd onder `/_intlayer`.              | `string`  | `undefined` (origin van de pagina) | `'http://localhost:4000'` | • Laat het leeg in de proxymodus (`intlayer live 3000:4143`).<br/>• Stel het in wanneer `intlayer live` op een eigen poort draait, en voor React Native. |

### Analytics-configuratie (Analytics)

Definieert instellingen voor Intlayer analytics: het verzamelen van welke content daadwerkelijk aan gebruikers wordt getoond (paginaweergaven, content-exposities) en het mogelijk maken van A/B-testen op content.

Analytics is opt-out: het staat standaard aan en begint met verzamelen zodra het pakket `@intlayer/analytics` is geïnstalleerd **en** een projectsleutel (`auth.clientId`) is geconfigureerd voor attributie. Zet `analytics.enabled` op `false`, of installeer het pakket niet, en de volledige analytics-integratie wordt uit uw applicatiebundel verwijderd (dead-code elimination).

| Veld            | Beschrijving                                                                                | Type      | Standaard | Voorbeeld | Opmerking                                                                                                                                                                           |
| --------------- | ------------------------------------------------------------------------------------------- | --------- | --------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`       | Schakelt het verzamelen van analytics in (paginaweergaven, content-exposities, A/B-events). | `boolean` | `true`    | `false`   | Vereist dat `@intlayer/analytics` is geïnstalleerd en dat `auth.clientId` is ingesteld voor attributie; anders blijft analytics uitgeschakeld, zelfs als `enabled` op `true` staat. |
| `flushInterval` | Milliseconden tussen automatische gebundelde verzendingen naar de backend.                  | `number`  | `20000`   | `10000`   |                                                                                                                                                                                     |
| `sampleRate`    | Fractie van sessies om te registreren, van `0` (geen) tot `1` (alle).                       | `number`  | `1`       | `0.5`     | Sampling is deterministisch per sessie, zodat een geregistreerde sessie al zijn events rapporteert (geen gedeeltelijke funnels).                                                    |

### Routingconfiguratie (Routing)

Instellingen die het gedrag van routing regelen, inclusief URL-structuur, opslag van locales en beheer van middleware.

| Veld          | Beschrijving                                                                                                                                                                                                          | Type                                                                                                                                                                                                         | Standaard              | Voorbeeld                                                                                                                                                                                            | Opmerking                                                                                                                                                                                                                                                                                                                                                                      |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `mode`        | URL routingmodus voor het beheer van locales.                                                                                                                                                                         | `'prefix-no-default'` &#124; <br/> `'prefix-all'` &#124; <br/> `'no-prefix'` &#124; <br/> `'search-params'`                                                                                                  | `'prefix-no-default'`  | `'prefix-no-default'`: `/dashboard` (en) of `/fr/dashboard` (fr). `'prefix-all'`: `/en/dashboard`. `'no-prefix'`: locale wordt op andere manieren beheerd. `'search-params'`: `/dashboard?locale=fr` | Heeft geen invloed op het beheer van cookies of opslag van locales.                                                                                                                                                                                                                                                                                                            |
| `enableProxy` | Schakelt de Intlayer locale-routing proxy (middleware) in.                                                                                                                                                            | `boolean` &#124; <br/> `undefined`                                                                                                                                                                           | `undefined` (auto)     | `true`                                                                                                                                                                                               | • Niet ingesteld (auto): dev- en preview-servers negeren de in cookies/headers opgeslagen locale als redirectbron; prefixen, persistentie en `Accept-Language`-detectie blijven gelden. In productie gedraagt het zich als `true`.<br/>• `true`: volledig gedrag overal.<br/>• `false`: geen locale-routing. Bij Next.js wordt de `intlayerProxy`-middleware een doorgeefluik. |
| `storage`     | Configuratie van de opslag van de locale op de client.                                                                                                                                                                | `false` &#124; <br/> `'cookie'` &#124; <br/> `'localStorage'` &#124; <br/> `'sessionStorage'` &#124; <br/> `'header'` &#124; <br/> `CookiesAttributes` &#124; <br/> `StorageAttributes` &#124; <br/> `Array` | `['cookie', 'header']` | `'localStorage'` <br/> `[{ type: 'cookie', name: 'custom-locale', secure: true }]`                                                                                                                   | Zie de tabel met opslagparameters hieronder.                                                                                                                                                                                                                                                                                                                                   |
| `basePath`    | Basispad voor de URL's van de applicatie.                                                                                                                                                                             | `string`                                                                                                                                                                                                     | `''`                   | `'/my-app'`                                                                                                                                                                                          | Als de applicatie op het adres `https://example.com/my-app` werkt, is basePath `'/my-app'` en worden URL's `https://example.com/my-app/en`.                                                                                                                                                                                                                                    |
| `rewrite`     | Aangepaste URL-herschrijfregels die de standaard routingmodus overschrijven voor specifieke paden. Ondersteunt dynamische parameters `[param]`.                                                                       | `Record<string, StrictModeLocaleMap<string>>`                                                                                                                                                                | `undefined`            | Zie voorbeeld hieronder                                                                                                                                                                              | • Herschrijfregels hebben voorrang op `mode`.<br/>• Werkt met Next.js en Vite.<br/>• `getLocalizedUrl()` past automatisch de juiste regels toe.<br/>• Zie [Aangepaste URL-herschrijvingen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/nl/custom_url_rewrites.md).                                                                                              |
| `domains`     | Koppelt locales aan domeinhastnamen voor domeingebaseerde routing. Wanneer ingesteld, gebruiken URL's voor die locale dat domein als basis (absolute URL) en wordt er geen locale-voorvoegsel aan het pad toegevoegd. | `Partial<Record<Locale, string>>`                                                                                                                                                                            | `undefined`            | `{ zh: 'intlayer.zh', fr: 'intlayer.org' }`                                                                                                                                                          | • Het standaardprotocol is `https://` wanneer dit niet in de hostnaam is opgenomen.<br/>• Het domein zelf identificeert de locale, dus er wordt geen `/zh/` voorvoegsel toegevoegd.<br/>• `getLocalizedUrl('/', 'zh')` retourneert `https://intlayer.zh/`.                                                                                                                     |

**Voorbeeld `rewrite`**:

```typescript
routing: {
  mode: "prefix-no-default", // Fallback-strategie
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

#### Opslagparameters (Storage)

| Waarde             | Opmerking                                                                                                                                                                                                      | Beschrijving                                                                        |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `'cookie'`         | • Zorg voor de juiste toestemming van de gebruiker voor naleving van de AVG.<br/>• Configureerbaar via `CookiesAttributes` (`{ type: 'cookie', name: 'custom-locale', secure: true, httpOnly: false }`).       | Slaat de locale op in cookies - toegankelijk op zowel de client als de server.      |
| `'localStorage'`   | • Verloopt niet tenzij expliciet gewist.<br/>• Intlayer Proxy heeft hier geen toegang toe.<br/>• Configureerbaar via `StorageAttributes` (`{ type: 'localStorage', name: 'custom-locale' }`).                  | Slaat de locale op in de browser zonder tijdslimiet - alleen aan de clientzijde.    |
| `'sessionStorage'` | • Wordt gewist bij het sluiten van het tabblad/venster.<br/>• Intlayer Proxy heeft hier geen toegang toe.<br/>• Configureerbaar via `StorageAttributes` (`{ type: 'sessionStorage', name: 'custom-locale' }`). | Slaat de locale op voor de duur van de paginasessie - alleen aan de clientzijde.    |
| `'header'`         | • Handig voor API-aanroepen.<br/>• De clientzijde heeft hier geen toegang toe.<br/>• Configureerbaar via `StorageAttributes` (`{ type: 'header', name: 'custom-locale' }`).                                    | Slaat de locale op of geeft deze door via HTTP-headers - alleen aan de serverzijde. |

#### Cookie-attributen (Cookies Attributes)

Bij gebruik van opslag in cookies kunnen extra attributen worden ingesteld:

| Veld       | Beschrijving                                                                                                              | Type                                                  |
| ---------- | ------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| `name`     | Naam van de cookie. Standaard: `'INTLAYER_LOCALE'`                                                                        | `string`                                              |
| `domain`   | Domein van de cookie. Standaard: `undefined`                                                                              | `string`                                              |
| `path`     | Pad van de cookie. Standaard: `undefined`                                                                                 | `string`                                              |
| `secure`   | HTTPS vereisen. Standaard: `undefined`                                                                                    | `boolean`                                             |
| `httpOnly` | Vlag HTTP-only. Standaard: `undefined`                                                                                    | `boolean`                                             |
| `sameSite` | Beleid voor SameSite.                                                                                                     | `'strict'` &#124; <br/> `'lax'` &#124; <br/> `'none'` |
| `expires`  | Een getal staat voor dagen na aanmaak; een datum (of ISO-datumstring) is een absolute vervaldatum. Standaard: `undefined` | `Date` &#124; <br/> `number` &#124; <br/> `string`    |
| `maxAge`   | Levensduur in seconden vanaf aanmaak. Heeft voorrang op `expires`. Standaard: `undefined`                                 | `number`                                              |

#### Opslagattributen (Storage Attributes)

Bij gebruik van localStorage of sessionStorage:

| Veld   | Beschrijving                                                     | Type                                             |
| ------ | ---------------------------------------------------------------- | ------------------------------------------------ |
| `type` | Type opslag.                                                     | `'localStorage'` &#124; <br/> `'sessionStorage'` |
| `name` | Naam van de sleutel in de opslag. Standaard: `'INTLAYER_LOCALE'` | `string`                                         |

#### Configuratievoorbeelden

Hier zijn enkele veelvoorkomende configuratievoorbeelden voor de nieuwe v7-routingstructuur:

**Basisconfiguratie (standaard)**:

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

**Configuratie met naleving van de AVG**:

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

**Modus zoekparameters (Search Params)**:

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

**Modus zonder voorvoegsel met aangepaste opslag**:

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

**Aangepaste URL-herschrijving met dynamische paden**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { nextjsRewrite } from "intlayer/routing";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default", // Fallback voor niet-herschreven paden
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

### Contentconfiguratie (Content)

Instellingen met betrekking tot hoe content in de applicatie wordt beheerd, inclusief mapnamen, bestandsextensies en afgeleide configuraties.

| Veld             | Beschrijving                                                                                                       | Type       | Standaard                                                                                                                                             | Voorbeeld                                                                                                                                                                                                                                              | Opmerking                                                                                                                                                        |
| ---------------- | ------------------------------------------------------------------------------------------------------------------ | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `watch`          | Geeft aan of Intlayer wijzigingen in contentdeclaratiebestanden moet volgen voor regeneratie van de woordenboeken. | `boolean`  | `true`                                                                                                                                                |                                                                                                                                                                                                                                                        |                                                                                                                                                                  |
| `fileExtensions` | Bestandsextensies voor het scannen tijdens de compilatie van woordenboeken.                                        | `string[]` | `['.content.ts', '.content.js', '.content.cjs', '.content.mjs', '.content.json', '.content.json5', '.content.jsonc', '.content.tsx', '.content.jsx']` | `['.data.ts', '.data.js', '.data.json']`                                                                                                                                                                                                               | Aanpassing kan helpen conflicten te vermijden.                                                                                                                   |
| `contentDir`     | Pad naar de map waar contentdefinitiebestanden (`.content.*`) worden bewaard.                                      | `string[]` | `['.']`                                                                                                                                               | `['src', '../../ui-library', require.resolve("@my-package/content"), '@my-package/content']`                                                                                                                                                           | Wordt gebruikt voor het volgen van contentbestanden en regeneratie van woordenboeken.                                                                            |
| `formatCommand`  | Opdracht voor het formatteren van contentbestanden bij hun lokale schrijven door Intlayer.                         | `string`   | `undefined`                                                                                                                                           | `'npx oxfmt "{{file}}"'` (oxfmt), `'vp fmt "{{file}}"'` (Vite+), `'npx prettier --write "{{file}}" --log-level silent'` (Prettier), `'npx biome format "{{file}}" --write --log-level none'` (Biome), `'npx eslint --fix "{{file}}" --quiet'` (ESLint) | • `{{file}}` wordt vervangen door het pad naar het bestand.<br/>• Als het niet gedefinieerd is, bepaalt Intlayer dit automatisch (test prettier, biome, eslint). |

### Woordenboekconfiguratie (Dictionary)

Parameters die operaties met woordenboeken regelen, inclusief het gedrag bij automatisch invullen en het genereren van content.

| Veld                        | Beschrijving                                                                                                                                                                           | Type                                                                                                            | Standaard    | Voorbeeld                                                                                   | Opmerking                                                                                                                                                                                                                                                                                                                                                                                                                       |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------ | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `fill`                      | Beheert hoe de uitvoerbestanden van automatisch invullen (AI-vertaling) worden gegenereerd.                                                                                            | `boolean` &#124; <br/> `FilePathPattern` &#124; <br/> `Partial<Record<Locale, boolean &#124; FilePathPattern>>` | `true`       | `{ en: '/locales/en/{{key}}.json', fr: ({ key }) => '/locales/fr/${key}.json', es: false }` | • `true`: standaardpad (hetzelfde bestand als de bron).<br/>• `false`: uitschakelen.<br/>• Sjabloon string/functie genereert bestanden per locale.<br/>• Object per locale: elke locale komt overeen met zijn sjabloon; `false` negeert deze locale.<br/>• Inclusie van `{{locale}}` activeert genereren per locale.<br/>• `fill` op woordenboek-niveau heeft altijd voorrang op deze globale instelling.                       |
| `description`               | Helpt de editor en Studio het doel van het woordenboek te begrijpen. Wordt ook gebruikt als context voor het genereren van vertalingen met behulp van AI.                              | `string`                                                                                                        | `undefined`  | `'User profile section'`                                                                    |                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `locale`                    | Transformeert het woordenboek naar een formaat voor een specifieke locale. Elk gedeclareerd veld wordt een vertaalnode. Indien afwezig, wordt het woordenboek als meertalig beschouwd. | `LocalesValues`                                                                                                 | `undefined`  | `'en'`                                                                                      | Gebruik dit als het woordenboek bedoeld is voor een specifieke locale, in plaats van meerdere vertalingen.                                                                                                                                                                                                                                                                                                                      |
| `contentAutoTransformation` | Transformeert de contentstrings automatisch naar getypeerde nodes (markdown, HTML of invoeging).                                                                                       | `boolean` &#124; <br/> `{ markdown?: boolean; html?: boolean; insertion?: boolean }`                            | `false`      | `true`                                                                                      | • Markdown : `### Title` → `md('### Title')`.<br/>• HTML : `<div>Title</div>` → `html('<div>Title</div>')`.<br/>• Invoeging : `Hello {{name}}` → `insert('Hello {{name}}')`.                                                                                                                                                                                                                                                    |
| `location`                  | Geeft aan waar de woordenboekbestanden worden bewaard en hoe ze worden gesynchroniseerd met de Studio.                                                                                 | `'local'` &#124; <br/> `'remote'` &#124; <br/> `'hybrid'` &#124; <br/> `'plugin'` &#124; <br/> `string`         | `'local'`    | `'hybrid'`                                                                                  | • `'local'`: alleen lokaal beheer.<br/>• `'remote'`: alleen extern beheer (Studio).<br/>• `'hybrid'`: zowel lokaal als extern beheer.<br/>• `'plugin'` of een aangepaste string: beheer door een plugin of aangepaste bron.                                                                                                                                                                                                     |
| `importMode`                | Beheert de manier waarop woordenboeken worden geimporteerd.                                                                                                                            | `'static'` &#124; <br/> `'dynamic'` &#124; <br/> `'fetch'`                                                      | `'static'`   | `'dynamic'`                                                                                 | • `'static'`: statische import.<br/>• `'dynamic'`: dynamische import via Suspense.<br/>• `'fetch'`: tijdens runtime opgehaald via Live Content; valt bij een fout terug op `'dynamic'`.<br/>• Vereist plug-ins `@intlayer/babel` en `@intlayer/swc`.<br/>• Sleutels moeten statisch worden gedeclareerd.<br/>• Wordt genegeerd als `optimize` is uitgeschakeld.<br/>• Heeft geen invloed op `getIntlayer`, `getDictionary` enz. |
| `format`                    | Het standaard berichtformaat voor alle woordenboeken in het project.                                                                                                                   | `'intlayer'` &#124; <br/> `'icu'` &#124; <br/> `'i18next'` &#124; <br/> `'vue-i18n'` &#124; <br/> `'po'`        | `'intlayer'` | `'icu'`                                                                                     | • `'intlayer'`: Native intlayer-formaat.<br/>• `'icu'`: ICU-berichtformaat.<br/>• `'i18next'`: i18next-formaat.<br/>• `'vue-i18n'`: Vue I18n-formaat.<br/>• `'po'`: GNU Gettext PO-formaat.                                                                                                                                                                                                                                     |
| `priority`                  | Prioriteit van het woordenboek. Hogere waarden winnen van lagere bij het oplossen van conflicten tussen woordenboeken.                                                                 | `number`                                                                                                        | `undefined`  | `1`                                                                                         |                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `title`                     | Helpt bij het identificeren van het woordenboek in de editor en Studio.                                                                                                                | `string`                                                                                                        | `undefined`  | `'User Profile'`                                                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `tags`                      | Categoriseert woordenboeken en biedt context of instructies voor de editor en AI.                                                                                                      | `string[]`                                                                                                      | `undefined`  | `['user', 'profile']`                                                                       |                                                                                                                                                                                                                                                                                                                                                                                                                                 |

**Voorbeeld `fill`**:

```ts
dictionary: {
  fill: {
    en: "/locales/en/{{key}}.content.json",
    fr: ({ key }) => `/locales/fr/${key}.content.json`,
    es: false,
  },
};
```

### Loggerconfiguratie (Log)

Parameters voor het aanpassen van de loguitvoer van Intlayer.

| Veld     | Beschrijving                                | Type                                                           | Standaard       | Voorbeeld        | Opmerking                                                                                               |
| -------- | ------------------------------------------- | -------------------------------------------------------------- | --------------- | ---------------- | ------------------------------------------------------------------------------------------------------- |
| `mode`   | Geeft de loggermodus aan.                   | `'default'` &#124; <br/> `'verbose'` &#124; <br/> `'disabled'` | `'default'`     | `'verbose'`      | • `'verbose'`: logt meer informatie voor debuggen.<br/>• `'disabled'`: schakelt de logger volledig uit. |
| `prefix` | Voorvoegsel voor alle berichten in het log. | `string`                                                       | `'[intlayer] '` | `'[my prefix] '` |                                                                                                         |

### AI-configuratie (AI)

Instellingen die de AI-functies van Intlayer regelen, waaronder de provider, het model en de API-sleutel.

Deze configuratie is optioneel indien u geregistreerd bent in het [Intlayer Studio](https://studio.intlayer.org/projects) met een toegangssleutel. Intlayer zal automatisch de meest efficiente en kostenbesparende AI-oplossing voor uw behoeften beheren. Het gebruik van de standaardopties garandeert de beste ondersteuning op de lange termijn, aangezien Intlayer voortdurend wordt bijgewerkt om de meest actuele modellen te gebruiken.

Als u er de voorkeur aan geeft om uw eigen API-sleutel of een specifiek model te gebruiken, kunt u uw eigen AI-configuratie definieren.
Deze AI-configuratie wordt globaal gebruikt in uw Intlayer-omgeving. CLI-opdrachten zullen deze instellingen standaard gebruiken voor opdrachten zoals `fill`, net als de SDK, visuele editor en Studio. U kunt deze standaardwaarden voor specifieke use cases overschrijven via de parameters van de opdrachten.

Intlayer ondersteunt meerdere AI-providers voor maximale flexibiliteit. Momenteel worden de volgende providers ondersteund:

- **OpenAI** (Standaard)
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

| Veld                 | Beschrijving                                                                                                                        | Type                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Standaard   | Voorbeeld                                                     | Opmerking                                                                                                                                                                                                   |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `provider`           | Provider gebruikt voor AI-functies van Intlayer.                                                                                    | `'openai'` &#124; <br/> `'anthropic'` &#124; <br/> `'mistral'` &#124; <br/> `'deepseek'` &#124; <br/> `'gemini'` &#124; <br/> `'ollama'` &#124; <br/> `'openrouter'` &#124; <br/> `'alibaba'` &#124; <br/> `'fireworks'` &#124; <br/> `'groq'` &#124; <br/> `'huggingface'` &#124; <br/> `'bedrock'` &#124; <br/> `'googleaistudio'` &#124; <br/> `'googlevertex'` &#124; <br/> `'togetherai'` &#124; <br/> `'lmstudio'` &#124; <br/> `'moonshotai'` | `undefined` | `'anthropic'`                                                 | Verschillende providers vereisen verschillende API-sleutels en hebben verschillende prijzen.                                                                                                                |
| `model`              | Model gebruikt voor AI-functies.                                                                                                    | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Geen        | `'gpt-5.6-terra'`                                             | Het specifieke model hangt af van de provider.                                                                                                                                                              |
| `temperature`        | Regelt de willekeur van de AI-antwoorden.                                                                                           | `number`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Geen        | `0.1`                                                         | Hogere temperatuur = creatiever en minder voorspelbaar.                                                                                                                                                     |
| `apiKey`             | Uw API-sleutel voor de gekozen provider.                                                                                            | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Geen        | `process.env.OPENAI_API_KEY`                                  | Moet geheim worden gehouden; gebruik omgevingsvariabelen.                                                                                                                                                   |
| `applicationContext` | Extra context over uw applicatie om de AI te helpen nauwkeurigere vertalingen te genereren (domein, doelgroep, toon, terminologie). | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Geen        | `'Mijn eigen applicatiecontext'`                              | Kan worden gebruikt om regels toe te voegen (bijv.: `"U moet URL's niet transformeren"`).                                                                                                                   |
| `baseURL`            | Basis URL voor de AI API.                                                                                                           | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Geen        | `'https://api.openai.com/v1'` <br/> `'http://localhost:5000'` | Kan verwijzen naar een lokaal of aangepast endpoint van de AI API.                                                                                                                                          |
| `dataSerialization`  | Formaat van de dataserialisatie voor AI-functies.                                                                                   | `'json'` &#124; <br/> `'toon'`                                                                                                                                                                                                                                                                                                                                                                                                                       | `undefined` | `'toon'`                                                      | • `'json'`: standaard, betrouwbaar; verbruikt meer tokens.<br/>• `'toon'`: minder tokens, minder stabiel.<br/>• Extra parameters worden als context aan het model doorgegeven (redenaties-inspanning enz.). |

### Buildconfiguratie (Build)

Parameters die regelen hoe Intlayer de internationalisering van uw applicatie optimaliseert en compileert.

Build-opties worden toegepast op de plug-ins `@intlayer/babel` en `@intlayer/swc`.

> In ontwikkelingsmodus gebruikt Intlayer een statische import van woordenboeken om het ontwikkelingsproces te vereenvoudigen.

> Tijdens optimalisatie zal Intlayer aanroepen van woordenboeken vervangen voor optimalisatie van het splitsen van code (chunking), zodat de resulterende bundel alleen die woordenboeken importeert die daadwerkelijk worden gebruikt.

| Veld                  | Beschrijving                                                                                                                                    | Type                             | Standaard                                                                                                                                                                         | Voorbeeld                                                                     | Opmerking                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mode`                | Beheert de buildmodus.                                                                                                                          | `'auto'` &#124; <br/> `'manual'` | `'auto'`                                                                                                                                                                          | `'manual'`                                                                    | • `'auto'`: de build wordt automatisch gestart tijdens de build van de applicatie.<br/>• `'manual'`: wordt alleen uitgevoerd bij een expliciete build-opdracht.<br/>• Kan worden gebruikt om de build van woordenboeken uit te schakelen (bijv. om uitvoering in Node.js-omgevingen te stoppen).                                                                                                                                                                                                                                                |
| `optimize`            | Beheert of er build-optimalisatie moet plaatsvinden.                                                                                            | `boolean`                        | `undefined`                                                                                                                                                                       | `process.env.NODE_ENV === 'production'`                                       | • Indien niet gedefinieerd, wordt optimalisatie gestart bij de build van het framework (Vite/Next.js).<br/>• `true` forceert optimalisatie zelfs in dev-modus.<br/>• `false` schakelt het uit.<br/>• Indien ingeschakeld, vervangt het woordenboekaanroepen voor chunking-optimalisatie.<br/>• Vereist plug-ins `@intlayer/babel` en `@intlayer/swc`.                                                                                                                                                                                           |
| `minify`              | Minimaliseer de woordenboeken om de bundelgrootte te verkleinen.                                                                                | `boolean`                        | `false`                                                                                                                                                                           |                                                                               | • Geeft aan of de bundel moet worden geminimaliseerd.<br/>• Standaard: `true` in productie.<br/>• Deze optie wordt genegeerd als `optimize` is uitgeschakeld.<br/>• Deze optie wordt genegeerd als `editor.enabled` is waar.                                                                                                                                                                                                                                                                                                                    |
| `purge`               | Verwijder ongebruikte sleutels in woordenboeken.                                                                                                | `boolean`                        | `false`                                                                                                                                                                           |                                                                               | • Geeft aan of de bundel moet worden opgeschoond.<br/>• Standaard: `true` in productie.<br/>• Deze optie wordt genegeerd als `optimize` is uitgeschakeld.                                                                                                                                                                                                                                                                                                                                                                                       |
| `cache`               | Bewaart de buildcache op schijf (`.intlayer/cache`) tussen runs.                                                                                | `boolean`                        | `true`                                                                                                                                                                            | `false`                                                                       |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `checkTypes`          | Geeft aan of de build TypeScript types moet controleren en fouten moet loggen.                                                                  | `boolean`                        | `false`                                                                                                                                                                           |                                                                               | Kan het buildproces vertragen.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `chunkGrouping`       | Geeft aan of de dictionary-chunks per taal gegroepeerd moeten worden op de code-splitting-grens die ze gebruikt.                                | `boolean`                        | `true`                                                                                                                                                                            |                                                                               | • Zonder groepering doet een pagina die uit veel componenten bestaat één verzoek per dictionary.<br/>• Dictionaries die vanuit meerdere grenzen bereikt worden, gaan naar een gedeelde chunk, zodat geen pagina de inhoud van een andere meelevert.<br/>• Geldt alleen voor dictionaries die `importMode: 'dynamic'` gebruiken.<br/>• Geldt alleen voor de client-build, en alleen bij het bundelen (niet in dev).                                                                                                                              |
| `dictionariesPreload` | Geeft aan of een dictionary samen met de chunk die hem gebruikt geladen moet worden, in plaats van opgehaald te worden zodra die chunk rendert. | `boolean`                        | `true`                                                                                                                                                                            |                                                                               | • Het gegenereerde entry point wacht de browse-taal op topniveau af, zodat een lazy geladen route pas als geladen geldt wanneer de inhoud er is.<br/>• Lezers renderen synchroon in plaats van te suspenden, zodat navigeren geen laadstatus meer laat flitsen.<br/>• Alleen de opgeloste taal wordt afgewacht, dus de pagina downloadt alleen de taal die ze toont.<br/>• Geldt alleen voor dictionaries die `importMode: 'dynamic'` gebruiken, in de client-build.<br/>• Vereist een bundler die top-level await ondersteunt (Vite, esbuild). |
| `traversePattern`     | Patronen die definieren welke bestanden tijdens de optimalisatie moeten worden gescand.                                                         | `string[]`                       | `['**/*.{tsx,ts,js,mjs,cjs,jsx,vue,svelte,svte}', '!**/node_modules/**', '!**/dist/**', '!**/.intlayer/**', '!**/*.config.*', '!**/*.test.*', '!**/*.spec.*', '!**/*.stories.*']` | `['src/**/*.{ts,tsx}', '../ui-library/**/*.{ts,tsx}', '!**/node_modules/**']` | • Beperk de optimalisatie tot relevante bestanden voor het verhogen van de buildprestaties.<br/>• Zou worden genegeerd als `optimize` was uitgeschakeld.<br/>• Gebruikt glob-patronen.                                                                                                                                                                                                                                                                                                                                                          |

### Systeemconfiguratie (System)

Paden die Intlayer leest en schrijft. Ze zijn intern en worden zelden gewijzigd. Om code buiten het project te lezen of mappen weg te laten, gebruik je de `code` en `exclude` van de contentregels.

| Veld                      | Beschrijving                                                           | Type                     | Standaard                         | Voorbeeld | Opmerking                                                                       |
| ------------------------- | ---------------------------------------------------------------------- | ------------------------ | --------------------------------- | --------- | ------------------------------------------------------------------------------- |
| `dictionariesDir`         | Map voor de gecompileerde woordenboeken.                               | `string`                 | `'.intlayer/dictionary'`          |           |                                                                                 |
| `moduleAugmentationDir`   | Map voor TypeScript module uitbreidingen.                              | `string`                 | `'.intlayer/types'`               |           |                                                                                 |
| `unmergedDictionariesDir` | Map voor het opslaan van ongevouwen woordenboeken.                     | `string`                 | `'.intlayer/unmerged_dictionary'` |           |                                                                                 |
| `typesDir`                | Map voor gegenereerde types.                                           | `string`                 | `'.intlayer/types'`               |           |                                                                                 |
| `mainDir`                 | Map van het Intlayer hoofdbestand.                                     | `string`                 | `'.intlayer/main'`                |           |                                                                                 |
| `configDir`               | Map van de gecompileerde configuratiebestanden.                        | `string`                 | `'.intlayer/config'`              |           |                                                                                 |
| `cacheDir`                | Map voor cachebestanden.                                               | `string`                 | `'.intlayer/cache'`               |           |                                                                                 |
| `remoteDictionariesDir`   | De map waarin de vanuit Studio geladen dictionaries worden opgeslagen. | `string`                 | `'.intlayer/remote_dictionary'`   |           |                                                                                 |
| `dynamicDictionariesDir`  | De map met de dictionaries per locale van `importMode: 'dynamic'`.     | `string`                 | `'.intlayer/dynamic_dictionary'`  |           |                                                                                 |
| `fetchDictionariesDir`    | De map met de dictionaries van `importMode: 'fetch'`.                  | `string`                 | `'.intlayer/fetch_dictionary'`    |           |                                                                                 |
| `tempDir`                 | De map met tijdelijke bestanden.                                       | `string`                 | `'.intlayer/tmp'`                 |           |                                                                                 |
| `flagsDir`                | De map met de huidige waarden van de feature flags (`flags.json`).     | `string`                 | `'.intlayer/flag'`                |           | Blijft behouden bij een schone build: `flags.json` is bewerkbaar.               |
| `outputFormat`            | Formaten van de gegenereerde entrypoints van de dictionaries.          | `('esm' &#124; 'cjs')[]` | `['esm', 'cjs']`                  | `['esm']` | Houd alleen het formaat dat je bundler leest, om minder bestanden te schrijven. |

### Compilerconfiguratie (Compiler)

Instellingen die de Intlayer-compiler regelen, die woordenboeken rechtstreeks uit uw componenten extraheert.

| Veld                    | Beschrijving                                                                                                                                                                                                                                                                                                                  | Type                                                                                                            | Standaard   | Voorbeeld                                                                                                                                                | Opmerking                                                                                                                                                                                                       |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`               | Geeft aan of de compiler moet worden ingeschakeld voor de extractie van woordenboeken.                                                                                                                                                                                                                                        | `boolean` &#124; <br/> `'build-only'`                                                                           | `false`     | `'build-only'`                                                                                                                                           | `'build-only'` slaat de compiler over tijdens ontwikkeling voor een snellere build; wordt alleen uitgevoerd bij build-opdrachten.                                                                               |
| `dictionaryKeyPrefix`   | Voorvoegsel voor geextraheerde woordenboeksleutels.                                                                                                                                                                                                                                                                           | `string`                                                                                                        | `''`        | `'my-prefix-'`                                                                                                                                           | Wordt toegevoegd aan de gegenereerde sleutel (gebaseerd op de bestandsnaam) om conflicten te voorkomen.                                                                                                         |
| `saveComponents`        | Of componenten moeten worden opgeslagen na hun transformatie.                                                                                                                                                                                                                                                                 | `boolean`                                                                                                       | `false`     |                                                                                                                                                          | • Indien `true`, overschrijft het de originele bestanden met hun getransformeerde versies.<br/>• De compiler kan na eenmalige uitvoering worden verwijderd.                                                     |
| `output`                | Definieert het pad voor de uitvoerbestanden. Vervangt `outputDir`. Ondersteunt variabele sjablonen: `{{fileName}}`, <br/> `{{key}}`, <br/> `{{locale}}`, <br/> `{{extension}}`, <br/> `{{componentFileName}}`, <br/> `{{componentExtension}}`, <br/> `{{format}}`, <br/> `{{componentFormat}}`, <br/> `{{componentDirPath}}`. | `boolean` &#124; <br/> `FilePathPattern` &#124; <br/> `Partial<Record<Locale, boolean &#124; FilePathPattern>>` | `undefined` | `'./{{fileName}}{{extension}}'` <br/> `'/locales/{{locale}}/{{key}}.json'` <br/> `{ en: ({ key }) => './locales/en/${key}.json', fr: '...', es: false }` | • Paden `./` worden relatief aan de map van de component opgelost.<br/>• Paden `/` relatief aan de hoofdasmap.<br/>• `{{locale}}` omvat generatie per locale.<br/>• Ondersteunt objectnotatie voor elke locale. |
| `noMetadata`            | Indien `true`, laat de compiler woordenboekmetadata (sleutel, contentwrapper) weg uit de uitvoer.                                                                                                                                                                                                                             | `boolean`                                                                                                       | `false`     | `false` → `{"key":"my-key","content":{"key":"value"}}` <br/> `true` → `{"key":"value"}`                                                                  | • Handig voor uitvoer in i18next-formaat of ICU MessageFormat JSON.<br/>• Werkt goed samen met de plug-in `loadJSON`.                                                                                           |
| `extractAttributes`     | Attributen die op elk element worden geëxtraheerd, naast `title`, `description`, `placeholder`, `alt`, `aria-label` en `label`.                                                                                                                                                                                               | `string[]`                                                                                                      | `undefined` | `['subtitle', 'tooltip']`                                                                                                                                | • Geldt voor React-, Vue- en Svelte-componenten.                                                                                                                                                                |
| `extractComponentProps` | Extraheert ook de prozaachtige string-props van componenten (`<SettingsRow hint="Shown in the sidebar" />`).                                                                                                                                                                                                                  | `boolean`                                                                                                       | `false`     | `true`                                                                                                                                                   | • Alleen op elementen met een hoofdletter, voor waarden van twee of meer woorden.<br/>• Identificatie- en stijlprops worden nooit geëxtraheerd: `className`, `variant`, `href`, `*Id`, `data-*`, `on*`…         |
| `cache`                 | Hergebruikt de extractie van een component wanneer de broncode, de compilerconfiguratie en de contentdeclaratie sinds de laatste build niet zijn gewijzigd.                                                                                                                                                                   | `boolean`                                                                                                       | `true`      | `false`                                                                                                                                                  | • Resultaten worden opgeslagen in `.intlayer/cache/compiler`.<br/>• Een component of zijn contentbestand bewerken extraheert alleen die component opnieuw.                                                      |
| `dictionaryKeyPrefix`   | Voorvoegsel voor woordenboeksleutel                                                                                                                                                                                                                                                                                           | `string`                                                                                                        | `''`        |                                                                                                                                                          | Optionele prefix toevoegen voor geextraheerde woordenboeksleutels                                                                                                                                               |

### Aangepaste schema's (Custom Schemas)

| Veld      | Beschrijving                                                                                                                                                                                | Type                        |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| `schemas` | Benoemde Zod-schema's. Koppel er een aan een dictionary met het veld `schema` om de content van elke locale te valideren, of vermeld het in `database.tables` om er een tabel van te maken. | `Record<string, ZodSchema>` |

Hetzelfde schema valideert dictionaries en definieert de velden van een Intlayer Database-tabel, zodat content en records één bron van waarheid delen. Zie [Dictionaries valideren met schema's](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dictionary/schema.md) en [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/nl/intlayer_database.md).

### Databaseconfiguratie

`database` verandert schema's in tabellen van [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/nl/intlayer_database.md): meertalige records die in Studio worden beheerd en met `@intlayer/db` worden gelezen en geschreven. Elke sleutel van `database.tables` is de naam van een schema uit `schemas`. Voer `npx intlayer config push` uit om de tabellen aan te maken of bij te werken.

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

| Veld            | Beschrijving                                                                                               | Type                                  | Standaard           | Opmerking                                                                                      |
| --------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------- | ------------------- | ---------------------------------------------------------------------------------------------- |
| `tables`        | Aan te maken tabellen, op de naam van hun schema in `schemas`.                                             | `Record<string, DatabaseTableConfig>` | `undefined`         | Zie de tabelopties hieronder.                                                                  |
| `auth`          | Uitgever van de tokens van eindgebruikers (`{ jwt: { jwksURL, issuer, audience } }`), voor `owner`-regels. | `DatabaseAuthConfig`                  | `undefined`         | Meerdere uitgevers in een array tijdens het wisselen van authenticatieprovider.                |
| `migrationsDir` | Map met de migratiebestanden, relatief aan de projectroot.                                                 | `string`                              | `'./db/migrations'` |                                                                                                |
| `functions`     | Module die de functies `query` en `mutation` exporteert, relatief aan de projectroot.                      | `string`                              | `undefined`         | Aangeroepen met `functions.<name>()` van `@intlayer/db`, zowel op de server als in de browser. |

Tabelopties (`database.tables.<name>`):

| Veld         | Beschrijving                                                                                    | Type                                                           | Standaard   |
| ------------ | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | ----------- |
| `indexes`    | Indexen van de tabel.                                                                           | `(string[] &#124; { fields: string[] })[]`                     | `undefined` |
| `autoFill`   | Vertaalt de meertalige velden met AI na elke schrijfactie.                                      | `boolean` &#124; <br/> `{ locales?, mode?, overwriteManual? }` | `false`     |
| `publicRead` | Laat de browser de tabel lezen met het publieke token. De objectvorm beperkt records en velden. | `boolean` &#124; <br/> `{ where?, fields? }`                   | `false`     |
| `owner`      | Laat eindgebruikers hun eigen records lezen en schrijven (`{ field, allow, writableFields? }`). | `DatabaseOwnerConfig`                                          | `undefined` |
| `relations`  | Benoemde relaties die `include` kan laden.                                                      | `Record<string, { table?, field }>`                            | `undefined` |
| `variants`   | Recordvarianten (A/B-tests, campagnes, overrides per tenant).                                   | `boolean` &#124; <br/> `{ names?, objects? }`                  | `false`     |
| `tags`       | Tags die de tabel in Studio groeperen.                                                          | `string[]`                                                     | `undefined` |

### Feature flags-configuratie

`flags` declareert de [feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/feature_flags.md) van het project, op sleutel. Lees ze met `useFlag` (`react-intlayer/flags`, …) of `getFlag` (`intlayer/flags`) en schakel ze vanuit Studio om zonder rebuild wanneer Live Content aanstaat. De huidige waarden staan in `.intlayer/flag/flags.json`.

```ts
flags: {
  "new-checkout": { type: "boolean", default: false },
  "pricing-layout": { type: "string", values: ["grid", "list"] },
},
```

| Veld          | Beschrijving                                               | Type                          | Standaard                          |
| ------------- | ---------------------------------------------------------- | ----------------------------- | ---------------------------------- |
| `type`        | Type van de waarde.                                        | `'boolean'` &#124; `'string'` |                                    |
| `values`      | Toegestane waarden van een string-flag.                    | `string[]`                    | Vereist voor `type: 'string'`      |
| `default`     | Waarde die wordt geleverd als niets anders er een instelt. | `boolean` &#124; `string`     | `false`, of de eerste van `values` |
| `description` | Doel van de flag, getoond in Studio.                       | `string`                      | `undefined`                        |

### Experimentenconfiguratie

`experiments` bepaalt per bezoeker welke waarde van een flag wordt geleverd en welke content die volgt: targeting, geleidelijke rollouts en [A/B-tests](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/ab_testing.md). Regels worden op volgorde geprobeerd; de eerste die van toepassing is wint.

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

| Veld           | Beschrijving                                                                                                                                                                           | Type       |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| `flag`         | Sleutel van de flag (`flags.<key>`) die het experiment instelt.                                                                                                                        | `string`   |
| `dictionaries` | Dictionaries waarvan de variant de flag volgt. Een string-flag levert de variant die heet zoals zijn waarde, een boolean-flag de variant die heet zoals de flag wanneer hij `true` is. | `string[]` |
| `database`     | Databasetabellen waarvan de recordvariant de flag volgt.                                                                                                                               | `string[]` |
| `rules`        | Regels per bezoeker: `target` (een doelgroep), `rollout` (een stabiel deel van de bezoekers) of `experiment` (varianten die in analytics worden vergeleken).                           | `Rule[]`   |
| `description`  | Doel van het experiment.                                                                                                                                                               | `string`   |

Een doelgroep (`when`) kan matchen op `locales`, `countries`, `urlPatterns` (`/blog/*`) en `devices`. Een `experiment`-regel neemt `arms` (`{ value, weight? }`, de eerste is de controle) en een `allocation` van 0 tot 100.

### Plug-ins (Plugins)

| Veld      | Beschrijving                                                                                           | Type               |
| --------- | ------------------------------------------------------------------------------------------------------ | ------------------ |
| `plugins` | Plugins die dictionaries uit een andere bron halen, of ze elders wegschrijven, rond de Intlayer-build. | `IntlayerPlugin[]` |

Een plugin verbindt Intlayer met een extern systeem, zoals een vertaalplatform. Om de berichtbestanden van een bibliotheek (JSON, PO, Lingui-catalogi…) te lezen of te schrijven, gebruik je in plaats daarvan [contentregels](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/content_rules.md): `content: { format: "next-intl" }` is alles wat een project nodig heeft. De plugins [`syncJSON`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/plugins/sync-json.md) en [`syncPO`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/plugins/sync-po.md) werken nog steeds en behouden hun v9-gedrag.
