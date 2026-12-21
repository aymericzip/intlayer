---
createdAt: 2024-08-13
updatedAt: 2026-12-20
priority: 8
title: "Intlayer-Konfiguration (intlayer.config.ts)"
description: Erfahren Sie, wie Sie Intlayer für Ihre Anwendung konfigurieren. Verstehen Sie die verschiedenen Einstellungen und Optionen, um Intlayer an Ihre Bedürfnisse anzupassen.
keywords:
  - Konfiguration
  - Einstellungen
  - Anpassung
  - Intlayer
  - Optionen
slugs:
  - doc
  - concept
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "`codeDir`, `excludedPath` und `outputFormat` nach `system` verschieben, `liveSync` in `liveContent` umbenennen. `excludedPath` schließt standardmäßig `out` und die anderen Build-Ausgaben aus, liest Namen wie eine `.gitignore` und gilt auch für die Extraktion. `flags`, `experiments` und `database` dokumentieren"
  - version: 10.0.0
    date: 2026-12-19
    changes: "`content.contentDir`, `content.fileExtensions`, `compiler.output`, `compiler.noMetadata`, `compiler.dictionaryKeyPrefix`, `dictionary.fill` und die Sync-Plugins durch Content-Regeln ersetzen. `codeDir` und `excludedPath` wandern nach `system`, `watch` und `formatCommand` nach `build`"
  - version: 10.0.0
    date: 2026-12-19
    changes: "`editor` wird in `auth`, `editor`, `studio` und `liveContent` aufgeteilt: Die Zugangsdaten und `applicationURL` wandern nach `auth`, `cmsURL` und `backendURL` nach `studio`, die `liveSync*`-Felder nach `liveContent`, und `editorURL` wird zu `editor.url`. Führen Sie `npx intlayer config migrate` aus, um eine Konfigurationsdatei zu aktualisieren"
  - version: 10.0.0
    date: 2026-12-17
    changes: "`liveSyncURL` ist optional und nimmt nur einen Origin: Die Live-Routen liegen unter `/_intlayer`, beim Origin der Seite, wenn nichts gesetzt ist. `liveSyncPort` ist standardmäßig der Port von `liveSyncURL`"
  - version: 9.11.0
    date: 2026-12-08
    changes: "Test- und Spec-Dateien standardmäßig in `excludedPath` ausschließen"
  - version: 9.10.0
    date: 2026-12-04
    changes: "Feld `preset` zum Erben von Konfigurationsdateien hinzufügen"
  - version: 9.9.7
    date: 2026-12-02
    changes: "`description` standardmäßig extrahieren; Optionen `compiler.extractAttributes`, `compiler.extractComponentProps` und `compiler.cache` hinzufügen"
  - version: 9.3.3
    date: 2026-08-22
    changes: "Analytics standardmäßig aktivieren, sobald `@intlayer/analytics` installiert ist"
  - version: 9.1.3
    date: 2026-08-06
    changes: "`routing.enableProxy` dreistufig machen: nicht gesetzt (auto), `true`, `false`"
  - version: 9.0.0
    date: 2026-07-11
    changes: "`analytics` Konfiguration hinzugefügt"
  - version: 9.0.0
    date: 2026-06-24
    changes: "Add `enableProxy` option to the routing configuration"
  - version: 8.10.0
    date: 2026-06-17
    changes: "Option `format` zur Wörterbuchkonfiguration hinzugefügt"
  - version: 8.9.4
    date: 2026-05-12
    changes: "Unterstützung für LM Studio-Anbieter hinzugefügt"
  - version: 8.7.0
    date: 2026-04-08
    changes: "Optionen `prune` und `minify` zur Build-Konfiguration hinzugefügt"
  - version: 8.7.0
    date: 2026-04-03
    changes: "Option `currentDomain` hinzugefügt"
  - version: 8.4.0
    date: 2026-03-20
    changes: "Objektweise Notation pro Sprache für 'compiler.output' und 'dictionary.fill' hinzugefügt"
  - version: 8.3.0
    date: 2026-03-11
    changes: "'baseDir' von 'content' in die 'system' Konfiguration verschoben"
  - version: 8.2.0
    date: 2026-03-09
    changes: "Compiler-Optionen aktualisiert, Unterstützung für 'output' und 'noMetadata' hinzugefügt"
  - version: 8.1.7
    date: 2026-02-25
    changes: "Compiler-Optionen aktualisiert"
  - version: 8.1.5
    date: 2026-02-23
    changes: "Compiler-Option 'build-only' und Wörterbuch-Präfix hinzugefügt"
  - version: 8.0.6
    date: 2026-02-12
    changes: "Unterstützung für Open Router, Alibaba, Amazon, Google Vertex Bedrock, Fireworks, Groq, Hugging Face und Together.ai Anbieter hinzugefügt"
  - version: 8.0.5
    date: 2026-02-06
    changes: "`dataSerialization` zur KI-Konfiguration hinzugefügt"
  - version: 8.0.0
    date: 2026-01-24
    changes: "Import-Modus `live` in `fetch` umbenannt, um den zugrunde liegenden Mechanismus besser zu beschreiben."
  - version: 8.0.0
    date: 2026-01-22
    changes: "Build-Konfiguration `importMode` in die `dictionary` Konfiguration verschoben."
  - version: 8.0.0
    date: 2026-01-22
    changes: "`rewrite` Option zur Routing-Konfiguration hinzugefügt"
  - version: 8.0.0
    date: 2026-01-18
    changes: "Systemkonfiguration von der Inhaltskonfiguration getrennt. Interne Pfade in die Eigenschaft `system` verschoben. `codeDir` hinzugefügt, um Inhaltsdateien von der Codetransformation zu trennen."
  - version: 8.0.0
    date: 2026-01-18
    changes: "Wörterbuch-Optionen `location` und `schema` hinzugefügt"
  - version: 7.5.1
    date: 2026-01-10
    changes: "Unterstützung für JSON5 und JSONC Dateiformate hinzugefügt"
  - version: 7.5.0
    date: 2025-12-17
    changes: "Option `buildMode` hinzugefügt"
  - version: 7.0.0
    date: 2025-10-25
    changes: "`dictionary` Konfiguration hinzugefügt"
  - version: 7.0.0
    date: 2025-10-21
    changes: "`middleware` durch `routing` Konfiguration ersetzt"
  - version: 7.0.0
    date: 2025-10-12
    changes: "Option `formatCommand` hinzugefügt"
  - version: 6.2.0
    date: 2025-10-12
    changes: "Option `excludedPath` aktualisiert"
  - version: 6.0.2
    date: 2025-09-23
    changes: "Option `outputFormat` hinzugefügt"
  - version: 6.0.0
    date: 2025-09-21
    changes: "Feld `dictionaryOutput` und Feld `i18nextResourcesDir` entfernt"
  - version: 6.0.0
    date: 2025-09-16
    changes: "Import-Modus `live` hinzugefügt"
  - version: 6.0.0
    date: 2025-09-04
    changes: "Feld `hotReload` durch `liveSync` ersetzt und die Felder `liveSyncPort` und `liveSyncURL` hinzugefügt"
  - version: 5.6.1
    date: 2025-07-25
    changes: "`activateDynamicImport` durch die Option `importMode` ersetzt"
  - version: 5.6.0
    date: 2025-07-13
    changes: "Standard `contentDir` von `['src']` zu `['.']` geändert"
  - version: 5.5.11
    date: 2025-06-29
    changes: "`docs` Befehle hinzugefügt"
author: aymericzip
---

# Konfiguration

## Überblick

Intlayer-Konfigurationsdateien ermöglichen die Anpassung verschiedener Aspekte des Plugins, wie Internationalisierung, Middleware und Inhaltsverarbeitung. Dieses Dokument bietet eine detaillierte Beschreibung jeder Eigenschaft in der Konfiguration.

## Inhaltsverzeichnis

<TOC/>

## Unterstützung von Konfigurationsdateien

Intlayer akzeptiert die Konfigurationsdateiformate JSON, JS, MJS und TS:

- `intlayer.config.ts`
- `intlayer.config.js`
- `intlayer.config.json`
- `intlayer.config.json5`
- `intlayer.config.jsonc`
- `intlayer.config.cjs`
- `intlayer.config.mjs`
- `.intlayerrc`

## Beispiel-Konfigurationsdatei

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";
import { nextjsRewrite } from "intlayer/routing";
import { z } from "zod";

/**
 * Beispiel für eine Intlayer-Konfigurationsdatei, die alle verfügbaren Optionen zeigt.
 */
const config: IntlayerConfig = {
  /**
   * Basiert die Konfiguration auf einer anderen Intlayer-Konfigurationsdatei.
   * Pfade werden relativ zu der Datei aufgelöst, die sie deklariert
   */
  preset: "../../packages/i18n/intlayer.config.ts",
  /**
   * Konfiguration für Internationalisierungseinstellungen.
   */
  internationalization: {
    /**
     * Liste der unterstützten Sprachen in der Anwendung.
     * Standard: [Locales.ENGLISH]
     */
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],

    /**
     * Liste der erforderlichen Sprachen, die in jedem Wörterbuch definiert sein müssen.
     * Wenn leer, sind im `strict` Modus alle Sprachen erforderlich.
     * Standard: []
     */
    requiredLocales: [Locales.ENGLISH],

    /**
     * Strengegrad für internationalisierte Inhalte.
     * - "strict": Fehler, wenn eine deklarierte Sprache fehlt oder nicht deklariert ist.
     * - "inclusive": Warnungen, wenn eine deklarierte Sprache fehlt.
     * - "loose": Akzeptiert jede vorhandene Sprache.
     * Standard: "inclusive"
     */
    strictMode: "inclusive",

    /**
     * Standardsprache, die als Fallback verwendet wird, wenn die angeforderte Sprache nicht gefunden wird.
     * Standard: Locales.ENGLISH
     */
    defaultLocale: Locales.ENGLISH,
  },

  /**
   * Einstellungen, die Wörterbuchoperationen und Fallback-Verhalten steuern.
   */
  dictionary: {
    /**
     * Steuert, wie Wörterbücher importiert werden.
     * - "static": Statisch zur Build-Zeit importiert.
     * - "dynamic": Dynamisch mit Suspense importiert.
     * - "fetch": Zur Laufzeit von Live Content abgerufen.
     * Standard: "static"
     */
    importMode: "static",

    /**
     * Standard-Nachrichtenformat der Wörterbücher.
     * - "intlayer": natives Intlayer-Format.
     * - "icu": ICU-Nachrichtenformat (next-intl, react-intl…).
     * - "i18next": i18next-Interpolationsformat.
     * - "vue-i18n": vue-i18n-Format.
     * - "po": GNU-gettext-Format.
     * Standard: "intlayer"
     */
    format: "intlayer",

    /**
     * Physischer Speicherort der Wörterbuchdateien.
     * - "local": Im lokalen Dateisystem gespeichert.
     * - "remote": Im Intlayer Studio gespeichert.
     * - "hybrid": Im lokalen Dateisystem und in Intlayer Studio gespeichert.
     * - "plugin" (oder ein beliebiger benutzerdefinierter String): Von einem Plugin oder einer benutzerdefinierten Quelle bereitgestellt.
     * Standard: "local"
     */
    location: "local",

    /**
     * Ob Inhalte automatisch transformiert werden sollen (z. B. Markdown zu HTML).
     * Standard: false
     */
    contentAutoTransformation: false,
  },

  /**
   * Routing- und Middleware-Konfiguration.
   */
  routing: {
    /**
     * Strategie für das Sprachrouting.
     * - "prefix-no-default": Präfix für alle außer der Standardsprache (z. B. /dashboard, /fr/dashboard).
     * - "prefix-all": Präfix für alle Sprachen (z. B. /en/dashboard, /fr/dashboard).
     * - "no-prefix": Keine Sprache in der URL.
     * - "search-params": Verwendung von ?locale=...
     * Standard: "prefix-no-default"
     */
    mode: "prefix-no-default",

    /**
     * Aktiviert den Intlayer-Proxy für Locale-Routing (Middleware).
     * Übernimmt Locale-Erkennung, Weiterleitungen und Rewrites in Dev, Preview und SSR.
     * - nicht gesetzt (auto): Dev- und Preview-Server halten das Routing URL-gesteuert
     *   und ignorieren die in Cookies und Headern gespeicherte Locale. Präfixe werden
     *   weiterhin aufgelöst, die Locale wird weiterhin persistiert und die
     *   Accept-Language-Erkennung greift weiterhin. In Produktion wie `true`.
     * - true: volles Verhalten in jeder Umgebung.
     * - false: kein Locale-Routing.
     * Standard: undefined (auto)
     */
    enableProxy: undefined,

    /**
     * Wo die vom Benutzer gewählte Sprache gespeichert werden soll.
     * Optionen: 'cookie', 'localStorage', 'sessionStorage', 'header' oder ein Array davon.
     * Standard: ['cookie', 'header']
     */
    storage: ["cookie", "header"],

    /**
     * Basispfad für die Anwendungs-URLs.
     * Standard: ""
     */
    basePath: "",

    /**
     * Benutzerdefinierte URL-Rewrite-Regeln für sprachspezifische Pfade.
     */
    rewrite: nextjsRewrite({
      "/[locale]/about": {
        en: "/[locale]/about",
        fr: "/[locale]/a-propos",
      },
    }),

    /**
     * Verknüpft Sprachen mit Domain-Hostnamen für domainbasiertes Routing.
     * URLs für diese Sprachen sind absolut (z. B. https://intlayer.cn/).
     * Die Domain impliziert die Sprache, daher wird dem Pfad kein Sprachpräfix hinzugefügt.
     * Standard: undefined
     */
    domains: {
      en: "intlayer.org",
      zh: "intlayer.cn",
    },
  },

  /**
   * Wo die Inhalte liegen: `.content`-Dateien, Nachrichtendateien einer Bibliothek,
   * Extraktionsziele und Ziele der KI-Übersetzungen.
   * Standard: jede `.content.*`-Datei des Projekts.
   */
  content: [
    {
      // Extrahierte Inhalte der Komponenten liegen neben ihnen
      code: "src/**/*.tsx",
      content: ({ fileName }) => `./${fileName}.content.ts`,
    },
    {
      // Nachrichtendateien einer vorhandenen Bibliothek
      format: "next-intl",
      content: ({ locale }) => `/messages/${locale}.json`,
      key: "common",
    },
  ],

  /**
   * Zugangsdaten, die das Projekt mit der Intlayer-Plattform verbinden.
   */
  auth: {
    /**
     * Zugriffsschlüssel des Projekts, aus Intlayer Studio.
     */
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,

    /**
     * URL Ihrer Anwendung zur Validierung der Herkunft.
     * Standard: ""
     */
    applicationURL: "http://localhost:3000",
  },

  /**
   * Konfiguration des visuellen Editors.
   */
  editor: {
    /**
     * Ob der visuelle Editor aktiviert ist.
     * Standard: false
     */
    enabled: true,

    /**
     * Port für den lokalen Editor-Server.
     * Standard: 8000
     */
    port: 8000,

    /**
     * Öffentliche URL für den Editor.
     * Standard: "http://localhost:8000"
     */
    url: "http://localhost:8000",
  },

  /**
   * Konfiguration von Intlayer Studio.
   */
  studio: {
    /**
     * Lädt die Wörterbücher von Intlayer Studio beim Build.
     * Standard: true
     */
    enabled: true,

    /**
     * Intlayer Studio URL.
     * Standard: "https://studio.intlayer.org"
     */
    url: "https://studio.intlayer.org",

    /**
     * Backend API URL.
     * Standard: "https://back.intlayer.org"
     */
    backendURL: "https://back.intlayer.org",

    /**
     * Welche Seite gewinnt, wenn ein Wörterbuch lokal und in Studio existiert.
     * Standard: "local_first"
     */
    dictionaryPriorityStrategy: "local_first",
  },

  /**
   * Live-Content-Konfiguration.
   *
   * Aktualisieren Sie die Inhalte Ihrer Anwendung in Produktion,
   * ohne sie neu zu bauen oder neu zu deployen.
   */
  liveContent: {
    /**
     * Ob Inhaltsaktualisierungen zur Laufzeit aktiviert werden.
     * Standard: false
     */
    enabled: true,
  },

  /**
   * Analytics-Konfiguration.
   */
  analytics: {
    /**
     * Ob die Analytics-Erfassung aktiviert ist (Seitenaufrufe, Content-Expositionen, A/B-Ereignisse).
     * Erfordert, dass `@intlayer/analytics` installiert und `auth.clientId` für die Zuordnung gesetzt ist.
     * Standard: true
     */
    enabled: true,

    /**
     * Millisekunden zwischen automatischen gebündelten Übertragungen an das Backend.
     * Standard: 20000
     */
    flushInterval: 20000,

    /**
     * Anteil der zu erfassenden Sitzungen, von 0 (keine) bis 1 (alle).
     * Standard: 1
     */
    sampleRate: 1,
  },

  /**
   * KI-gestützte Übersetzungs- und Generierungseinstellungen.
   */
  ai: {
    /**
     * Zu verwendender KI-Anbieter.
     * Optionen: 'openai', 'anthropic', 'mistral', 'deepseek', 'gemini', 'ollama', 'openrouter', 'alibaba', 'fireworks', 'groq', 'huggingface', 'bedrock', 'googlevertex', 'togetherai', 'lmstudio', 'moonshotai'
     * Standard: 'openai'
     */
    provider: "openai",

    /**
     * Zu verwendendes Modell des ausgewählten Anbieters.
     */
    model: "gpt-5.6-terra",

    /**
     * API-Schlüssel des Anbieters.
     */
    apiKey: process.env.OPENAI_API_KEY,

    /**
     * Globaler Kontext, um die KI beim Generieren von Übersetzungen zu unterstützen.
     */
    applicationContext: "Dies ist eine Reisebuchungsanwendung.",

    /**
     * Basis-URL für die KI-API.
     */
    baseURL: "http://localhost:3000",

    /**
     * Datenserialisierung
     *
     * Optionen:
     * - "json": Standard, zuverlässig; verbraucht mehr Tokens.
     * - "toon": Weniger Tokens, weniger konsistent als JSON.
     *
     * Standard: "json"
     */
    dataSerialization: "json",
  },

  /**
   * Build- und Optimierungseinstellungen.
   */
  build: {
    /**
     * Modus der Build-Ausführung.
     * - "auto": Automatischer Build während des App-Builds.
     * - "manual": Erfordert einen expliziten Build-Befehl.
     * Standard: "auto"
     */
    mode: "auto",

    /**
     * Ob Änderungen überwacht und Wörterbücher während der Entwicklung neu erstellt werden sollen.
     * Standard: true in der Entwicklung
     */
    watch: true,

    /**
     * Befehl zum Formatieren der Inhaltsdateien, die Intlayer schreibt.
     */
    formatCommand: 'npx prettier --write "{{file}}"',

    /**
     * Ob das finale Bundle durch Entfernen ungenutzter Wörterbücher optimiert werden soll.
     * Standard: true in der Produktion
     */
    optimize: true,

    /**
     * Dictionarien minimieren, um die Bundle-Größe zu reduzieren.
     * Standard: false
     *
     * Note:
     * - Diese Option wird ignoriert, wenn `optimize` deaktiviert ist.
     * - Diese Option wird ignoriert, wenn `editor.enabled` auf true gesetzt ist.
     */
    minify: true,

    /**
     * Nicht verwendete Schlüssel in Dictionarien entfernen.
     * Standard: false
     *
     * Note:
     * - Diese Option wird ignoriert, wenn `optimize` deaktiviert ist.
     */
    purge: true,

    /**
     * Die locale-spezifischen Wörterbuch-Chunks nach der Code-Splitting-Grenze
     * gruppieren, die sie verwendet, damit eine verzögert geladene Seite ihren
     * Inhalt in einer Anfrage abruft.
     * Standard: true
     *
     * Hinweis:
     * - Gilt nur für Wörterbücher mit `importMode: 'dynamic'`.
     */
    chunkGrouping: true,

    /**
     * Ein Wörterbuch zusammen mit dem Chunk laden, der es verwendet, statt es
     * abzurufen, sobald dieser Chunk rendert. Leser rendern synchron statt zu
     * suspendieren, sodass beim Navigieren kein Ladezustand mehr aufblitzt.
     * Standard: true
     *
     * Hinweis:
     * - Es wird nur die aufgelöste Locale abgewartet, die Seite lädt also
     *   weiterhin nur die Sprache, die sie darstellt.
     */
    dictionariesPreload: true,

    /**
     * Gibt an, ob der Build TypeScript-Typen prüfen soll.
     * Standard: false
     */
    checkTypes: false,
  },

  /**
   * Logger-Konfiguration.
   */
  log: {
    /**
     * Logging-Level.
     * - "default": Standard-Logging.
     * - "verbose": Detailliertes Debug-Logging.
     * - "disabled": Kein Logging.
     * Standard: "default"
     */
    mode: "default",

    /**
     * Präfix für alle Log-Nachrichten.
     * Standard: "[intlayer]"
     */
    prefix: "[intlayer]",
  },

  /**
   * Systemkonfiguration (Erweiterte Anwendungsfälle)
   */
  system: {
    /**
     * Verzeichnisse des Codes, der optimiert und aus dem Inhalte extrahiert werden.
     * Fügen Sie Code-Ordner außerhalb des Projekts hinzu, etwa ein Design-System.
     * Standard: ["."]
     */
    codeDir: ["src", "../../packages/design-system/src"],

    /**
     * Muster, die von der Inhaltssuche und der Extraktion ausgeschlossen werden.
     * Das Setzen ersetzt die Standardliste.
     * Standard: ["**/node_modules/**", "**/dist/**", "**/.next/**", …]
     */
    excludedPath: ["**/node_modules/**", "**/dist/**", "**/*.stories.*"],

    /**
     * Formate der generierten Einstiegspunkte der Wörterbücher.
     * Standard: ["esm", "cjs"]
     */
    outputFormat: ["esm", "cjs"],

    /**
     * Verzeichnis zum Speichern lokalisierter Wörterbücher.
     */
    dictionariesDir: ".intlayer/dictionary",

    /**
     * Verzeichnis für die Modul-Augmentierung.
     */
    moduleAugmentationDir: ".intlayer/types",

    /**
     * Verzeichnis zum Speichern nicht zusammengeführter Wörterbücher.
     */
    unmergedDictionariesDir: ".intlayer/unmerged_dictionary",

    /**
     * Verzeichnis zum Speichern von Wörterbuchtypen.
     */
    typesDir: ".intlayer/types",

    /**
     * Verzeichnis, in dem die Hauptanwendungsdateien gespeichert sind.
     */
    mainDir: ".intlayer/main",

    /**
     * Verzeichnis, in dem die Konfigurationsdateien gespeichert sind.
     */
    configDir: ".intlayer/config",

    /**
     * Verzeichnis, in dem die Cache-Dateien gespeichert sind.
     */
    cacheDir: ".intlayer/cache",
  },

  /**
   * Compiler-Konfiguration (Erweiterte Anwendungsfälle)
   */
  compiler: {
    /**
     * Gibt an, ob der Compiler aktiviert sein soll.
     *
     * - false: Compiler deaktivieren.
     * - true: Compiler aktivieren.
     * - "build-only": Compiler während der Entwicklung überspringen, um Startzeiten zu beschleunigen.
     *
     * Standard: false
     */
    enabled: true,

    /**
     * Gibt an, ob die Komponenten nach der Transformation gespeichert werden sollen.
     *
     * - Wenn `true`, schreibt der Compiler die Komponentendatei auf die Festplatte um. Die Transformation ist also dauerhaft und der Compiler überspringt die Transformation für den nächsten Prozess. Auf diese Weise kann der Compiler die App transformieren und anschließend entfernt werden.
     *
     * - Wenn `false`, fügt der Compiler den `useIntlayer()` Funktionsaufruf nur in den Code der Build-Ausgabe ein und lässt die Basis-Code-Basis intakt. Die Transformation erfolgt nur im Speicher.
     */
    saveComponents: false,
  },

  /**
   * Zod-Schemas, nach Name.
   * - Validieren den Inhalt eines Wörterbuchs (sein Feld `schema`).
   * - Definieren die Tabellen von Intlayer Database (siehe `database`).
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
   * Intlayer Database: die Schemas, die zu Tabellen werden, und ihre Optionen.
   */
  database: {
    tables: {
      product: { indexes: [["price"]], autoFill: true, publicRead: true },
    },
  },

  /**
   * Feature-Flags, nach Schlüssel. Lesen Sie sie mit `useFlag` oder `getFlag`.
   */
  flags: {
    "new-checkout": { type: "boolean", default: false },
    "cta-copy": { type: "string", values: ["default", "urgent"] },
  },

  /**
   * Experimente auf den Flags: wer welchen Wert erhält,
   * und die Wörterbücher und Tabellen, die dem Flag folgen.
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
};

export default config;
```

## Konfigurationsreferenz

Die folgenden Abschnitte beschreiben die verschiedenen für Intlayer verfügbaren Konfigurationseinstellungen.

### Internationalisierungskonfiguration

Definiert Einstellungen zur Internationalisierung, einschließlich der verfügbaren Sprachen und der Standardsprache für die Anwendung.

| Feld              | Beschreibung                                                                                             | Typ        | Standard            | Beispiel             | Hinweis                                                                                                                                                                                                                                                                                                                      |
| ----------------- | -------------------------------------------------------------------------------------------------------- | ---------- | ------------------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `locales`         | Die Liste der unterstützten Sprachen in der Anwendung.                                                   | `string[]` | `[Locales.ENGLISH]` | `['en', 'fr', 'es']` |                                                                                                                                                                                                                                                                                                                              |
| `requiredLocales` | Die Liste der erforderlichen Sprachen in der Anwendung.                                                  | `string[]` | `[]`                | `[]`                 | • Wenn leer, sind alle Sprachen im `strict` Modus erforderlich.<br/>• Stellen Sie sicher, dass erforderliche Sprachen auch im `locales` Feld definiert sind.                                                                                                                                                                 |
| `strictMode`      | Gewährleistet eine starke Implementierung von internationalisierten Inhalten mittels TypeScript.         | `string`   | `'inclusive'`       |                      | • Wenn `"strict"`: Die `t`-Funktion erfordert, dass jede deklarierte Sprache definiert ist - wirft einen Fehler, wenn eine fehlt oder nicht deklariert ist.<br/>• Wenn `"inclusive"`: Warnt vor fehlenden Sprachen, akzeptiert aber vorhandene, nicht deklarierte.<br/>• Wenn `"loose"`: Akzeptiert jede vorhandene Sprache. |
| `defaultLocale`   | Die Standardsprache, die als Fallback verwendet wird, wenn die angeforderte Sprache nicht gefunden wird. | `string`   | `Locales.ENGLISH`   | `'en'`               | Wird verwendet, um die Sprache zu bestimmen, wenn keine in der URL, im Cookie oder im Header angegeben ist.                                                                                                                                                                                                                  |

### Auth-Konfiguration

Definiert die Zugangsdaten, die das Projekt mit der Intlayer-Plattform verbinden (Studio, Live Content, Intlayer Database, Feature-Flags, Analytics), und die URL der Anwendung.

| Feld             | Beschreibung                                                                                                                                                                        | Typ                               | Standard    | Beispiel                                                                                        | Hinweis                                                                                                                                                        |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ----------- | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `clientId`       | Erlaubt Intlayer-Paketen die Authentifizierung beim Backend mittels oAuth2. Um ein Zugriffstoken zu erhalten, gehen Sie zu [Intlayer Studio](https://studio.intlayer.org/projects). | `string` &#124; <br/> `undefined` | `undefined` |                                                                                                 | Geheim halten; in Umgebungsvariablen speichern.                                                                                                                |
| `clientSecret`   | Erlaubt Intlayer-Paketen die Authentifizierung beim Backend mittels oAuth2. Um ein Zugriffstoken zu erhalten, gehen Sie zu [Intlayer Studio](https://studio.intlayer.org/projects). | `string` &#124; <br/> `undefined` | `undefined` |                                                                                                 | Geheim halten; in Umgebungsvariablen speichern.                                                                                                                |
| `applicationURL` | Die URL der Anwendung.                                                                                                                                                              | `string`                          | `undefined` | `'http://localhost:3000'` <br/> `'https://example.com'` <br/> `process.env.INTLAYER_EDITOR_URL` | • Wird aus Sicherheitsgründen verwendet, um die Herkunft des Editors einzuschränken.<br/>• Wenn auf `'*'` gesetzt, ist der Editor von jeder Quelle zugänglich. |

### Editorkonfiguration

Definiert Einstellungen für den integrierten Editor, einschließlich Server-Port und Aktivierungsstatus.

| Feld      | Beschreibung                                                    | Typ       | Standard                  | Beispiel                                                                                        | Hinweis                                                                                                                                                                                                                                                                    |
| --------- | --------------------------------------------------------------- | --------- | ------------------------- | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled` | Gibt an, ob die Anwendung mit dem visuellen Editor interagiert. | `boolean` | `false`                   | `process.env.NODE_ENV !== 'production'`                                                         | • Wenn `false`, kann der Editor nicht mit der Anwendung interagieren.<br/>• Deaktivierung für bestimmte Umgebungen erhöht die Sicherheit.                                                                                                                                  |
| `port`    | Der vom visuellen Editor-Server verwendete Port.                | `number`  | `8000`                    |                                                                                                 |                                                                                                                                                                                                                                                                            |
| `url`     | Die URL des Editor-Servers.                                     | `string`  | `'http://localhost:8000'` | `'http://localhost:3000'` <br/> `'https://example.com'` <br/> `process.env.INTLAYER_EDITOR_URL` | • Wird verwendet, um die Quellen einzuschränken, die mit der Anwendung interagieren können.<br/>• Wenn auf `'*'` gesetzt, von jeder Quelle zugänglich.<br/>• Sollte festgelegt werden, wenn der Port geändert wird oder der Editor auf einer anderen Domain gehostet wird. |

### Studio-Konfiguration

Definiert, wo Intlayer Studio läuft und wie seine Wörterbücher mit den lokalen zusammengeführt werden.

| Feld                         | Beschreibung                                                                                         | Typ       | Standard                        | Beispiel                        | Hinweis                                                                                                           |
| ---------------------------- | ---------------------------------------------------------------------------------------------------- | --------- | ------------------------------- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `enabled`                    | Lädt die Wörterbücher von Studio beim Build.                                                         | `boolean` | `true`                          | `false`                         | Benötigt `auth.clientId` und `auth.clientSecret`.                                                                 |
| `url`                        | Die URL von Intlayer Studio.                                                                         | `string`  | `'https://studio.intlayer.org'` | `'https://studio.intlayer.org'` |                                                                                                                   |
| `backendURL`                 | Die URL des Backend-Servers.                                                                         | `string`  | `https://back.intlayer.org`     | `http://localhost:4000`         |                                                                                                                   |
| `dictionaryPriorityStrategy` | Strategie zur Priorisierung von Wörterbüchern, wenn sowohl lokale als auch entfernte vorhanden sind. | `string`  | `'local_first'`                 | `'distant_first'`               | • `'distant_first'`: Priorisiert entfernte vor lokalen.<br/>• `'local_first'`: Priorisiert lokale vor entfernten. |

### Live-Sync-Konfiguration

Live Content aktualisiert die Inhalte einer laufenden Anwendung, auch in Produktion, ohne Rebuild oder erneutes Deployment. Änderungen in Intlayer Studio oder im visuellen Editor erreichen geöffnete Seiten. Siehe [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/live-sync.md).

| Feld      | Beschreibung                                                                                            | Typ       | Standard                       | Beispiel                  | Hinweis                                                                                                                                                   |
| --------- | ------------------------------------------------------------------------------------------------------- | --------- | ------------------------------ | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled` | Aktualisiert geöffnete Seiten, wenn sich Inhalte in Studio, im visuellen Editor oder im Backend ändern. | `boolean` | `false`                        | `true`                    | • Ein Build ohne Live Content entfernt dessen Code aus dem Bundle.<br/>• Seiten lesen den Inhalt von `intlayer live`: hosten Sie es nah an der Anwendung. |
| `port`    | Der Port, auf dem `intlayer live` lauscht, wenn es ohne Ports gestartet wird (kein Proxy).              | `number`  | Port von `url`, sonst `4000`   | `4000`                    |                                                                                                                                                           |
| `url`     | Origin von `intlayer live`, ohne Pfad. Die Live-Routen liegen immer unter `/_intlayer`.                 | `string`  | `undefined` (Origin der Seite) | `'http://localhost:4000'` | • Im Proxy-Modus (`intlayer live 3000:4143`) nicht setzen.<br/>• Setzen, wenn `intlayer live` auf einem eigenen Port läuft, und für React Native.         |

### Analytics-Konfiguration (Analytics Configuration)

Definiert Einstellungen für Intlayer Analytics: die Erfassung, welche Inhalte Nutzern tatsächlich angezeigt werden (Seitenaufrufe, Content-Expositionen), und die Unterstützung von A/B-Tests für Inhalte.

Analytics ist Opt-out: Es ist standardmäßig aktiviert und beginnt zu erfassen, sobald das Paket [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/analytics.md) installiert **und** ein Projektschlüssel (`auth.clientId`) für die Zuordnung konfiguriert ist. Setzen Sie `analytics.enabled` auf `false`, oder installieren Sie das Paket nicht, und die gesamte Analytics-Integration wird aus Ihrem Anwendungs-Bundle per Dead-Code-Elimination entfernt.

- [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/analytics.md)

| Feld            | Beschreibung                                                                             | Typ       | Standard | Beispiel | Hinweis                                                                                                                                                                                |
| --------------- | ---------------------------------------------------------------------------------------- | --------- | -------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`       | Aktiviert die Analytics-Erfassung (Seitenaufrufe, Content-Expositionen, A/B-Ereignisse). | `boolean` | `true`   | `false`  | Erfordert, dass `@intlayer/analytics` installiert und `auth.clientId` für die Zuordnung gesetzt ist; andernfalls bleibt Analytics deaktiviert, selbst wenn `enabled` auf `true` steht. |
| `flushInterval` | Millisekunden zwischen automatischen gebündelten Übertragungen an das Backend.           | `number`  | `20000`  | `10000`  |                                                                                                                                                                                        |
| `sampleRate`    | Anteil der zu erfassenden Sitzungen, von `0` (keine) bis `1` (alle).                     | `number`  | `1`      | `0.5`    | Das Sampling ist pro Sitzung deterministisch, sodass eine erfasste Sitzung alle ihre Ereignisse meldet (keine unvollständigen Funnels).                                                |

### Routing-Konfiguration

Einstellungen, die das Routing-Verhalten steuern, einschließlich URL-Struktur, Sprachspeicherung und Middleware-Handhabung.

| Feld          | Beschreibung                                                                                                                                                                                                 | Typ                                                                                                                                                                                                          | Standard               | Beispiel                                                                                                                                                                                          | Hinweis                                                                                                                                                                                                                                                                                                                                                                        |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `mode`        | URL-Routing-Modus für die Sprachbehandlung.                                                                                                                                                                  | `'prefix-no-default'` &#124; <br/> `'prefix-all'` &#124; <br/> `'no-prefix'` &#124; <br/> `'search-params'`                                                                                                  | `'prefix-no-default'`  | `'prefix-no-default'`: `/dashboard` (en) oder `/fr/dashboard` (fr). `'prefix-all'`: `/en/dashboard`. `'no-prefix'`: Sprache wird anderweitig behandelt. `'search-params'`: `/dashboard?locale=fr` | Beeinflusst nicht das Cookie- oder Sprachspeicher-Management.                                                                                                                                                                                                                                                                                                                  |
| `enableProxy` | Aktiviert den Intlayer-Proxy für Locale-Routing (Middleware).                                                                                                                                                | `boolean` &#124; <br/> `undefined`                                                                                                                                                                           | `undefined` (auto)     | `true`                                                                                                                                                                                            | • Nicht gesetzt (auto): Dev- und Preview-Server ignorieren die in Cookies/Headern gespeicherte Locale als Weiterleitungsquelle; Präfixe, Persistenz und `Accept-Language`-Erkennung greifen weiterhin. In Produktion wie `true`.<br/>• `true`: volles Verhalten überall.<br/>• `false`: kein Locale-Routing. Bei Next.js wird die `intlayerProxy`-Middleware zum Durchreicher. |
| `storage`     | Konfiguration für die Speicherung der Sprache im Client.                                                                                                                                                     | `false` &#124; <br/> `'cookie'` &#124; <br/> `'localStorage'` &#124; <br/> `'sessionStorage'` &#124; <br/> `'header'` &#124; <br/> `CookiesAttributes` &#124; <br/> `StorageAttributes` &#124; <br/> `Array` | `['cookie', 'header']` | `'localStorage'` <br/> `[{ type: 'cookie', name: 'custom-locale', secure: true }]`                                                                                                                | Siehe Tabelle Speicheroptionen unten.                                                                                                                                                                                                                                                                                                                                          |
| `basePath`    | Der Basispfad für die Anwendungs-URLs.                                                                                                                                                                       | `string`                                                                                                                                                                                                     | `''`                   | `'/my-app'`                                                                                                                                                                                       | Wenn die App unter `https://example.com/my-app` erreichbar ist, ist basePath `'/my-app'` und URLs werden zu `https://example.com/my-app/en`.                                                                                                                                                                                                                                   |
| `rewrite`     | Benutzerdefinierte URL-Rewrite-Regeln, die den Standard-Routing-Modus für bestimmte Pfade überschreiben. Unterstützt dynamische `[param]` Parameter.                                                         | `Record<string, StrictModeLocaleMap<string>>`                                                                                                                                                                | `undefined`            | Siehe Beispiel unten                                                                                                                                                                              | • Rewrite-Regeln haben Vorrang vor `mode`.<br/>• Funktioniert mit Next.js und Vite.<br/>• `getLocalizedUrl()` wendet passende Regeln automatisch an.<br/>• Siehe [Benutzerdefinierte URL-Rewrites](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/custom_url_rewrites.md).                                                                                      |
| `domains`     | Verknüpft Sprachen mit Domain-Hostnamen für domainbasiertes Routing. Wenn festgelegt, verwenden URLs für eine Sprache diese Domain als Basis (absolute URL) und dem Pfad wird kein Sprachpräfix hinzugefügt. | `Partial<Record<Locale, string>>`                                                                                                                                                                            | `undefined`            | `{ zh: 'intlayer.zh', fr: 'intlayer.org' }`                                                                                                                                                       | • Protokoll ist standardmäßig `https://`, wenn es nicht im Hostnamen enthalten ist.<br/>• Die Domain selbst identifiziert die Sprache, daher wird kein `/zh/`-Präfix hinzugefügt.<br/>• `getLocalizedUrl('/', 'zh')` gibt `https://intlayer.zh/` zurück.                                                                                                                       |

**`rewrite` Beispiel**:

```typescript
routing: {
  mode: "prefix-no-default", // Fallback-Strategie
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

#### Speicheroptionen

| Wert               | Hinweis                                                                                                                                                                                                         | Beschreibung                                                                               |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `'cookie'`         | • Stellen Sie für die DSGVO-Konformität eine ordnungsgemäße Benutzereinwilligung sicher.<br/>• Anpassbar über `CookiesAttributes` (`{ type: 'cookie', name: 'custom-locale', secure: true, httpOnly: false }`). | Speichert die Sprache in Cookies - zugänglich sowohl auf Client- als auch auf Serverseite. |
| `'localStorage'`   | • Kein Ablauf, außer explizit gelöscht.<br/>• Der Intlayer-Proxy kann nicht darauf zugreifen.<br/>• Anpassbar über `StorageAttributes` (`{ type: 'localStorage', name: 'custom-locale' }`).                     | Speichert die Sprache im Browser ohne Ablauf - nur Clientseite.                            |
| `'sessionStorage'` | • Gelöscht, wenn Tab/Fenster geschlossen wird.<br/>• Der Intlayer-Proxy kann nicht darauf zugreifen.<br/>• Anpassbar über `StorageAttributes` (`{ type: 'sessionStorage', name: 'custom-locale' }`).            | Speichert die Sprache für die Dauer der Seitensitzung - nur Clientseite.                   |
| `'header'`         | • Nützlich für API-Aufrufe.<br/>• Clientseite kann nicht darauf zugreifen.<br/>• Anpassbar über `StorageAttributes` (`{ type: 'header', name: 'custom-locale' }`).                                              | Überträgt die Sprache über HTTP-Header - nur Serverseite.                                  |

#### Cookie-Attribute

Wenn Sie Cookie-Speicherung verwenden, können Sie zusätzliche Cookie-Attribute konfigurieren:

| Feld       | Beschreibung                                                                                                                         | Typ                                                   |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| `name`     | Cookie-Name. Standard: `'INTLAYER_LOCALE'`                                                                                           | `string`                                              |
| `domain`   | Cookie-Domain. Standard: `undefined`                                                                                                 | `string`                                              |
| `path`     | Cookie-Pfad. Standard: `undefined`                                                                                                   | `string`                                              |
| `secure`   | HTTPS erforderlich. Standard: `undefined`                                                                                            | `boolean`                                             |
| `httpOnly` | HTTP-only Flag. Standard: `undefined`                                                                                                | `boolean`                                             |
| `sameSite` | SameSite-Richtlinie.                                                                                                                 | `'strict'` &#124; <br/> `'lax'` &#124; <br/> `'none'` |
| `expires`  | Eine Zahl steht für Tage seit der Erstellung; ein Datum (oder ISO-Datumsstring) ist ein absolutes Ablaufdatum. Standard: `undefined` | `Date` &#124; <br/> `number` &#124; <br/> `string`    |
| `maxAge`   | Lebensdauer in Sekunden ab Erstellung. Hat Vorrang vor `expires`. Standard: `undefined`                                              | `number`                                              |

#### Sprachspeicher-Attribute

Bei Verwendung von localStorage oder sessionStorage:

| Feld   | Beschreibung                                          | Typ                                              |
| ------ | ----------------------------------------------------- | ------------------------------------------------ |
| `type` | Speichertyp.                                          | `'localStorage'` &#124; <br/> `'sessionStorage'` |
| `name` | Speicher-Schlüsselname. Standard: `'INTLAYER_LOCALE'` | `string`                                         |

#### Konfigurationsbeispiele

Hier sind einige gängige Konfigurationsbeispiele für die neue Routing-Struktur von v7:

**Basiskonfiguration (Standard)**:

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

**DSGVO-konforme Konfiguration**:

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

**Suchparameter-Modus**:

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

**Modus ohne Präfix mit benutzerdefiniertem Speicher**:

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

**Benutzerdefiniertes URL-Rewriting mit dynamischen Routen**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { nextjsRewrite } from "intlayer/routing";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default", // Fallback für nicht umgeschriebene Pfade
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

### Inhaltskonfiguration

`content` listet die Inhaltsregeln auf: wo Ihre `.content`-Dateien und Nachrichtendateien liegen, wohin der Compiler extrahierte Inhalte schreibt und wohin KI-Übersetzungen gehen. Ohne dieses Feld wird jede `.content.*`-Datei des Projekts gelesen.

```ts
content: [
  { code: "src/**/*.tsx", content: ({ fileName }) => `./${fileName}.content.ts` },
  { format: "next-intl" },
],
```

Unter [Inhaltsregeln](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md) finden Sie alle Felder, die Pfadvariablen, Formate und Rezepte.

### Systemkonfiguration

Pfade, die Intlayer liest und schreibt. Setzen Sie `codeDir`, wenn ein Teil Ihres Codes außerhalb des Projekts liegt, und `excludedPath`, um Ordner auszuschließen; die übrigen Felder sind intern und werden selten geändert.

| Field                     | Description                                                                               | Type                     | Default                                                                                                                                                                                                                      | Example                                    | Note                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ------------------------- | ----------------------------------------------------------------------------------------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `baseDir`                 | Das Basisverzeichnis für das Projekt.                                                     | `string`                 | `process.cwd()`                                                                                                                                                                                                              | `'/path/to/project'`                       | Wird verwendet, um alle Intlayer-bezogenen Verzeichnisse aufzulösen.                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `dictionariesDir`         | Der Verzeichnispfad zum Speichern von Lokalisierungswörterbüchern.                        | `string`                 | `'.intlayer/dictionary'`                                                                                                                                                                                                     |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `moduleAugmentationDir`   | Verzeichnis für Modul-Augmentation, das bessere IDE-Vorschläge und Typprüfung ermöglicht. | `string`                 | `'.intlayer/types'`                                                                                                                                                                                                          | `'intlayer-types'`                         | Stellen Sie sicher, dass dies in `tsconfig.json` enthalten ist.                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `unmergedDictionariesDir` | Das Verzeichnis zum Speichern von nicht zusammengeführten Wörterbüchern.                  | `string`                 | `'.intlayer/unmerged_dictionary'`                                                                                                                                                                                            |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `typesDir`                | Das Verzeichnis zum Speichern von Wörterbuchtypen.                                        | `string`                 | `'.intlayer/types'`                                                                                                                                                                                                          |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `mainDir`                 | Das Verzeichnis, in dem die Hauptanwendungsdateien gespeichert sind.                      | `string`                 | `'.intlayer/main'`                                                                                                                                                                                                           |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `configDir`               | Das Verzeichnis, in dem Konfigurationsdateien gespeichert sind.                           | `string`                 | `'.intlayer/config'`                                                                                                                                                                                                         |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `cacheDir`                | Das Verzeichnis, in dem Cache-Dateien gespeichert sind.                                   | `string`                 | `'.intlayer/cache'`                                                                                                                                                                                                          |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `remoteDictionariesDir`   | Das Verzeichnis, in dem die aus Studio geladenen Wörterbücher gespeichert werden.         | `string`                 | `'.intlayer/remote_dictionary'`                                                                                                                                                                                              |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `dynamicDictionariesDir`  | Das Verzeichnis der Wörterbücher pro Locale für `importMode: 'dynamic'`.                  | `string`                 | `'.intlayer/dynamic_dictionary'`                                                                                                                                                                                             |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `fetchDictionariesDir`    | Das Verzeichnis der Wörterbücher für `importMode: 'fetch'`.                               | `string`                 | `'.intlayer/fetch_dictionary'`                                                                                                                                                                                               |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `tempDir`                 | Das Verzeichnis für temporäre Dateien.                                                    | `string`                 | `'.intlayer/tmp'`                                                                                                                                                                                                            |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `flagsDir`                | Das Verzeichnis der aktuellen Feature-Flag-Werte (`flags.json`).                          | `string`                 | `'.intlayer/flag'`                                                                                                                                                                                                           |                                            | Bleibt bei einem sauberen Build erhalten: `flags.json` ist editierbar.                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `codeDir`                 | Verzeichnisse des Codes, der optimiert und aus dem Inhalte extrahiert werden.             | `string[]`               | `['.']`                                                                                                                                                                                                                      | `['src', '../../ui-library']`              | • Fügen Sie Code-Ordner außerhalb des Projekts hinzu, etwa ein Design-System.<br/>• Welche Komponenten extrahiert werden und wo, legt das `code` der Content-Regeln fest.                                                                                                                                                                                                                                                                                                                     |
| `excludedPath`            | Glob-Patterns, die von der Inhaltssuche und dem Code-Scan ausgeschlossen werden.          | `string[]`               | `['**/node_modules/**', '**/dist/**', '**/build/**', '**/out/**', '**/.intlayer/**', '**/.next/**', '**/.nuxt/**', '**/.output/**', '**/.svelte-kit/**', '**/.angular/**', '**/.astro/**', …, '**/*.test.*', '**/*.spec.*']` | `['**/node_modules/**', '**/*.stories.*']` | • Passende Dateien werden nicht als Inhalt gelesen, und weder der Compiler noch `intlayer extract` noch die VS-Code-Erweiterung extrahieren Inhalte daraus.<br/>• Wie in einer `.gitignore` gilt ein Name (`generated`) oder `**/generated/**` in jeder Tiefe, ein Pfad (`src/legacy/**`) ab dem Projektstamm.<br/>• Ein Ordner, den eine Inhaltsregel oder `codeDir` nennt, wird auch innerhalb eines ausgeschlossenen Ordners gelesen.<br/>• Wird es gesetzt, ersetzt es die Standardliste. |
| `outputFormat`            | Formate der generierten Einstiegspunkte der Wörterbücher.                                 | `('esm' &#124; 'cjs')[]` | `['esm', 'cjs']`                                                                                                                                                                                                             | `['esm']`                                  | Behalten Sie nur das Format, das Ihr Bundler liest, um weniger Dateien zu schreiben.                                                                                                                                                                                                                                                                                                                                                                                                          |

### Wörterbuchkonfiguration

Einstellungen für Wörterbuchoperationen und Inhaltsgenerierung. Die Ziele der KI-Übersetzungen werden über das Feld `fill` der [Inhaltsregeln](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md) festgelegt.

Diese Dictionary-Konfiguration dient zwei Hauptzwecken:

1. **Standardwerte**: Definieren Sie Standardwerte beim Erstellen von Content-Deklarationsdateien
2. **Fallback-Verhalten**: Stellen Sie Fallback-Werte bereit, wenn bestimmte Felder nicht definiert sind, sodass Sie das Verhalten des Wörterbuchbetriebs global definieren können

Weitere Informationen zu Content-Deklarationsdateien und wie Konfigurationswerte angewendet werden, finden Sie in der [Content-Datei-Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/content_file.md).

- [Content-Datei-Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/content_file.md)

| Feld                        | Beschreibung                                                                                                                                                                           | Typ                                                                                                      | Standard     | Beispiel                 | Hinweis                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ------------ | ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `description`               | Hilft dem Editor und Studio, den Zweck des Wörterbuchs zu verstehen. Wird auch als Kontext für die KI-gestützte Übersetzungsgenerierung verwendet.                                     | `string`                                                                                                 | `undefined`  | `'User profile section'` |                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `locale`                    | Transformiert das Wörterbuch in ein Pro-Sprache-Format. Jedes deklarierte Feld wird zu einem Übersetzungsknoten. Wenn nicht vorhanden, wird das Wörterbuch als mehrsprachig behandelt. | `LocalesValues`                                                                                          | `undefined`  | `'en'`                   | Verwenden Sie dies, wenn das Wörterbuch spezifisch für eine einzelne Sprache ist, anstatt Übersetzungen für mehrere zu enthalten.                                                                                                                                                                                                                                                                                                         |
| `contentAutoTransformation` | Transformiert Inhaltsstrings automatisch in typisierte Knoten (Markdown, HTML oder Insertion).                                                                                         | `boolean` &#124; <br/> `{ markdown?: boolean; html?: boolean; insertion?: boolean }`                     | `false`      | `true`                   | • Markdown : `### Title` → `md('### Title')`.<br/>• HTML : `<div>Title</div>` → `html('<div>Title</div>')`.<br/>• Insertion : `Hallo {{name}}` → `insert('Hallo {{name}}')`.                                                                                                                                                                                                                                                              |
| `location`                  | Gibt an, wo Wörterbuchdateien gespeichert werden und wie sie mit Studio synchronisiert werden.                                                                                         | `'local'` &#124; <br/> `'remote'` &#124; <br/> `'hybrid'` &#124; <br/> `'plugin'` &#124; <br/> `string`  | `'hybrid'`   | `'local'`                | • `'local'`: Nur lokal verwaltet.<br/>• `'remote'`: Nur remote verwaltet (Studio).<br/>• `'hybrid'`: Sowohl lokal als auch remote verwaltet.<br/>• `'plugin'` oder benutzerdefinierter String: Von einem Plugin oder einer benutzerdefinierten Quelle verwaltet.                                                                                                                                                                          |
| `importMode`                | Steuert, wie Wörterbücher importiert werden.                                                                                                                                           | `'static'` &#124; <br/> `'dynamic'` &#124; <br/> `'fetch'`                                               | `'static'`   | `'dynamic'`              | • `'static'`: Statisch importiert.<br/>• `'dynamic'`: Dynamisch mittels Suspense importiert.<br/>• `'fetch'`: zur Laufzeit von Live Content abgerufen; fällt bei einem Fehler auf `'dynamic'` zurück.<br/>• Erfordert `@intlayer/babel` und `@intlayer/swc` Plugins.<br/>• Schlüssel müssen statisch deklariert sein.<br/>• Wird ignoriert, wenn `optimize` deaktiviert ist.<br/>• Beeinflusst nicht `getIntlayer`, `getDictionary`, etc. |
| `format`                    | Das Standard-Nachrichtenformat für alle Wörterbücher im Projekt.                                                                                                                       | `'intlayer'` &#124; <br/> `'icu'` &#124; <br/> `'i18next'` &#124; <br/> `'vue-i18n'` &#124; <br/> `'po'` | `'intlayer'` | `'icu'`                  | • `'intlayer'`: Natives intlayer-Format.<br/>• `'icu'`: ICU-Nachrichtenformat.<br/>• `'i18next'`: i18next-Format.<br/>• `'vue-i18n'`: Vue I18n-Format.<br/>• `'po'`: GNU Gettext PO-Format.                                                                                                                                                                                                                                               |
| `priority`                  | Priorität des Wörterbuchs. Höhere Werte gewinnen beim Lösen von Konflikten zwischen Wörterbüchern.                                                                                     | `number`                                                                                                 | `undefined`  | `1`                      |                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `title`                     | Hilft bei der Identifizierung des Wörterbuchs im Editor und Studio.                                                                                                                    | `string`                                                                                                 | `undefined`  | `'User Profile'`         |                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `tags`                      | Kategorisiert Wörterbücher und bietet Kontext oder Anweisungen für den Editor und die KI.                                                                                              | `string[]`                                                                                               | `undefined`  | `['user', 'profile']`    |                                                                                                                                                                                                                                                                                                                                                                                                                                           |

### Logger-Konfiguration

Einstellungen zur Anpassung der Protokollausgabe (Logs) von Intlayer.

| Feld     | Beschreibung                         | Typ                                                            | Standard        | Beispiel           | Hinweis                                                                                                                    |
| -------- | ------------------------------------ | -------------------------------------------------------------- | --------------- | ------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `mode`   | Steuert den Modus des Loggers.       | `'default'` &#124; <br/> `'verbose'` &#124; <br/> `'disabled'` | `'default'`     | `'verbose'`        | • `'verbose'`: Protokolliert mehr Informationen für das Debugging.<br/>• `'disabled'`: Deaktiviert den Logger vollständig. |
| `prefix` | Das Präfix für Protokollnachrichten. | `string`                                                       | `'[intlayer] '` | `'[mein präfix] '` |                                                                                                                            |

### KI-Konfiguration

Einstellungen, die die KI-Funktionen von Intlayer steuern, einschließlich Anbieter, Modell und API-Schlüssel.

Diese Konfiguration ist optional, wenn Sie in [Intlayer Studio](https://studio.intlayer.org/projects) mit einem Zugangsschlüssel registriert sind. Intlayer verwaltet automatisch die effizienteste und kostengünstigste KI-Lösung für Ihre Bedürfnisse. Die Verwendung der Standardoptionen gewährleistet eine bessere langfristige Wartbarkeit, da Intlayer kontinuierlich aktualisiert wird, um die relevantesten Modelle zu verwenden.

Wenn Sie lieber Ihren eigenen API-Schlüssel oder ein bestimmtes Modell verwenden möchten, können Sie Ihre benutzerdefinierte KI-Konfiguration definieren.
Diese KI-Konfiguration wird global in Ihrer Intlayer-Umgebung verwendet. Die CLI-Befehle verwenden diese Einstellungen standardmäßig für Befehle wie `fill`, ebenso wie das SDK, der visuelle Editor und Studio. Sie können diese Standardwerte für spezifische Anwendungsfälle über Befehlsparameter überschreiben.

Intlayer unterstützt mehrere KI-Anbieter für maximale Flexibilität. Derzeit unterstützte Anbieter sind:

- **OpenAI** (Standard)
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

| Feld                 | Beschreibung                                                                                                                                     | Typ                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Standard    | Beispiel                                                      | Hinweis                                                                                                                                                                                                           |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `provider`           | Der für Intlayer KI-Funktionen zu verwendende Anbieter.                                                                                          | `'openai'` &#124; <br/> `'anthropic'` &#124; <br/> `'mistral'` &#124; <br/> `'deepseek'` &#124; <br/> `'gemini'` &#124; <br/> `'ollama'` &#124; <br/> `'openrouter'` &#124; <br/> `'alibaba'` &#124; <br/> `'fireworks'` &#124; <br/> `'groq'` &#124; <br/> `'huggingface'` &#124; <br/> `'bedrock'` &#124; <br/> `'googleaistudio'` &#124; <br/> `'googlevertex'` &#124; <br/> `'togetherai'` &#124; <br/> `'lmstudio'` &#124; <br/> `'moonshotai'` | `undefined` | `'anthropic'`                                                 | Verschiedene Anbieter erfordern unterschiedliche API-Schlüssel und haben unterschiedliche Preismodelle.                                                                                                           |
| `model`              | Das für die KI-Funktionen zu verwendende Modell.                                                                                                 | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Keines      | `'gpt-5.6-terra'`                                             | Das spezifische Modell variiert je nach Anbieter.                                                                                                                                                                 |
| `temperature`        | Steuert den Zufallsfaktor der KI-Antworten.                                                                                                      | `number`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Keines      | `0.1`                                                         | Höhere Temperatur = kreativer und weniger vorhersehbar.                                                                                                                                                           |
| `apiKey`             | Ihr API-Schlüssel für den ausgewählten Anbieter.                                                                                                 | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Keines      | `process.env.OPENAI_API_KEY`                                  | Geheim halten; in Umgebungsvariablen speichern.                                                                                                                                                                   |
| `applicationContext` | Zusätzlicher Kontext über Ihre Anwendung, um der KI zu helfen, genauere Übersetzungen zu generieren (Domain, Zielgruppe, Tonfall, Terminologie). | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Keines      | `'Mein Anwendungskontext'`                                    | Kann verwendet werden, um Regeln hinzuzufügen (z. B.: `"URLs dürfen nicht verändert werden"`).                                                                                                                    |
| `baseURL`            | Die Basis-URL für die KI-API.                                                                                                                    | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Keines      | `'https://api.openai.com/v1'` <br/> `'http://localhost:5000'` | Kann auf einen lokalen oder benutzerdefinierten KI-API-Endpunkt zeigen.                                                                                                                                           |
| `dataSerialization`  | Datenserialisierungsformat für die KI-Funktionen.                                                                                                | `'json'` &#124; <br/> `'toon'`                                                                                                                                                                                                                                                                                                                                                                                                                       | `undefined` | `'toon'`                                                      | • `'json'`: Standard, zuverlässig; verbraucht mehr Tokens.<br/>• `'toon'`: Weniger Tokens, weniger konsistent.<br/>• Zusätzliche Parameter werden an das Modell als Kontext übergeben (Abstraktionsaufwand etc.). |

### Build-Konfiguration

Einstellungen, die steuern, wie Intlayer die Internationalisierung Ihrer Anwendung optimiert und erstellt.

Die Build-Optionen gelten für die Plugins `@intlayer/babel` und `@intlayer/swc`.

> Im Entwicklungsmodus verwendet Intlayer statische Importe für Wörterbücher, um die Entwicklung zu vereinfachen.

> Bei der Optimierung ersetzt Intlayer Wörterbuch-Aufrufe, um das Chunking zu optimieren, sodass das finale Bundle nur die tatsächlich verwendeten Wörterbücher importiert.

| Feld                  | Beschreibung                                                                                                                                     | Typ                              | Standard                                                                                                                                                                          | Beispiel                                                                                                                                                                                                                                               | Hinweis                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mode`                | Steuert den Build-Modus.                                                                                                                         | `'auto'` &#124; <br/> `'manual'` | `'auto'`                                                                                                                                                                          | `'manual'`                                                                                                                                                                                                                                             | • `'auto'`: Build wird automatisch während des App-Builds ausgelöst.<br/>• `'manual'`: Wird nur ausgeführt, wenn der Build-Befehl explizit aufgerufen wird.<br/>• Kann verwendet werden, um Wörterbuch-Builds zu deaktivieren (z. B. um die Ausführung in Node.js-Umgebungen zu vermeiden).                                                                                                                                                                                                                                                                       |
| `optimize`            | Steuert, ob der Build optimiert werden soll.                                                                                                     | `boolean`                        | `undefined`                                                                                                                                                                       | `process.env.NODE_ENV === 'production'`                                                                                                                                                                                                                | • Wenn nicht definiert, wird die Optimierung beim Build des Frameworks (Vite/Next.js) ausgelöst.<br/>• `true` erzwingt die Optimierung auch im Dev-Modus.<br/>• `false` deaktiviert sie.<br/>• Wenn aktiv, ersetzt es Wörterbuch-Aufrufe zur Chunking-Optimierung.<br/>• Erfordert `@intlayer/babel` und `@intlayer/swc` Plugins.                                                                                                                                                                                                                                 |
| `minify`              | Dictionarien minimieren, um die Bundle-Größe zu reduzieren.                                                                                      | `boolean`                        | `false`                                                                                                                                                                           |                                                                                                                                                                                                                                                        | • Gibt an, ob das Bundle minimiert werden soll.<br/>• Standard: `true` in Produktion.<br/>• Diese Option wird ignoriert, wenn `optimize` deaktiviert ist.<br/>• Diese Option wird ignoriert, wenn `editor.enabled` auf true gesetzt ist.                                                                                                                                                                                                                                                                                                                          |
| `purge`               | Nicht verwendete Schlüssel in Dictionarien entfernen.                                                                                            | `boolean`                        | `false`                                                                                                                                                                           |                                                                                                                                                                                                                                                        | • Gibt an, ob das Bundle bereinigt werden soll.<br/>• Standard: `true` in Produktion.<br/>• Diese Option wird ignoriert, wenn `optimize` deaktiviert ist.                                                                                                                                                                                                                                                                                                                                                                                                         |
| `cache`               | Behält den Build-Cache zwischen Läufen auf der Festplatte (`.intlayer/cache`).                                                                   | `boolean`                        | `true`                                                                                                                                                                            | `false`                                                                                                                                                                                                                                                |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `checkTypes`          | Gibt an, ob der Build TypeScript-Typen prüfen und Fehler protokollieren soll.                                                                    | `boolean`                        | `false`                                                                                                                                                                           |                                                                                                                                                                                                                                                        | Kann den Build-Prozess verlangsamen.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `chunkGrouping`       | Gibt an, ob die locale-spezifischen Wörterbuch-Chunks nach der Code-Splitting-Grenze gruppiert werden sollen, die sie verwendet.                 | `boolean`                        | `true`                                                                                                                                                                            |                                                                                                                                                                                                                                                        | • Ohne Gruppierung stellt eine aus vielen Komponenten zusammengesetzte Seite eine Anfrage pro Wörterbuch.<br/>• Wörterbücher, die von mehreren Grenzen erreicht werden, wandern in einen gemeinsamen Chunk, sodass keine Seite den Inhalt einer anderen ausliefert.<br/>• Gilt nur für Wörterbücher mit `importMode: 'dynamic'`.<br/>• Gilt nur für den Client-Build und nur beim Bundling (nicht im Dev-Modus).                                                                                                                                                  |
| `dictionariesPreload` | Gibt an, ob ein Wörterbuch zusammen mit dem Chunk geladen werden soll, der es verwendet, statt abgerufen zu werden, sobald dieser Chunk rendert. | `boolean`                        | `true`                                                                                                                                                                            |                                                                                                                                                                                                                                                        | • Der generierte Einstiegspunkt wartet die Browsing-Locale auf oberster Ebene ab, sodass eine verzögert geladene Route erst als geladen gilt, wenn ihr Inhalt vorliegt.<br/>• Leser rendern synchron statt zu suspendieren, sodass beim Navigieren kein Ladezustand mehr aufblitzt.<br/>• Es wird nur die aufgelöste Locale abgewartet, die Seite lädt also nur die Sprache, die sie darstellt.<br/>• Gilt nur für Wörterbücher mit `importMode: 'dynamic'` im Client-Build.<br/>• Erfordert einen Bundler mit Unterstützung für Top-Level-Await (Vite, esbuild). |
| `traversePattern`     | Muster, die definieren, welche Dateien während der Optimierung durchlaufen werden sollen.                                                        | `string[]`                       | `['**/*.{tsx,ts,js,mjs,cjs,jsx,vue,svelte,svte}', '!**/node_modules/**', '!**/dist/**', '!**/.intlayer/**', '!**/*.config.*', '!**/*.test.*', '!**/*.spec.*', '!**/*.stories.*']` | `['src/**/*.{ts,tsx}', '../ui-library/**/*.{ts,tsx}', '!**/node_modules/**']`                                                                                                                                                                          | • Begrenzen Sie die Optimierung auf relevante Dateien, um die Build-Leistung zu verbessern.<br/>• Wird ignoriert, wenn `optimize` deaktiviert ist.<br/>• Verwendet Glob-Muster.                                                                                                                                                                                                                                                                                                                                                                                   |
| `watch`               | Gibt an, ob Intlayer auf Änderungen in Inhaltsdeklarationsdateien achten soll, um Wörterbücher neu zu erstellen.                                 | `boolean`                        | `true`                                                                                                                                                                            |                                                                                                                                                                                                                                                        |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `formatCommand`       | Befehl zum Formatieren von Inhaltsdateien, wenn Intlayer sie lokal schreibt.                                                                     | `string`                         | `undefined`                                                                                                                                                                       | `'npx oxfmt "{{file}}"'` (oxfmt), `'vp fmt "{{file}}"'` (Vite+), `'npx prettier --write "{{file}}" --log-level silent'` (Prettier), `'npx biome format "{{file}}" --write --log-level none'` (Biome), `'npx eslint --fix "{{file}}" --quiet'` (ESLint) | • `{{file}}` wird durch den Dateipfad ersetzt.<br/>• Wenn nicht definiert, erkennt Intlayer dies automatisch (testet Prettier, Biome, ESLint).                                                                                                                                                                                                                                                                                                                                                                                                                    |

### Compiler-Konfiguration

Einstellungen, die den Intlayer-Compiler steuern, der Wörterbücher direkt aus Ihren Komponenten extrahiert.
Wohin extrahierte Inhalte geschrieben werden, legen die [Inhaltsregeln](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md) fest (`code` und `content`), den Wörterbuchschlüssel ihr Feld `key`.

| Feld                    | Beschreibung                                                                                                                                                                       | Typ                                   | Standard    | Beispiel                  | Hinweis                                                                                                                                                                                                                                                                                                                      |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- | ----------- | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`               | Gibt an, ob der Compiler für die Extraktion von Wörterbüchern aktiviert sein soll.                                                                                                 | `boolean` &#124; <br/> `'build-only'` | `false`     | `'build-only'`            | `'build-only'` überspringt den Compiler während der Entwicklung, um Builds zu beschleunigen; wird nur bei Build-Befehlen ausgeführt.                                                                                                                                                                                         |
| `saveComponents`        | Gibt an, ob die Komponenten nach der Transformation gespeichert werden sollen.                                                                                                     | `boolean`                             | `false`     |                           | • Wenn `true`, schreibt der Compiler die Komponentendatei auf die Festplatte um. Die Transformation ist dauerhaft und der Compiler kann anschließend entfernt werden.<br/>• Wenn `false`, fügt der Compiler den `useIntlayer()` Funktionsaufruf nur in den Code der Build-Ausgabe ein und lässt die Basis-Code-Basis intakt. |
| `extractAttributes`     | Attribute, die auf jedem Element extrahiert werden, zusätzlich zu `title`, `description`, `placeholder`, `alt`, `aria-label` und `label`.                                          | `string[]`                            | `undefined` | `['subtitle', 'tooltip']` | • Gilt für React-, Vue- und Svelte-Komponenten.                                                                                                                                                                                                                                                                              |
| `extractComponentProps` | Extrahiert zusätzlich String-Props von Komponenten, die Fließtext enthalten (`<SettingsRow hint="Shown in the sidebar" />`).                                                       | `boolean`                             | `false`     | `true`                    | • Nur bei großgeschriebenen Elementen, für Werte aus zwei oder mehr Wörtern.<br/>• Bezeichner- und Style-Props werden nie extrahiert: `className`, `variant`, `href`, `*Id`, `data-*`, `on*`…                                                                                                                                |
| `cache`                 | Verwendet die Extraktion einer Komponente wieder, wenn sich seit dem letzten Build weder ihr Quellcode noch die Compiler-Konfiguration noch ihre Content-Deklaration geändert hat. | `boolean`                             | `true`      | `false`                   | • Die Ergebnisse werden in `.intlayer/cache/compiler` gespeichert.<br/>• Das Bearbeiten einer Komponente oder ihrer Content-Datei extrahiert nur diese Komponente erneut.                                                                                                                                                    |

### Benutzerdefinierte Schemata (Custom Schemas)

| Feld      | Beschreibung                                                                                                                                                                                          | Typ                         |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| `schemas` | Benannte Zod-Schemas. Hängen Sie eines über sein Feld `schema` an ein Wörterbuch, um den Inhalt jeder Locale zu validieren, oder listen Sie es in `database.tables` auf, um es zur Tabelle zu machen. | `Record<string, ZodSchema>` |

Dasselbe Schema validiert Wörterbücher und definiert die Felder einer Intlayer-Database-Tabelle, sodass Inhalte und Datensätze eine gemeinsame Quelle der Wahrheit haben. Siehe [Wörterbücher mit Schemas validieren](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/schema.md) und [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_database.md).

### Datenbank-Konfiguration

`database` macht aus Schemas Tabellen von [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_database.md): mehrsprachige Datensätze, die in Studio verwaltet und mit `@intlayer/db` gelesen und geschrieben werden. Jeder Schlüssel von `database.tables` ist der Name eines Schemas aus `schemas`. Führen Sie `npx intlayer config push` aus, um die Tabellen zu erstellen oder zu aktualisieren.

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

| Feld            | Beschreibung                                                                                        | Typ                                   | Standard            | Hinweis                                                                                            |
| --------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------- | ------------------- | -------------------------------------------------------------------------------------------------- |
| `tables`        | Zu erstellende Tabellen, nach dem Namen ihres Schemas in `schemas` benannt.                         | `Record<string, DatabaseTableConfig>` | `undefined`         | Siehe die Tabellenoptionen unten.                                                                  |
| `auth`          | Aussteller der Tokens der Endnutzer (`{ jwt: { jwksURL, issuer, audience } }`), für `owner`-Regeln. | `DatabaseAuthConfig`                  | `undefined`         | Mehrere Aussteller in einem Array, während Sie den Authentifizierungsanbieter wechseln.            |
| `migrationsDir` | Verzeichnis der Migrationsdateien, relativ zum Projektstamm.                                        | `string`                              | `'./db/migrations'` |                                                                                                    |
| `functions`     | Modul, das die Funktionen `query` und `mutation` exportiert, relativ zum Projektstamm.              | `string`                              | `undefined`         | Aufgerufen mit `functions.<name>()` aus `@intlayer/db`, sowohl auf dem Server als auch im Browser. |

Tabellenoptionen (`database.tables.<name>`):

| Feld         | Beschreibung                                                                                                             | Typ                                                            | Standard    |
| ------------ | ------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------- | ----------- |
| `indexes`    | Indizes der Tabelle.                                                                                                     | `(string[] &#124; { fields: string[] })[]`                     | `undefined` |
| `autoFill`   | Übersetzt die mehrsprachigen Felder nach jedem Schreibvorgang mit KI.                                                    | `boolean` &#124; <br/> `{ locales?, mode?, overwriteManual? }` | `false`     |
| `publicRead` | Erlaubt dem Browser, die Tabelle mit dem öffentlichen Token zu lesen. Die Objektform schränkt Datensätze und Felder ein. | `boolean` &#124; <br/> `{ where?, fields? }`                   | `false`     |
| `owner`      | Erlaubt Endnutzern, ihre eigenen Datensätze zu lesen und zu schreiben (`{ field, allow, writableFields? }`).             | `DatabaseOwnerConfig`                                          | `undefined` |
| `relations`  | Benannte Relationen, die `include` laden kann.                                                                           | `Record<string, { table?, field }>`                            | `undefined` |
| `variants`   | Datensatzvarianten (A/B-Tests, Kampagnen, Überschreibungen pro Mandant).                                                 | `boolean` &#124; <br/> `{ names?, objects? }`                  | `false`     |
| `tags`       | Tags, die die Tabelle in Studio gruppieren.                                                                              | `string[]`                                                     | `undefined` |

### Feature-Flags-Konfiguration

`flags` deklariert die [Feature-Flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/feature_flags.md) des Projekts, nach Schlüssel. Lesen Sie sie mit `useFlag` (`react-intlayer/flags`, …) oder `getFlag` (`intlayer/flags`) und schalten Sie sie in Studio ohne Rebuild um, wenn Live Content aktiv ist. Die aktuellen Werte liegen in `.intlayer/flag/flags.json`.

```ts
flags: {
  "new-checkout": { type: "boolean", default: false },
  "pricing-layout": { type: "string", values: ["grid", "list"] },
},
```

| Feld          | Beschreibung                                               | Typ                           | Standard                            |
| ------------- | ---------------------------------------------------------- | ----------------------------- | ----------------------------------- |
| `type`        | Typ des Werts.                                             | `'boolean'` &#124; `'string'` |                                     |
| `values`      | Erlaubte Werte eines String-Flags.                         | `string[]`                    | Erforderlich für `type: 'string'`   |
| `default`     | Wert, der geliefert wird, wenn nichts anderes einen setzt. | `boolean` &#124; `string`     | `false` oder der erste von `values` |
| `description` | Zweck des Flags, in Studio angezeigt.                      | `string`                      | `undefined`                         |

### Experimente-Konfiguration

`experiments` entscheidet pro Besucher, welcher Wert eines Flags geliefert wird und welcher Inhalt ihm folgt: Targeting, schrittweise Rollouts und [A/B-Tests](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/ab_testing.md). Regeln werden der Reihe nach geprüft; die erste zutreffende gewinnt.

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

| Feld           | Beschreibung                                                                                                                                                                     | Typ        |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| `flag`         | Schlüssel des Flags (`flags.<key>`), das das Experiment setzt.                                                                                                                   | `string`   |
| `dictionaries` | Wörterbücher, deren Variante dem Flag folgt. Ein String-Flag liefert die Variante, die wie sein Wert heißt, ein boolesches Flag bei `true` die Variante, die wie das Flag heißt. | `string[]` |
| `database`     | Datenbanktabellen, deren Datensatzvariante dem Flag folgt.                                                                                                                       | `string[]` |
| `rules`        | Regeln pro Besucher: `target` (eine Zielgruppe), `rollout` (ein stabiler Anteil der Besucher) oder `experiment` (Varianten, die in den Analytics verglichen werden).             | `Rule[]`   |
| `description`  | Zweck des Experiments.                                                                                                                                                           | `string`   |

Eine Zielgruppe (`when`) kann `locales`, `countries`, `urlPatterns` (`/blog/*`) und `devices` abgleichen. Eine `experiment`-Regel nimmt `arms` (`{ value, weight? }`, der erste ist die Kontrollgruppe) und eine `allocation` von 0 bis 100.

### Plugins

| Feld      | Beschreibung                                                                                                    | Typ                |
| --------- | --------------------------------------------------------------------------------------------------------------- | ------------------ |
| `plugins` | Plugins, die Wörterbücher aus einer anderen Quelle holen oder rund um den Intlayer-Build anderswohin schreiben. | `IntlayerPlugin[]` |

Ein Plugin verbindet Intlayer mit einem externen System, etwa einer Übersetzungsplattform. Um die Nachrichtendateien einer Bibliothek (JSON, PO, Lingui-Kataloge…) zu lesen oder zu schreiben, verwenden Sie stattdessen [Content-Regeln](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md): `content: { format: "next-intl" }` genügt einem Projekt. Die Plugins [`syncJSON`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/plugins/sync-json.md) und [`syncPO`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/plugins/sync-po.md) funktionieren weiterhin und behalten ihr v9-Verhalten.

## Häufig gestellte Fragen

<FAQ>

<Question title="Wo sollte die Datei intlayer.config.ts liegen?">

Im Stammverzeichnis Ihres Projekts, neben `package.json`. Intlayer akzeptiert auch `intlayer.config.js`, `intlayer.config.mjs`, `intlayer.config.cjs` und JSON, sodass die Datei zu dem Modulsystem passt, das Ihr Projekt verwendet.

</Question>
<Question title="Können mehrere Apps in einem Monorepo eine Konfiguration teilen?">

Ja. Legen Sie die gemeinsamen Einstellungen (Locales, KI-Anbieter…) in einer Datei ab und verweisen Sie im Feld `preset` jeder App darauf: `preset: "../../packages/i18n/intlayer.config.ts"`. Jede App deklariert nur, was abweicht, und ihre Werte haben Vorrang.

</Question>
<Question title="Wie viel trägt i18n zu meiner Bundle-Größe bei?">

Viel weniger als bei einem Namespace-basierten Setup, denn eine Seite lädt niemals einen Katalog herunter, den sie nicht rendert. Serverseitig gerendertes Markup löst seinen Inhalt auf dem Server auf, und der Build-Zeit-Compiler ersetzt `useIntlayer`-Aufrufe durch genau die Wörterbucheinträge, die eine Komponente verwendet, sodass ungenutzte Schlüssel und ungenutzte Sprachen entfernt werden. [Dynamische Wörterbücher](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/index.md) teilen den Rest pro Locale auf. Gemessen an den üblichen Alternativen reduziert Intlayer die Bundle- und Seitengröße um bis zu 50 %. Siehe [Bundle-Optimierung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/bundle_optimization.md) und den [Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/index.md).

- [Dynamische Wörterbücher](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/index.md)
- [Bundle-Optimierung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/bundle_optimization.md)
- [Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/index.md)

</Question>
<Question title="Kann ich von `i18next`, `next-intl` oder `react-i18next` migrieren, ohne meine Komponenten neu zu schreiben?">

Ja, und es gibt zwei Wege. Sie können die Inhalte schrittweise migrieren mit dem [i18next-Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_i18next_to_intlayer.md) oder dem [next-intl-Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_next-intl_to_intlayer.md). Oder Sie behalten Ihre aktuelle API vollständig bei: Die [Kompatibilitätsadapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/index.md) stellen genau dieselbe API wie `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` und `Lingui` bereit, aber aus Intlayer-Wörterbüchern bedient, sodass sich Importe ändern und der Komponentencode nicht.

- [i18next-Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_i18next_to_intlayer.md)
- [next-intl-Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_next-intl_to_intlayer.md)
- [Kompatibilitätsadapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/index.md)

</Question>
<Question title="Kann ich meine vorhandenen JSON-Übersetzungsdateien behalten?">

Ja. Eine [Content-Regel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md) liest sie dort, wo sie liegen: `content: { format: "next-intl" }` für `/messages/{locale}.json`, und ebenso für Kataloge von `i18next`, `react-intl`, `vue-i18n` oder `lingui` (JSON und PO). Die Dateien bleiben die Quelle der Wahrheit: vom Compiler extrahierte Inhalte und KI-Übersetzungen aus `fill` werden zurückgeschrieben. Mit [Dateien pro Locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/per_locale_file.md) können Sie außerdem `.content`-Dateien nach Sprache aufteilen.

- [Content-Regeln](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md)
- [Dateien pro Locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/per_locale_file.md)

</Question>
<Question title="Muss ich meine Inhalte Schlüssel für Schlüssel umziehen?">

Nein. Führen Sie `npx intlayer extract` aus; Intlayer liest Ihre Quelldateien, zieht die für den Nutzer sichtbaren Strings heraus und schreibt neben jede eine `.content`-Datei, sodass Sie ein Diff prüfen, statt Strings einzeln in einen Katalog zu kopieren. Siehe den [extract-Befehl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/extract.md).

- [extract-Befehl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/extract.md)

Für eine vollständig automatisierte Pipeline macht der [Intlayer-Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md) dasselbe zur Build-Zeit auf JSX-, TSX-, Vue- und Svelte-Quellcode und generiert die Wörterbücher bei jeder Änderung, sodass es keine von Hand zu pflegenden Schlüssel gibt. Er arbeitet mit statischer Analyse, sodass Strings, die nur zur Laufzeit existieren, unerreichbar bleiben, und er braucht einige Annotationen, um für den Nutzer sichtbaren Text von Anwendungslogik zu unterscheiden.

- [Intlayer-Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md)

</Question>
<Question title="Welches Editor- und KI-Agenten-Tooling ist verfügbar?">

Fünf Bausteine, alle optional:

- **[VS-Code-Erweiterung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md)**: von einem `useIntlayer`-Schlüssel zur Inhaltsdatei springen, die ihn deklariert, Inhalte aus einer Komponente extrahieren und build, fill, test, push und pull über die Befehlspalette oder einen eigenen Intlayer-Tab ausführen.
- **[LSP-Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/lsp.md)**: dieselbe Wahrnehmung in jedem Editor, der LSP spricht, mit „Gehe zu Definition“, „Alle Referenzen suchen“, Hover-Vorschauen eines übersetzten Werts, Autovervollständigung von Schlüsseln und Feldern sowie einer Warnung, wenn ein Schlüssel nirgends deklariert ist. Es löst außerdem `i18next`-, `react-i18next`-, `next-intl`- und `use-intl`-Aufrufe auf, was bei der Migration hilft.
- **[MCP-Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md)**: stellt die Intlayer-Dokumentation und -CLI für Cursor, VS Code, Claude Desktop, Claude Code und ChatGPT bereit, sodass ein Assistent aus der aktuellen Doku antwortet statt zu raten und Befehle wie `intlayer fill` selbst ausführen kann.
- **[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/agent_skills.md)**: fokussierte Skills wie `intlayer-config`, `intlayer-cli` und `intlayer-content` sowie eines pro Framework, die einem Agenten Ihr Routing-Setup und die Inhaltsknoten-Typen beibringen.
- **[ESLint-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/eslint.md)**: `no-raw-text` markiert fest kodierte Strings, mit weiteren Regeln für statische Wörterbuchschlüssel und ungenutzte Inhalte.

</Question>
<Question title="Wie füge ich meiner App eine neue Sprache hinzu?">

Fügen Sie die Locale zu `internationalization.locales` hinzu und führen Sie dann `npx intlayer fill` aus, um die vorhandenen Inhalte darin zu übersetzen. Die generierten Typen werden gleichzeitig aktualisiert, sodass jede Inhaltsdatei, der die neue Locale fehlt, zu einem Typfehler wird statt zu einem stillen Fallback.

</Question>
<Question title="Wie entferne ich das Locale-Präfix aus meinen URLs?">

Setzen Sie `routing.mode`. Die Voreinstellung `"prefix-no-default"` ergibt `/about` für die Standard-Locale und `/fr/about` für die anderen. `"prefix-all"` stellt jeder Locale ein Präfix voran. `"no-prefix"` hält die Locale vollständig aus dem Pfad heraus und löst sie aus einem Cookie, einem Header oder einer Domain auf. `"search-params"` legt sie als `/about?locale=fr` in den Query-String.

</Question>
<Question title="Kann ich jede Sprache von ihrer eigenen Domain ausliefern?">

Ja. `routing.domains` ordnet eine Locale einem Hostnamen zu, zum Beispiel `{ fr: 'example.fr', en: 'example.com' }`. Die Domain identifiziert die Locale, sodass dem Pfad kein Präfix hinzugefügt wird, und `getLocalizedUrl` gibt eine absolute URL auf der richtigen Domain zurück.

</Question>
<Question title="Wie wird die Sprache des Nutzers erkannt?">

Über `routing.storage`, das die zu lesenden Quellen der Reihe nach auflistet, typischerweise die URL, dann ein Cookie, dann den `Accept-Language`-Header. Eine ausdrückliche Wahl des Nutzers wird persistiert, sodass sie beim nächsten Besuch gewinnt.

</Question>
<Question title="Was macht routing.enableProxy?">

Es steuert den Locale-Routing-Proxy, die Middleware, die Präfixe und Weiterleitungen auflöst. Ohne gesetzten Wert läuft der Proxy, aber Entwicklungs- und Preview-Server ignorieren die gespeicherte Locale als Weiterleitungsquelle, was verhindert, in eine Sprache umgeleitet zu werden, die Sie nicht testen; die Produktion verhält sich, als wäre er `true`. Setzen Sie ihn auf `false`, um das Locale-Routing selbst zu übernehmen.

</Question>
<Question title="Was ist der Unterschied zwischen importMode static, dynamic und fetch?">

`"static"`, der Standard, importiert Wörterbücher statisch, sodass sie gebündelt und synchron gelesen werden. `"dynamic"` importiert sie über Suspense, sodass eine Locale nur heruntergeladen wird, wenn eine Komponente sie rendert, was bei großen Inhaltsmengen sinnvoll ist. `"fetch"` ruft sie zur Laufzeit von Live Content ab und fällt bei einem Fehler auf `"dynamic"` zurück. Siehe [Bundle-Optimierung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/bundle_optimization.md) und [dynamische Wörterbücher](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/index.md).

- [Bundle-Optimierung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/bundle_optimization.md)
- [dynamische Wörterbücher](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/index.md)

</Question>
<Question title="Wo lege ich den KI-Anbieter und den API-Schlüssel für die automatische Übersetzung fest?">

Entweder in der Konfigurationsdatei oder auf der Kommandozeile mit `--provider`, `--model` und `--api-key`. Der Schlüssel bleibt Ihrer: Die Übersetzungsaufrufe gehen von Ihrer Maschine oder Ihrem CI-Runner an den von Ihnen gewählten Anbieter, sodass nichts über einen Dritten geleitet wird. Siehe den [fill-Befehl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/fill.md).

- [fill-Befehl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/fill.md)

</Question>
<Question title="Muss ich den Dev-Server nach einer Änderung der Konfiguration neu starten?">

Normalerweise nicht. Der Intlayer-Watcher überwacht `intlayer.config.ts` selbst: Beim Speichern lädt er die Konfiguration neu und bereitet die Wörterbücher erneut vor, sodass das Hinzufügen einer Locale oder das Ändern eines Routing-Modus wie eine Inhaltsänderung erkannt wird. Die Konfiguration kann jedoch von den Systemen zwischengespeichert werden. Ein Neustart Ihrer App kann eine gute Lösung sein.

</Question>

</FAQ>
