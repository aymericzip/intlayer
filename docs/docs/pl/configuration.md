---
createdAt: 2024-08-13
updatedAt: 2026-12-20
priority: 8
title: "Konfiguracja Intlayer (intlayer.config.ts)"
description: Dowiedz się, jak skonfigurować Intlayer dla swojej aplikacji. Zrozum różne ustawienia i opcje dostępne do dostosowania Intlayer do Twoich potrzeb.
keywords:
  - konfiguracja
  - ustawienia
  - dostosowywanie
  - Intlayer
  - opcje
slugs:
  - doc
  - concept
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "Przenieść `codeDir`, `excludedPath` i `outputFormat` do `system`, zmienić nazwę `liveSync` na `liveContent`. `excludedPath` domyślnie pomija `out` i inne wyniki buildu, odczytuje nazwy jak `.gitignore` i dotyczy także ekstrakcji. Udokumentować `flags`, `experiments` i `database`"
  - version: 10.0.0
    date: 2026-12-19
    changes: "Zastąpić `content.contentDir`, `content.fileExtensions`, `compiler.output`, `compiler.noMetadata`, `compiler.dictionaryKeyPrefix`, `dictionary.fill` i wtyczki synchronizacji regułami treści. `codeDir` i `excludedPath` trafiają do `system`, a `watch` i `formatCommand` do `build`"
  - version: 10.0.0
    date: 2026-12-19
    changes: "`editor` został podzielony na `auth`, `editor`, `studio` i `liveContent`: dane uwierzytelniające i `applicationURL` trafiają do `auth`, `cmsURL` i `backendURL` do `studio`, pola `liveSync*` do `liveContent`, a `editorURL` staje się `editor.url`. Uruchom `npx intlayer config migrate`, aby zaktualizować plik konfiguracyjny"
  - version: 10.0.0
    date: 2026-12-17
    changes: "`liveSyncURL` jest opcjonalny i przyjmuje tylko origin: trasy live są pod `/_intlayer`, na origin strony, gdy nie jest ustawiony. `liveSyncPort` domyślnie jest portem `liveSyncURL`"
  - version: 9.11.0
    date: 2026-12-08
    changes: "Domyślne wykluczenie plików test i spec w `excludedPath`"
  - version: 9.10.0
    date: 2026-12-04
    changes: "Dodano pole `preset` do dziedziczenia plików konfiguracyjnych"
  - version: 9.9.7
    date: 2026-12-02
    changes: "Domyślne wyodrębnianie `description`; dodano opcje `compiler.extractAttributes`, `compiler.extractComponentProps` i `compiler.cache`"
  - version: 9.3.3
    date: 2026-08-22
    changes: "Domyślne włączenie analityki, gdy zainstalowano `@intlayer/analytics`"
  - version: 9.1.3
    date: 2026-08-06
    changes: "Uczynienie `routing.enableProxy` trójstanowym: nieustawione (auto), `true`, `false`"
  - version: 9.0.0
    date: 2026-07-11
    changes: "Dodano konfigurację `analytics`"
  - version: 9.0.0
    date: 2026-06-24
    changes: "Add `enableProxy` option to the routing configuration"
  - version: 8.10.0
    date: 2026-06-17
    changes: "Dodano opcję `format` do konfiguracji słownika"
  - version: 8.9.4
    date: 2026-05-12
    changes: "Dodano obsługę dostawcy LM Studio"
  - version: 8.7.0
    date: 2026-04-08
    changes: "Dodano opcje `prune` i `minify` do konfiguracji budowania"
  - version: 8.7.0
    date: 2026-04-03
    changes: "Dodano opcję `currentDomain`"
  - version: 8.4.0
    date: 2026-03-20
    changes: "Dodano obsługę zapisu obiektowego na poziomie lokali dla 'compiler.output' i 'dictionary.fill'"
  - version: 8.3.0
    date: 2026-03-11
    changes: "Przeniesiono 'baseDir' z konfiguracji 'content' do konfiguracji 'system'"
  - version: 8.2.0
    date: 2026-03-09
    changes: "Zaktualizowano opcje kompilatora, dodano obsługę 'output' i 'noMetadata'"
  - version: 8.1.7
    date: 2026-02-25
    changes: "Zaktualizowano opcje kompilatora"
  - version: 8.1.5
    date: 2026-02-23
    changes: "Dodano opcję kompilatora 'build-only' i prefiks klucza słownika"
  - version: 8.0.6
    date: 2026-02-12
    changes: "Dodano obsługę dostawców Open Router, Alibaba, Amazon, Google Vertex Bedrock, Fireworks, Groq, Hugging Face i Together AI"
  - version: 8.0.5
    date: 2026-02-06
    changes: "Dodano `dataSerialization` do konfiguracji AI"
  - version: 8.0.0
    date: 2026-01-24
    changes: "Zmiana nazwy trybu importu `live` na `fetch`, aby lepiej opisać mechanizm."
  - version: 8.0.0
    date: 2026-01-22
    changes: "Przeniesiono konfigurację budowania `importMode` do konfiguracji `dictionary`."
  - version: 8.0.0
    date: 2026-01-22
    changes: "Dodano opcję `rewrite` do konfiguracji routingu"
  - version: 8.0.0
    date: 2026-01-18
    changes: "Oddzielono konfigurację systemową od konfiguracji treści. Przeniesiono ścieżki wewnętrzne do właściwości `system`. Dodano `codeDir`, aby oddzielić pliki treści od przekształceń kodu."
  - version: 8.0.0
    date: 2026-01-18
    changes: "Dodano opcje słownika `location` i `schema`"
  - version: 7.5.1
    date: 2026-01-10
    changes: "Dodano obsługę formatów plików JSON5 i JSONC"
  - version: 7.5.0
    date: 2025-12-17
    changes: "Dodano opcję `buildMode`"
  - version: 7.0.0
    date: 2025-10-25
    changes: "Dodano konfigurację `dictionary`"
  - version: 7.0.0
    date: 2025-10-21
    changes: "Zastąpiono `middleware` przez konfigurację `routing`"
  - version: 7.0.0
    date: 2025-10-12
    changes: "Dodano opcję `formatCommand`"
  - version: 6.2.0
    date: 2025-10-12
    changes: "Zaktualizowano opcję `excludedPath`"
  - version: 6.0.2
    date: 2025-09-23
    changes: "Dodano opcję `outputFormat`"
  - version: 6.0.0
    date: 2025-09-21
    changes: "Usunięto pola `dictionaryOutput` i `i18nextResourcesDir`"
  - version: 6.0.0
    date: 2025-09-16
    changes: "Dodano tryb importu `live`"
  - version: 6.0.0
    date: 2025-09-04
    changes: "Zastąpiono pole `hotReload` przez `liveSync` oraz dodano pola `liveSyncPort`, `liveSyncURL`"
  - version: 5.6.1
    date: 2025-07-25
    changes: "Zastąpiono `activateDynamicImport` przez opcję `importMode`"
  - version: 5.6.0
    date: 2025-07-13
    changes: "Zmieniono domyślny `contentDir` z `['src']` na `['.']`"
  - version: 5.5.11
    date: 2025-06-29
    changes: "Dodano komendy `docs`"
author: aymericzip
---

# Konfiguracja

## Przegląd

Pliki konfiguracyjne Intlayer pozwalają na dostosowanie różnych aspektów wtyczki, takich jak internacjonalizacja (i18n), middleware i zarządzanie treścią. Ten dokument zawiera szczegółowy opis każdej właściwości w konfiguracji.

## Spis treści

<TOC/>

## Obsługa plików konfiguracyjnych

Intlayer akceptuje formaty plików konfiguracyjnych JSON, JS, MJS i TS:

- `intlayer.config.ts`
- `intlayer.config.js`
- `intlayer.config.json`
- `intlayer.config.json5`
- `intlayer.config.jsonc`
- `intlayer.config.cjs`
- `intlayer.config.mjs`
- `.intlayerrc`

## Przykładowy plik konfiguracyjny

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";
import { nextjsRewrite } from "intlayer/routing";
import { z } from "zod";

/**
 * Przykład pliku konfiguracyjnego Intlayer pokazujący wszystkie dostępne opcje.
 */
const config: IntlayerConfig = {
  /**
   * Tworzy konfigurację na bazie innego pliku konfiguracyjnego Intlayer.
   * Ścieżki są rozwiązywane względem pliku, który je deklaruje
   */
  preset: "../../packages/i18n/intlayer.config.ts",
  /**
   * Konfiguracja ustawień internacjonalizacji.
   */
  internationalization: {
    /**
     * Lista obsługiwanych lokali w aplikacji.
     * Domyślnie: [Locales.ENGLISH]
     */
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],

    /**
     * Lista wymaganych lokali, które muszą być zdefiniowane w każdym słowniku.
     * Jeśli pusta, wszystkie locale są wymagane w trybie `strict`.
     * Domyślnie: []
     */
    requiredLocales: [Locales.ENGLISH],

    /**
     * Poziom rygoru dla treści zinternacjonalizowanej.
     * - "strict": Błąd, jeśli brakuje zadeklarowanych lokali lub używane są niezadeklarowane locale.
     * - "inclusive": Ostrzeżenia, jeśli brakuje zadeklarowanych lokali.
     * - "loose": Akceptuje każde istniejące locale.
     * Domyślnie: "inclusive"
     */
    strictMode: "inclusive",

    /**
     * Domyślne locale używane jako zapasowe, gdy żądane locale nie zostanie znalezione.
     * Domyślnie: Locales.ENGLISH
     */
    defaultLocale: Locales.ENGLISH,
  },

  /**
   * Ustawienia kontrolujące operacje na słownikach i zachowanie zapasowe.
   */
  dictionary: {
    /**
     * Kontroluje sposób importowania słowników.
     * - "static": Importowane statycznie w czasie budowania.
     * - "dynamic": Importowane dynamicznie za pomocą Suspense.
     * - "fetch": Pobierane w czasie działania z Live Content.
     * Domyślnie: "static"
     */
    importMode: "static",

    /**
     * Domyślny format komunikatów słowników.
     * - "intlayer": natywny format Intlayer.
     * - "icu": format komunikatów ICU (next-intl, react-intl…).
     * - "i18next": format interpolacji i18next.
     * - "vue-i18n": format vue-i18n.
     * - "po": format GNU gettext.
     * Domyślnie: "intlayer"
     */
    format: "intlayer",

    /**
     * Fizyczna lokalizacja plików słowników.
     * - "local": Przechowywane w lokalnym systemie plików.
     * - "remote": Przechowywane w Intlayer Studio.
     * - "hybrid": Przechowywane zarówno lokalnie, jak i w Intlayer Studio.
     * - "plugin" (lub dowolny ciąg znaków): Dostarczane przez wtyczkę lub niestandardowe źródło.
     * Domyślnie: "local"
     */
    location: "local",

    /**
     * Czy automatycznie przekształcać treść (np. Markdown do HTML).
     * Domyślnie: false
     */
    contentAutoTransformation: false,
  },

  /**
   * Konfiguracja routingu i middleware.
   */
  routing: {
    /**
     * Strategia routingu lokali.
     * - "prefix-no-default": Prefiks dla wszystkich języków z wyjątkiem domyślnego (np. /dashboard, /fr/dashboard).
     * - "prefix-all": Prefiks dla wszystkich języków (np. /en/dashboard, /fr/dashboard).
     * - "no-prefix": Locale nie jest widoczne w adresie URL.
     * - "search-params": Użycie ?locale=...
     * Domyślnie: "prefix-no-default"
     */
    mode: "prefix-no-default",

    /**
     * Włącza proxy routingu lokalizacji Intlayer (middleware).
     * Obsługuje wykrywanie lokalizacji, przekierowania i przepisywanie w dev, preview i SSR.
     * - nieustawione (auto): serwery dev i preview utrzymują routing sterowany adresem URL,
     *   ignorując lokalizację zapisaną w ciasteczkach i nagłówkach. Prefiksy nadal są
     *   rozwiązywane, lokalizacja nadal jest zapisywana, a wykrywanie Accept-Language
     *   nadal działa. W produkcji zachowuje się jak `true`.
     * - true: pełne zachowanie w każdym środowisku.
     * - false: brak routingu lokalizacji.
     * Domyślnie: undefined (auto)
     */
    enableProxy: undefined,

    /**
     * Miejsce przechowywania locale wybranego przez użytkownika.
     * Opcje: 'cookie', 'localStorage', 'sessionStorage', 'header' lub ich tablica.
     * Domyślnie: ['cookie', 'header']
     */
    storage: ["cookie", "header"],

    /**
     * Bazowa ścieżka dla adresów URL aplikacji.
     * Domyślnie: ""
     */
    basePath: "",

    /**
     * Własne reguły przepisywania URL dla określonych ścieżek zlokalizowanych.
     */
    rewrite: nextjsRewrite({
      "/[locale]/about": {
        en: "/[locale]/about",
        fr: "/[locale]/a-propos",
      },
    }),

    /**
     * Mapuje locale na nazwy hostów domen dla routingu opartego na domenach.
     * Adresy URL dla tych lokali będą absolutne (np. https://intlayer.cn/).
     * Domena implikuje locale, więc do ścieżki nie jest dodawany żaden prefiks locale.
     * Domyślnie: undefined
     */
    domains: {
      en: "intlayer.org",
      zh: "intlayer.cn",
    },
  },

  /**
   * Gdzie jest treść: pliki `.content`, pliki komunikatów biblioteki,
   * cele ekstrakcji i cele tłumaczeń AI.
   * Domyślnie: wszystkie pliki `.content.*` projektu.
   */
  content: [
    {
      // Treść wyodrębniona z komponentów trafia obok nich
      code: "src/**/*.tsx",
      content: ({ fileName }) => `./${fileName}.content.ts`,
    },
    {
      // Pliki komunikatów istniejącej biblioteki
      format: "next-intl",
      content: ({ locale }) => `/messages/${locale}.json`,
      key: "common",
    },
  ],

  /**
   * Dane uwierzytelniające łączące projekt z platformą Intlayer.
   */
  auth: {
    /**
     * Klucz dostępu projektu z Intlayer Studio.
     */
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,

    /**
     * URL Twojej aplikacji do walidacji źródła.
     * Domyślnie: ""
     */
    applicationURL: "http://localhost:3000",
  },

  /**
   * Konfiguracja edytora wizualnego.
   */
  editor: {
    /**
     * Czy edytor wizualny jest włączony.
     * Domyślnie: false
     */
    enabled: true,

    /**
     * Port lokalnego serwera edytora.
     * Domyślnie: 8000
     */
    port: 8000,

    /**
     * Publiczny URL edytora.
     * Domyślnie: "http://localhost:8000"
     */
    url: "http://localhost:8000",
  },

  /**
   * Konfiguracja Intlayer Studio.
   */
  studio: {
    /**
     * Ładuje słowniki Intlayer Studio podczas buildu.
     * Domyślnie: true
     */
    enabled: true,

    /**
     * URL Intlayer Studio.
     * Domyślnie: "https://studio.intlayer.org"
     */
    url: "https://studio.intlayer.org",

    /**
     * URL serwera API backendu.
     * Domyślnie: "https://back.intlayer.org"
     */
    backendURL: "https://back.intlayer.org",

    /**
     * Która strona wygrywa, gdy słownik istnieje lokalnie i w Studio.
     * Domyślnie: "local_first"
     */
    dictionaryPriorityStrategy: "local_first",
  },

  /**
   * Konfiguracja Live Content.
   *
   * Aktualizuj treści aplikacji na produkcji
   * bez przebudowy i ponownego wdrożenia.
   */
  liveContent: {
    /**
     * Czy włączyć aktualizacje treści w czasie działania.
     * Domyślnie: false
     */
    enabled: true,
  },

  /**
   * Konfiguracja analityki (analytics).
   */
  analytics: {
    /**
     * Czy zbieranie danych analitycznych jest włączone (odsłony strony, ekspozycje treści, zdarzenia A/B).
     * Wymaga zainstalowanego pakietu `@intlayer/analytics` oraz ustawienia `auth.clientId` na potrzeby atrybucji.
     * Domyślnie: true
     */
    enabled: true,

    /**
     * Milisekundy między automatycznymi zbiorczymi wysyłkami do backendu.
     * Domyślnie: 20000
     */
    flushInterval: 20000,

    /**
     * Ułamek sesji do rejestrowania, od 0 (brak) do 1 (wszystkie).
     * Domyślnie: 1
     */
    sampleRate: 1,
  },

  /**
   * Ustawienia tłumaczenia i generowania opartego na AI.
   */
  ai: {
    /**
     * Wybrany dostawca AI.
     * Opcje: 'openai', 'anthropic', 'mistral', 'deepseek', 'gemini', 'ollama', 'openrouter', 'alibaba', 'fireworks', 'groq', 'huggingface', 'bedrock', 'googlevertex', 'togetherai', 'lmstudio', 'moonshotai'
     * Domyślnie: 'openai'
     */
    provider: "openai",

    /**
     * Model dostawcy do użycia.
     */
    model: "gpt-5.6-terra",

    /**
     * Klucz API dostawcy.
     */
    apiKey: process.env.OPENAI_API_KEY,

    /**
     * Globalny kontekst ułatwiający AI generowanie tłumaczeń.
     */
    applicationContext: "To jest aplikacja do rezerwacji podróży.",

    /**
     * Bazowy URL dla API AI.
     */
    baseURL: "http://localhost:3000",

    /**
     * Serializacja danych (Data Serialization)
     *
     * Opcje:
     * - "json": domyślnie, niezawodna; zużywa więcej tokenów.
     * - "toon": szybciej, mniej tokenów, mniej spójna niż JSON.
     *
     * Domyślnie: "json"
     */
    dataSerialization: "json",
  },

  /**
   * Ustawienia budowania i optymalizacji.
   */
  build: {
    /**
     * Tryb wykonywania budowania.
     * - "auto": Automatyczne budowanie podczas budowania (build time) aplikacji.
     * - "manual": Wymaga jawnego polecenia budowania.
     * Domyślnie: "auto"
     */
    mode: "auto",

    /**
     * Czy śledzić zmiany i regenerować słowniki podczas deweloperki.
     * Domyślnie: true w trybie deweloperskim
     */
    watch: true,

    /**
     * Polecenie formatujące pliki treści zapisywane przez Intlayer.
     */
    formatCommand: 'npx prettier --write "{{file}}"',

    /**
     * Czy optymalizować wynikowy pakiet poprzez usuwanie nieużywanych słowników.
     * Domyślnie: true w środowisku produkcyjnym
     */
    optimize: true,

    /**
     * Minimalizuj słowniki, aby zmniejszyć rozmiar bundle'a.
     * Domyślnie: false
     *
     * Uwaga:
     * - Ta opcja zostanie zignorowana, jeśli `optimize` jest wyłączone.
     * - Ta opcja zostanie zignorowana, jeśli `editor.enabled` jest ustawione na true.
     */
    minify: true,

    /**
     * Usuń nieużywane klucze w słownikach.
     * Domyślnie: false
     *
     * Uwaga:
     * - Ta opcja zostanie zignorowana, jeśli `optimize` jest wyłączone.
     */
    purge: true,

    /**
     * Grupuj fragmenty słownika dla poszczególnych języków według granicy podziału
     * kodu, która ich używa, aby leniwie ładowana strona pobierała swoją treść w
     * jednym żądaniu.
     * Domyślnie: true
     *
     * Uwaga:
     * - Dotyczy tylko słowników używających `importMode: 'dynamic'`.
     */
    chunkGrouping: true,

    /**
     * Ładuj słownik razem z fragmentem, który go używa, zamiast pobierać go po
     * wyrenderowaniu tego fragmentu. Odczyty renderują się synchronicznie zamiast
     * zawieszać, więc nawigacja nie miga już stanem ładowania.
     * Domyślnie: true
     *
     * Uwaga:
     * - Oczekiwany jest tylko rozwiązany język, więc strona pobiera wyłącznie
     *   język, który wyświetla.
     */
    dictionariesPreload: true,

    /**
     * Czy przeprowadzać sprawdzanie typów TypeScript podczas budowania (build time).
     * Domyślnie: false
     */
    checkTypes: false,
  },

  /**
   * Konfiguracja loggera.
   */
  log: {
    /**
     * Tryb logowania.
     * - "default": Standardowe logowanie.
     * - "verbose": Szczegółowe logowanie do debugowania.
     * - "disabled": Wyłącz logowanie.
     * Domyślnie: "default"
     */
    mode: "default",

    /**
     * Prefiks dla wszystkich wiadomości w logach.
     * Domyślnie: "[intlayer]"
     */
    prefix: "[intlayer]",
  },

  /**
   * Konfiguracja systemowa (do zaawansowanych zastosowań)
   */
  system: {
    /**
     * Katalogi kodu do optymalizacji i ekstrakcji treści.
     * Dodaj foldery z kodem spoza projektu, na przykład design system.
     * Domyślnie: ["."]
     */
    codeDir: ["src", "../../packages/design-system/src"],

    /**
     * Wzorce pomijane przy wyszukiwaniu treści i ekstrakcji.
     * Ustawienie zastępuje listę domyślną.
     * Domyślnie: ["**/node_modules/**", "**/dist/**", "**/.next/**", …]
     */
    excludedPath: ["**/node_modules/**", "**/dist/**", "**/*.stories.*"],

    /**
     * Formaty generowanych punktów wejścia słowników.
     * Domyślnie: ["esm", "cjs"]
     */
    outputFormat: ["esm", "cjs"],

    /**
     * Katalog, w którym przechowywane są zlokalizowane słowniki.
     */
    dictionariesDir: ".intlayer/dictionary",

    /**
     * Katalog dla module augmentation.
     */
    moduleAugmentationDir: ".intlayer/types",

    /**
     * Katalog dla niepołączonych słowników.
     */
    unmergedDictionariesDir: ".intlayer/unmerged_dictionary",

    /**
     * Katalog typów słowników.
     */
    typesDir: ".intlayer/types",

    /**
     * Katalog głównych plików aplikacji.
     */
    mainDir: ".intlayer/main",

    /**
     * Katalog skompilowanych plików konfiguracyjnych.
     */
    configDir: ".intlayer/config",

    /**
     * Katalog plików cache.
     */
    cacheDir: ".intlayer/cache",
  },

  /**
   * Konfiguracja kompilatora (do zaawansowanych zastosowań)
   */
  compiler: {
    /**
     * Czy kompilator jest włączony.
     *
     * - false: wyłącz kompilator.
     * - true: włącz kompilator.
     * - "build-only": pomiń kompilator podczas deweloperki dla szybszego startu.
     *
     * Domyślnie: false
     */
    enabled: true,

    /**
     * Czy zapisać komponenty po ich przekształceniu.
     * W ten sposób można uruchomić kompilator raz, aby przekształcić aplikację, a następnie go usunąć.
     */
    saveComponents: false,
  },

  /**
   * Schematy Zod, według nazwy.
   * - Walidują treść słownika (jego pole `schema`).
   * - Definiują tabele Intlayer Database (zobacz `database`).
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
   * Intlayer Database: schematy, które stają się tabelami, i ich opcje.
   */
  database: {
    tables: {
      product: { indexes: [["price"]], autoFill: true, publicRead: true },
    },
  },

  /**
   * Feature flagi, według klucza. Odczytuj je przez `useFlag` lub `getFlag`.
   */
  flags: {
    "new-checkout": { type: "boolean", default: false },
    "cta-copy": { type: "string", values: ["default", "urgent"] },
  },

  /**
   * Eksperymenty na flagach: kto dostaje jaką wartość,
   * oraz słowniki i tabele podążające za flagą.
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

## Odniesienia do konfiguracji

Poniższe sekcje szczegółowo opisują różne właściwości konfiguracji dostępne w Intlayer.

### Konfiguracja internacjonalizacji (Internationalization)

Definiuje ustawienia związane z internacjonalizacją, w tym dostępne locale i domyślne locale.

| Pole              | Opis                                                                              | Typ        | Domyślnie           | Przykład             | Uwagi                                                                                                                                                                                                                                                                                                                               |
| ----------------- | --------------------------------------------------------------------------------- | ---------- | ------------------- | -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `locales`         | Lista obsługiwanych lokali w aplikacji.                                           | `string[]` | `[Locales.ENGLISH]` | `['en', 'fr', 'es']` |                                                                                                                                                                                                                                                                                                                                     |
| `requiredLocales` | Lista wymaganych lokali w aplikacji.                                              | `string[]` | `[]`                | `[]`                 | • Jeśli pusta, wszystkie locale są wymagane w trybie `strict`.<br/>• Upewnij się, że wymagane locale są również zdefiniowane w polu `locales`.                                                                                                                                                                                      |
| `strictMode`      | Zapewnia silną implementację zinternacjonalizowanej treści za pomocą TypeScript.  | `string`   | `'inclusive'`       |                      | • Jeśli `"strict"`: Każde zadeklarowane locale musi być zdefiniowane dla funkcji `t` - błąd w przypadku braku lub niezadeklarowanego locale.<br/>• Jeśli `"inclusive"`: Ostrzeżenie dla brakujących lokali, ale pozwala na użycie istniejących niezadeklarowanych lokali.<br/>• Jeśli `"loose"`: Akceptuje każde istniejące locale. |
| `defaultLocale`   | Domyślne locale używane jako zapasowe, gdy żądane locale nie zostanie znalezione. | `string`   | `Locales.ENGLISH`   | `'en'`               | Używane do określenia locale, jeśli żadne nie jest określone w URL, plikach cookie lub nagłówku.                                                                                                                                                                                                                                    |

### Konfiguracja uwierzytelniania (Auth)

Definiuje dane uwierzytelniające łączące projekt z platformą Intlayer (Studio, Live Content, Intlayer Database, feature flagi, analityka) oraz adres URL aplikacji.

| Pole             | Opis                                                                                                                                                                        | Typ                               | Domyślnie   | Przykład                                                                                        | Uwagi                                                                                                                                         |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ----------- | ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `clientId`       | Pozwala pakietom intlayer na uwierzytelnianie w backendzie za pomocą oAuth2. Przejdź do [Intlayer Studio](https://studio.intlayer.org/projects), aby uzyskać token dostępu. | `string` &#124; <br/> `undefined` | `undefined` |                                                                                                 | Musi pozostać tajne; używaj zmiennych środowiskowych.                                                                                         |
| `clientSecret`   | Pozwala pakietom intlayer na uwierzytelnianie w backendzie za pomocą oAuth2. Przejdź do [Intlayer Studio](https://studio.intlayer.org/projects), aby uzyskać token dostępu. | `string` &#124; <br/> `undefined` | `undefined` |                                                                                                 | Musi pozostać tajne; używaj zmiennych środowiskowych.                                                                                         |
| `applicationURL` | URL Twojej aplikacji.                                                                                                                                                       | `string`                          | `undefined` | `'http://localhost:3000'` <br/> `'https://example.com'` <br/> `process.env.INTLAYER_EDITOR_URL` | • Używane do ograniczania źródła edytora ze względów bezpieczeństwa.<br/>• Jeśli ustawione na `'*'`, edytor jest dostępny z dowolnego źródła. |

### Konfiguracja edytora (Editor)

Definiuje ustawienia edytora wizualnego, w tym port serwera i status aktywacji.

| Pole      | Opis                                                              | Typ       | Domyślnie                 | Przykład                                                                                        | Uwagi                                                                                                                                                                                                                                           |
| --------- | ----------------------------------------------------------------- | --------- | ------------------------- | ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled` | Czy aplikacja powinna wchodzić w interakcję z edytorem wizualnym. | `boolean` | `false`                   | `process.env.NODE_ENV !== 'production'`                                                         | • Jeśli `false`, edytor nie będzie mógł wchodzić w interakcję z aplikacją.<br/>• Wyłączenie tego dla określonych środowisk zwiększa bezpieczeństwo.                                                                                             |
| `port`    | Port serwera edytora wizualnego.                                  | `number`  | `8000`                    |                                                                                                 |                                                                                                                                                                                                                                                 |
| `url`     | URL serwera edytora.                                              | `string`  | `'http://localhost:8000'` | `'http://localhost:3000'` <br/> `'https://example.com'` <br/> `process.env.INTLAYER_EDITOR_URL` | • Używane do ograniczania źródeł, które mogą wchodzić w interakcję z aplikacją.<br/>• Jeśli ustawione na `'*'`, dostępne z dowolnego źródła.<br/>• Należy to ustawić, jeśli port zostanie zmieniony lub edytor jest hostowany na innej domenie. |

### Konfiguracja CMS (CMS)

Definiuje, gdzie działa Intlayer Studio i jak jego słowniki są łączone z lokalnymi.

| Pole                         | Opis                                                                                  | Typ       | Domyślnie                       | Przykład                        | Uwagi                                                                                                                                               |
| ---------------------------- | ------------------------------------------------------------------------------------- | --------- | ------------------------------- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`                    | Wczytuje słowniki Studio podczas builda.                                              | `boolean` | `true`                          | `false`                         | Wymaga `auth.clientId` i `auth.clientSecret`.                                                                                                       |
| `url`                        | URL Intlayer Studio.                                                                  | `string`  | `'https://studio.intlayer.org'` | `'https://studio.intlayer.org'` |                                                                                                                                                     |
| `backendURL`                 | URL serwera backendu.                                                                 | `string`  | `https://back.intlayer.org`     | `http://localhost:4000`         |                                                                                                                                                     |
| `dictionaryPriorityStrategy` | Strategia priorytetu słowników, gdy obecne są zarówno słowniki lokalne, jak i zdalne. | `string`  | `'local_first'`                 | `'distant_first'`               | • `'distant_first'`: Słowniki zdalne mają pierwszeństwo przed lokalnymi.<br/>• `'local_first'`: Słowniki lokalne mają pierwszeństwo przed zdalnymi. |

### Konfiguracja Live Content (Live Content)

Live Content aktualizuje treści działającej aplikacji, także na produkcji, bez przebudowy i ponownego wdrożenia. Zmiany wprowadzone w Intlayer Studio lub edytorze wizualnym docierają do otwartych stron. Zobacz [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/live-sync.md).

| Pole      | Opis                                                                                           | Typ       | Domyślnie                             | Przykład                  | Uwagi                                                                                                                                               |
| --------- | ---------------------------------------------------------------------------------------------- | --------- | ------------------------------------- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled` | Aktualizuje otwarte strony, gdy treść zmienia się w Studio, edytorze wizualnym lub backendzie. | `boolean` | `false`                               | `true`                    | • Build bez Live Content usuwa jego kod z bundla.<br/>• Strony odczytują treść z `intlayer live`: hostuj go blisko aplikacji.                       |
| `port`    | Port, na którym nasłuchuje `intlayer live` uruchomiony bez portów (bez proxy).                 | `number`  | port `url`, w przeciwnym razie `4000` | `4000`                    |                                                                                                                                                     |
| `url`     | Origin `intlayer live`, bez ścieżki. Trasy live są zawsze pod `/_intlayer`.                    | `string`  | `undefined` (origin strony)           | `'http://localhost:4000'` | • Zostaw nieustawiony w trybie proxy (`intlayer live 3000:4143`).<br/>• Ustaw, gdy `intlayer live` działa na własnym porcie, oraz dla React Native. |

### Konfiguracja analityki (Analytics)

Definiuje ustawienia związane z analityką Intlayer: zbieranie informacji o tym, jakie treści są faktycznie wyświetlane użytkownikom (odsłony strony, ekspozycje treści) oraz obsługę testów A/B treści.

Analityka działa na zasadzie opt-out: jest włączona domyślnie i zaczyna zbierać dane, gdy tylko pakiet [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/analytics.md) jest zainstalowany **i** skonfigurowano klucz projektu (`auth.clientId`) na potrzeby atrybucji. Ustaw `analytics.enabled` na `false`, albo nie instaluj pakietu, a cała integracja analityczna zostanie usunięta z pakietu aplikacji (dead-code elimination).

- [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/analytics.md)

| Pole            | Opis                                                                                      | Typ       | Domyślnie | Przykład | Uwaga                                                                                                                                                                                              |
| --------------- | ----------------------------------------------------------------------------------------- | --------- | --------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`       | Włącza zbieranie danych analitycznych (odsłony strony, ekspozycje treści, zdarzenia A/B). | `boolean` | `true`    | `false`  | Wymaga zainstalowanego pakietu `@intlayer/analytics` oraz ustawienia `auth.clientId` na potrzeby atrybucji; w przeciwnym razie analityka pozostaje wyłączona, nawet jeśli `enabled` wynosi `true`. |
| `flushInterval` | Milisekundy między automatycznymi zbiorczymi wysyłkami do backendu.                       | `number`  | `20000`   | `10000`  |                                                                                                                                                                                                    |
| `sampleRate`    | Ułamek sesji do rejestrowania, od `0` (brak) do `1` (wszystkie).                          | `number`  | `1`       | `0.5`    | Próbkowanie jest deterministyczne dla sesji, więc zarejestrowana sesja raportuje wszystkie swoje zdarzenia (bez częściowych lejków).                                                               |

### Konfiguracja routingu (Routing)

Ustawienia kontrolujące zachowanie routingu, w tym strukturę URL, przechowywanie locale i obsługę middleware.

| Pole          | Opis                                                                                                                                                                                                           | Typ                                                                                                                                                                                                          | Domyślnie              | Przykład                                                                                                                                                                                | Uwagi                                                                                                                                                                                                                                                                                                                                                                                        |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mode`        | Tryb struktury URL do zarządzania locale.                                                                                                                                                                      | `'prefix-no-default'` &#124; <br/> `'prefix-all'` &#124; <br/> `'no-prefix'` &#124; <br/> `'search-params'`                                                                                                  | `'prefix-no-default'`  | `'prefix-no-default'`: `/dashboard` (en) lub `/fr/dashboard` (fr). `'prefix-all'`: `/en/dashboard`. `'no-prefix'`: locale zarządzane inaczej. `'search-params'`: `/dashboard?locale=fr` | Nie wpływa na zarządzanie plikami cookie ani pamięcią lokalną.                                                                                                                                                                                                                                                                                                                               |
| `enableProxy` | Włącza proxy routingu lokalizacji Intlayer (middleware).                                                                                                                                                       | `boolean` &#124; <br/> `undefined`                                                                                                                                                                           | `undefined` (auto)     | `true`                                                                                                                                                                                  | • Nieustawione (auto): serwery dev i preview ignorują lokalizację zapisaną w ciasteczkach/nagłówkach jako źródło przekierowania; prefiksy, zapisywanie i wykrywanie `Accept-Language` nadal działają. W produkcji zachowuje się jak `true`.<br/>• `true`: pełne zachowanie wszędzie.<br/>• `false`: brak routingu lokalizacji. W Next.js middleware `intlayerProxy` staje się przezroczysty. |
| `storage`     | Konfiguracja przechowywania locale u klienta.                                                                                                                                                                  | `false` &#124; <br/> `'cookie'` &#124; <br/> `'localStorage'` &#124; <br/> `'sessionStorage'` &#124; <br/> `'header'` &#124; <br/> `CookiesAttributes` &#124; <br/> `StorageAttributes` &#124; <br/> `Array` | `['cookie', 'header']` | `'localStorage'` <br/> `[{ type: 'cookie', name: 'custom-locale', secure: true }]`                                                                                                      | Zobacz tabelę opcji przechowywania poniżej.                                                                                                                                                                                                                                                                                                                                                  |
| `basePath`    | Bazowa ścieżka dla adresów URL aplikacji.                                                                                                                                                                      | `string`                                                                                                                                                                                                     | `''`                   | `'/my-app'`                                                                                                                                                                             | Jeśli Twoja aplikacja znajduje się pod adresem `https://example.com/my-app`, basePath to `'/my-app'`, co wskazuje na URL `https://example.com/my-app/en`.                                                                                                                                                                                                                                    |
| `rewrite`     | Własne reguły przepisywania URL w celu zmiany domyślnego trybu routingu dla określonych ścieżek. Obsługuje parametry dynamiczne `[param]`.                                                                     | `Record<string, StrictModeLocaleMap<string>>`                                                                                                                                                                | `undefined`            | Zobacz przykład poniżej                                                                                                                                                                 | • Reguły routingu mają wyższy priorytet niż `mode`.<br/>• Działa z Next.js i Vite.<br/>• `getLocalizedUrl()` automatycznie stosuje pasujące reguły.<br/>• Zobacz [Własne przepisywanie URL](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/custom_url_rewrites.md).                                                                                                           |
| `domains`     | Mapuje locale na nazwy hostów domen dla routingu opartego na domenach. Gdy ustawione, adresy URL dla danego locale używają tej domeny jako bazy (absolutny URL) i do ścieżki nie jest dodawany prefiks locale. | `Partial<Record<Locale, string>>`                                                                                                                                                                            | `undefined`            | `{ zh: 'intlayer.zh', fr: 'intlayer.org' }`                                                                                                                                             | • Domyślnym protokołem jest `https://`, gdy nie jest zawarty w nazwie hosta.<br/>• Sama domena identyfikuje locale, więc prefiks `/zh/` nie jest dodawany.<br/>• `getLocalizedUrl('/', 'zh')` zwraca `https://intlayer.zh/`.                                                                                                                                                                 |

**Przykład `rewrite`**:

```typescript
routing: {
  mode: "prefix-no-default", // Strategia zapasowa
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

#### Opcje przechowywania (Storage)

| Wartość            | Uwagi                                                                                                                                                                                                  | Opis                                                                               |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| `'cookie'`         | • Zapewnij odpowiednią zgodę użytkownika zgodnie z RODO.<br/>• Można dostosować przez `CookiesAttributes` (`{ type: 'cookie', name: 'custom-locale', secure: true, httpOnly: false }`).                | Przechowuje locale w pliku cookie - dostępne zarówno u klienta, jak i na serwerze. |
| `'localStorage'`   | • Nie wygasa, dopóki nie zostanie usunięte jawnie.<br/>• Intlayer Proxy nie ma do niego dostępu.<br/>• Można dostosować przez `StorageAttributes` (`{ type: 'localStorage', name: 'custom-locale' }`). | Przechowuje locale w przeglądarce bez daty wygaśnięcia - tylko klient.             |
| `'sessionStorage'` | • Usuwane po zamknięciu karty/okna przeglądarki.<br/>• Intlayer Proxy nie ma do niego dostępu.<br/>• Można dostosować przez `StorageAttributes` (`{ type: 'sessionStorage', name: 'custom-locale' }`). | Przechowuje locale na czas sesji strony - tylko klient.                            |
| `'header'`         | • Przydatne przy wywołaniach API.<br/>• Klient nie ma do niego dostępu.<br/>• Można dostosować przez `StorageAttributes` (`{ type: 'header', name: 'custom-locale' }`).                                | Przechowuje lub przekazuje locale przez nagłówki HTTP - tylko serwer.              |

#### Atrybuty Cookie (Cookies Attributes)

Przy użyciu przechowywania w plikach cookie można skonfigurować dodatkowe atrybuty:

| Pole       | Opis                                                                                                                       | Typ                                                   |
| ---------- | -------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| `name`     | Nazwa pliku cookie. Domyślnie: `'INTLAYER_LOCALE'`                                                                         | `string`                                              |
| `domain`   | Domena pliku cookie. Domyślnie: `undefined`                                                                                | `string`                                              |
| `path`     | Ścieżka pliku cookie. Domyślnie: `undefined`                                                                               | `string`                                              |
| `secure`   | Wymagane HTTPS. Domyślnie: `undefined`                                                                                     | `boolean`                                             |
| `httpOnly` | Flaga HTTP-only. Domyślnie: `undefined`                                                                                    | `boolean`                                             |
| `sameSite` | Polityka SameSite.                                                                                                         | `'strict'` &#124; <br/> `'lax'` &#124; <br/> `'none'` |
| `expires`  | Liczba oznacza dni od momentu utworzenia; data (lub ciąg daty ISO) to bezwzględna data wygaśnięcia. Domyślnie: `undefined` | `Date` &#124; <br/> `number` &#124; <br/> `string`    |
| `maxAge`   | Czas życia w sekundach od momentu utworzenia. Ma pierwszeństwo przed `expires`. Domyślnie: `undefined`                     | `number`                                              |

#### Atrybuty przechowywania (Storage Attributes)

Przy użyciu localStorage lub sessionStorage:

| Pole   | Opis                                                   | Typ                                              |
| ------ | ------------------------------------------------------ | ------------------------------------------------ |
| `type` | Typ przechowywania.                                    | `'localStorage'` &#124; <br/> `'sessionStorage'` |
| `name` | Nazwa klucza w pamięci. Domyślnie: `'INTLAYER_LOCALE'` | `string`                                         |

#### Przykłady konfiguracji

Oto kilka typowych konfiguracji korzystających z nowej struktury routingu v7:

**Podstawowa konfiguracja (Standard)**:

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

**Konfiguracja zgodna z RODO**:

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

**Tryb parametrów wyszukiwania (Search Params)**:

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

**Tryb bez prefiksu (No-Prefix) z własnym miejscem przechowywania**:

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

**Własne przepisywanie URL ze ścieżkami dynamicznymi**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { nextjsRewrite } from "intlayer/routing";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default", // Rezerwowa strategia dla nieprzepisanych ścieżek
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

### Konfiguracja treści (Content)

`content` wymienia reguły treści: gdzie są pliki `.content` i pliki komunikatów, gdzie kompilator zapisuje wyodrębnioną treść i dokąd trafiają tłumaczenia AI. Bez niego odczytywane są wszystkie pliki `.content.*` projektu.

```ts
content: [
  { code: "src/**/*.tsx", content: ({ fileName }) => `./${fileName}.content.ts` },
  { format: "next-intl" },
],
```

Wszystkie pola, zmienne ścieżek, formaty i przepisy znajdziesz w [regułach treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md).

### Konfiguracja systemu

Ścieżki, które Intlayer odczytuje i zapisuje. Ustaw `codeDir`, gdy część kodu leży poza projektem, oraz `excludedPath`, aby pominąć foldery; pozostałe pola są wewnętrzne i rzadko zmieniane.

| Field                     | Description                                                                              | Type                     | Default                                                                                                                                                                                                                      | Example                                    | Note                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ------------------------- | ---------------------------------------------------------------------------------------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `baseDir`                 | Katalog bazowy dla projektu.                                                             | `string`                 | `process.cwd()`                                                                                                                                                                                                              | `'/path/to/project'`                       | Używany do rozwiązywania wszystkich katalogów związanych z Intlayer.                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `dictionariesDir`         | Ścieżka katalogu do przechowywania słowników lokalizacyjnych.                            | `string`                 | `'.intlayer/dictionary'`                                                                                                                                                                                                     |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `moduleAugmentationDir`   | Katalog dla rozszerzenia modułów, umożliwiający lepsze sugestie IDE i sprawdzanie typów. | `string`                 | `'.intlayer/types'`                                                                                                                                                                                                          | `'intlayer-types'`                         | Upewnij się, że jest to uwzględnione w `tsconfig.json`.                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `unmergedDictionariesDir` | Katalog do przechowywania niescalonych słowników.                                        | `string`                 | `'.intlayer/unmerged_dictionary'`                                                                                                                                                                                            |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `typesDir`                | Katalog do przechowywania typów słowników.                                               | `string`                 | `'.intlayer/types'`                                                                                                                                                                                                          |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `mainDir`                 | Katalog, w którym przechowywane są główne pliki aplikacji.                               | `string`                 | `'.intlayer/main'`                                                                                                                                                                                                           |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `configDir`               | Katalog, w którym przechowywane są pliki konfiguracyjne.                                 | `string`                 | `'.intlayer/config'`                                                                                                                                                                                                         |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `cacheDir`                | Katalog, w którym przechowywane są pliki cache'u.                                        | `string`                 | `'.intlayer/cache'`                                                                                                                                                                                                          |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `remoteDictionariesDir`   | Katalog, w którym przechowywane są słowniki pobrane ze Studio.                           | `string`                 | `'.intlayer/remote_dictionary'`                                                                                                                                                                                              |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `dynamicDictionariesDir`  | Katalog słowników per locale dla `importMode: 'dynamic'`.                                | `string`                 | `'.intlayer/dynamic_dictionary'`                                                                                                                                                                                             |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `fetchDictionariesDir`    | Katalog słowników dla `importMode: 'fetch'`.                                             | `string`                 | `'.intlayer/fetch_dictionary'`                                                                                                                                                                                               |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `tempDir`                 | Katalog plików tymczasowych.                                                             | `string`                 | `'.intlayer/tmp'`                                                                                                                                                                                                            |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `flagsDir`                | Katalog bieżących wartości feature flag (`flags.json`).                                  | `string`                 | `'.intlayer/flag'`                                                                                                                                                                                                           |                                            | Zachowywany przy czystym buildzie: `flags.json` można edytować.                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `codeDir`                 | Katalogi kodu do optymalizacji i ekstrakcji treści.                                      | `string[]`               | `['.']`                                                                                                                                                                                                                      | `['src', '../../ui-library']`              | • Dodaj foldery z kodem spoza projektu, na przykład design system.<br/>• To, które komponenty są ekstrahowane i gdzie, określa `code` reguł treści.                                                                                                                                                                                                                                                                                                                                              |
| `excludedPath`            | Wzorce glob wykluczone z wyszukiwania treści i skanowania kodu.                          | `string[]`               | `['**/node_modules/**', '**/dist/**', '**/build/**', '**/out/**', '**/.intlayer/**', '**/.next/**', '**/.nuxt/**', '**/.output/**', '**/.svelte-kit/**', '**/.angular/**', '**/.astro/**', …, '**/*.test.*', '**/*.spec.*']` | `['**/node_modules/**', '**/*.stories.*']` | • Pasujące pliki nie są odczytywane jako treść i ani kompilator, ani `intlayer extract`, ani rozszerzenie VS Code nie wyodrębniają z nich treści.<br/>• Tak jak w `.gitignore` nazwa (`generated`) lub `**/generated/**` działa na dowolnej głębokości, a ścieżka (`src/legacy/**`) zaczyna się od katalogu głównego projektu.<br/>• Folder wskazany przez regułę treści lub `codeDir` jest odczytywany nawet wewnątrz wykluczonego folderu.<br/>• Ustawienie wartości zastępuje listę domyślną. |
| `outputFormat`            | Formaty generowanych punktów wejścia słowników.                                          | `('esm' &#124; 'cjs')[]` | `['esm', 'cjs']`                                                                                                                                                                                                             | `['esm']`                                  | Zachowaj tylko format czytany przez bundler, aby zapisywać mniej plików.                                                                                                                                                                                                                                                                                                                                                                                                                         |

### Konfiguracja słownika (Dictionary)

Ustawienia sterujące operacjami na słownikach i generowaniem treści. To, dokąd trafiają tłumaczenia AI, ustawia się polem `fill` [reguł treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md).

Ta konfiguracja słownika służy dwóm głównym celom:

1. **Wartości domyślne**: Zdefiniuj wartości domyślne podczas tworzenia plików deklaracji treści
2. **Zachowanie awaryjne**: Podaj wartości awaryjne, gdy określone pola nie są zdefiniowane, co pozwala na globalnego zdefiniowania zachowania operacji słownika

Aby uzyskać więcej informacji o plikach deklaracji zawartości i sposobie zastosowania wartości konfiguracji, zobacz [Dokumentację pliku zawartości](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/content_file.md).

- [Dokumentację pliku zawartości](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/content_file.md)

| Pole                        | Opis                                                                                                                                                                                | Typ                                                                                                      | Domyślnie    | Przykład                 | Uwagi                                                                                                                                                                                                                                                                                                                                                                                                          |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ------------ | ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `description`               | Pomaga edytorowi i Studio zrozumieć przeznaczenie słownika. Używane również jako kontekst do generowania tłumaczeń przez AI.                                                        | `string`                                                                                                 | `undefined`  | `'User profile section'` |                                                                                                                                                                                                                                                                                                                                                                                                                |
| `locale`                    | Przełącza słownik na format specyficzny dla danego locale. Każde zadeklarowane pole staje się węzłem tłumaczenia. Jeśli brak, słownik jest uznawany za zawierający wiele tłumaczeń. | `LocalesValues`                                                                                          | `undefined`  | `'en'`                   | Używaj tego, jeśli słownik jest przeznaczony dla konkretnego języka, a nie zawiera wielu tłumaczeń.                                                                                                                                                                                                                                                                                                            |
| `contentAutoTransformation` | Czy automatycznie przekształcać ciągi znaków treści w typowane węzły (Markdown, HTML lub wstawki).                                                                                  | `boolean` &#124; <br/> `{ markdown?: boolean; html?: boolean; insertion?: boolean }`                     | `false`      | `true`                   | • Markdown : `### Title` → `md('### Title')` .<br/>• HTML : `<div>Title</div>` → `html('<div>Title</div>')` .<br/>• Wstawki : `Hello {{name}}` → `insert('Hello {{name}}')` .                                                                                                                                                                                                                                  |
| `location`                  | Wskazuje na lokalizację przechowywania plików słowników oraz sposób ich synchronizacji z Studio.                                                                                    | `'local'` &#124; <br/> `'remote'` &#124; <br/> `'hybrid'` &#124; <br/> `'plugin'` &#124; <br/> `string`  | `'hybrid'`   | `'local'`                | • `'local'`: Tylko lokalne zarządzanie.<br/>• `'remote'`: Tylko zdalne zarządzanie (Studio).<br/>• `'hybrid'`: Zarządzanie zarówno lokalne, jak i zdalne.<br/>• `'plugin'` lub własne ciągi: Zarządzanie przez wtyczkę lub własne źródło.                                                                                                                                                                      |
| `importMode`                | Kontroluje sposób importowania słowników.                                                                                                                                           | `'static'` &#124; <br/> `'dynamic'` &#124; <br/> `'fetch'`                                               | `'static'`   | `'dynamic'`              | • `'static'`: Statyczny import.<br/>• `'dynamic'`: Dynamiczny import przez Suspense.<br/>• `'fetch'`: pobierany w czasie działania z Live Content; w razie błędu wraca do `'dynamic'`.<br/>• Wymagane wtyczki `@intlayer/babel` i `@intlayer/swc`.<br/>• Klucze muszą być zadeklarowane statycznie.<br/>• Ignorowane, jeśli `optimize` jest wyłączone.<br/>• Nie wpływa na `getIntlayer`, `getDictionary` itp. |
| `format`                    | Domyślny format komunikatów dla wszystkich słowników w projekcie.                                                                                                                   | `'intlayer'` &#124; <br/> `'icu'` &#124; <br/> `'i18next'` &#124; <br/> `'vue-i18n'` &#124; <br/> `'po'` | `'intlayer'` | `'icu'`                  | • `'intlayer'`: Natywny format intlayer.<br/>• `'icu'`: Format komunikatów ICU.<br/>• `'i18next'`: Format i18next.<br/>• `'vue-i18n'`: Format Vue I18n.<br/>• `'po'`: Format GNU Gettext PO.                                                                                                                                                                                                                   |
| `priority`                  | Priorytet słownika. Przy rozwiązywaniu konfliktów między słownikami wyższa wartość ma pierwszeństwo przed niższą.                                                                   | `number`                                                                                                 | `undefined`  | `1`                      |                                                                                                                                                                                                                                                                                                                                                                                                                |
| `title`                     | Pomaga identyfikować słowniki w edytorze i Studio.                                                                                                                                  | `string`                                                                                                 | `undefined`  | `'User Profile'`         |                                                                                                                                                                                                                                                                                                                                                                                                                |
| `tags`                      | Klasyfikuje słowniki i dostarcza kontekst lub instrukcje dla edytora i AI.                                                                                                          | `string[]`                                                                                               | `undefined`  | `['user', 'profile']`    |                                                                                                                                                                                                                                                                                                                                                                                                                |

### Konfiguracja loggera (Log)

Ustawienia dostosowywania wyjścia logów Intlayer.

| Pole     | Opis                                        | Typ                                                            | Domyślnie       | Przykład           | Uwagi                                                                                                     |
| -------- | ------------------------------------------- | -------------------------------------------------------------- | --------------- | ------------------ | --------------------------------------------------------------------------------------------------------- |
| `mode`   | Wskazuje tryb loggera.                      | `'default'` &#124; <br/> `'verbose'` &#124; <br/> `'disabled'` | `'default'`     | `'verbose'`        | • `'verbose'`: Zapisuje więcej informacji do debugowania.<br/>• `'disabled'`: Całkowicie wyłącza loggera. |
| `prefix` | Prefiks dla wszystkich wiadomości w logach. | `string`                                                       | `'[intlayer] '` | `'[mój prefiks] '` |                                                                                                           |

### Konfiguracja AI (AI)

Ustawienia do zarządzania funkcjami AI w Intlayer, w tym dostawca, model i klucz API.

Ta konfiguracja jest opcjonalna, jeśli zarejestrujesz się za pomocą klucza dostępu w [Intlayer Studio](https://studio.intlayer.org/projects). Intlayer automatycznie wybierze najbardziej opłacalne i wydajne rozwiązanie AI dla Twoich potrzeb. Korzystanie z domyślnych ustawień zapewnia najlepsze długoterminowe wsparcie, ponieważ Intlayer stale aktualizuje się, aby korzystać z najnowszych modeli.

Jeśli wolisz korzystać z własnego klucza API lub konkretnego modelu, możesz zdefiniować własną konfigurację AI.
Ta konfiguracja AI będzie używana globalnie w Twoim środowisku Intlayer. Komendy CLI, takie jak `fill`, będą domyślnie używać tych ustawień, podobnie jak SDK, edytor wizualny i Studio. Możesz nadpisać te wartości domyślne w konkretnych przypadkach za pomocą parametrów komend.

Intlayer obsługuje szeroką gamę dostawców AI, aby zapewnić maksymalną elastyczność. Obecnie obsługiwani dostawcy to:

- **OpenAI** (Domyślnie)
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

| Pole                 | Opis                                                                                                                                 | Typ                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Domyślnie   | Przykład                                                      | Uwagi                                                                                                                                                                                        |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `provider`           | Dostawca, który będzie używany do funkcji AI w Intlayer.                                                                             | `'openai'` &#124; <br/> `'anthropic'` &#124; <br/> `'mistral'` &#124; <br/> `'deepseek'` &#124; <br/> `'gemini'` &#124; <br/> `'ollama'` &#124; <br/> `'openrouter'` &#124; <br/> `'alibaba'` &#124; <br/> `'fireworks'` &#124; <br/> `'groq'` &#124; <br/> `'huggingface'` &#124; <br/> `'bedrock'` &#124; <br/> `'googleaistudio'` &#124; <br/> `'googlevertex'` &#124; <br/> `'togetherai'` &#124; <br/> `'lmstudio'` &#124; <br/> `'moonshotai'` | `undefined` | `'anthropic'`                                                 | Różni dostawcy wymagają różnych kluczy API i mają różne cenniki.                                                                                                                             |
| `model`              | Model AI do użycia w funkcjach AI.                                                                                                   | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Brak        | `'gpt-5.6-terra'`                                             | Konkretne modele zależą od dostawcy.                                                                                                                                                         |
| `temperature`        | Kontroluje losowość odpowiedzi AI.                                                                                                   | `number`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Brak        | `0.1`                                                         | Wyższa temperatura = bardziej kreatywne, ale mniej niezawodne odpowiedzi.                                                                                                                    |
| `apiKey`             | Twój klucz API dla wybranego dostawcy.                                                                                               | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Brak        | `process.env.OPENAI_API_KEY`                                  | Musi pozostać tajny; używaj zmiennych środowiskowych.                                                                                                                                        |
| `applicationContext` | Dodatkowy kontekst o Twojej aplikacji, aby pomóc AI generować dokładniejsze tłumaczenia (domena, grupa docelowa, ton, terminologia). | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Brak        | `'mój własny kontekst aplikacji'`                             | Można użyć do dodania zasad (np.: `"Nie powinieneś tłumaczyć swoich URL"` ).                                                                                                                 |
| `baseURL`            | Bazowy URL dla API AI.                                                                                                               | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Brak        | `'https://api.openai.com/v1'` <br/> `'http://localhost:5000'` | Może wskazywać na lokalne lub własne punkty końcowe API AI.                                                                                                                                  |
| `dataSerialization`  | Format serializacji danych dla funkcji AI.                                                                                           | `'json'` &#124; <br/> `'toon'`                                                                                                                                                                                                                                                                                                                                                                                                                       | `undefined` | `'toon'`                                                      | • `'json'`: domyślnie, niezawodne; zużywa więcej tokenów.<br/>• `'toon'`: mniej tokenów, mniej stabilne.<br/>• Przekazuje modelowi kontekst jako dodatkowy parametr (reasoning effort itp.). |

### Konfiguracja budowania (Build)

Ustawienia kontrolujące sposób, w jaki Intlayer optymalizuje i kompiluje internacjonalizację aplikacji.

Ustawienia budowania mają zastosowanie do wtyczek `@intlayer/babel` i `@intlayer/swc`.

> W trybie deweloperskim Intlayer używa statycznego importu słowników w celu ułatwienia procesu deweloperskiego.

> Podczas optymalizacji Intlayer zastępuje wywołania słowników optymalizacją dzielenia kodu (chunking), aby wynikowy pakiet importował tylko te słowniki, które są faktycznie używane.

| Pole                  | Opis                                                                                                                             | Typ                              | Domyślnie                                                                                                                                                                         | Przykład                                                                                                                                                                                                                                               | Uwagi                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mode`                | Kontroluje tryb wykonywania budowania.                                                                                           | `'auto'` &#124; <br/> `'manual'` | `'auto'`                                                                                                                                                                          | `'manual'`                                                                                                                                                                                                                                             | • `'auto'`: Budowanie jest automatycznie wyzwalane podczas budowania (build time) aplikacji.<br/>• `'manual'`: Uruchamiane tylko poprzez jawne polecenie budowania.<br/>• Może być użyte do zapobiegania budowaniu słowników (np. aby uniknąć uruchamiania w środowisku Node.js).                                                                                                                                                                                                                                                                                |
| `optimize`            | Kontroluje, czy optymalizacja budowania jest wykonywana.                                                                         | `boolean`                        | `undefined`                                                                                                                                                                       | `process.env.NODE_ENV === 'production'`                                                                                                                                                                                                                | • Jeśli niezdefiniowane, optymalizacja jest wyzwalana podczas budowania (build time) frameworka (Vite/Next.js).<br/>• `true` wymusza optymalizację nawet w trybie deweloperskim.<br/>• `false` wyłącza ją.<br/>• Jeśli włączone, zastępuje wywołania słowników optymalizacją chunking.<br/>• Wymagane wtyczki `@intlayer/babel` i `@intlayer/swc`.                                                                                                                                                                                                               |
| `minify`              | Minimalizuj słowniki, aby zmniejszyć rozmiar bundle'a.                                                                           | `boolean`                        | `false`                                                                                                                                                                           |                                                                                                                                                                                                                                                        | • Określa, czy pakiet ma zostać zminimalizowany.<br/>• Domyślnie: `true` w produkcji.<br/>• Ta opcja zostanie zignorowana, jeśli `optimize` jest wyłączone.<br/>• Ta opcja zostanie zignorowana, jeśli `editor.enabled` jest prawdziwe.                                                                                                                                                                                                                                                                                                                          |
| `purge`               | Usuń nieużywane klucze w słownikach.                                                                                             | `boolean`                        | `false`                                                                                                                                                                           |                                                                                                                                                                                                                                                        | • Określa, czy pakiet ma zostać wyczyszczony.<br/>• Domyślnie: `true` w produkcji.<br/>• Ta opcja zostanie zignorowana, jeśli `optimize` jest wyłączone.                                                                                                                                                                                                                                                                                                                                                                                                         |
| `cache`               | Zachowuje cache buildu na dysku (`.intlayer/cache`) między uruchomieniami.                                                       | `boolean`                        | `true`                                                                                                                                                                            | `false`                                                                                                                                                                                                                                                |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `checkTypes`          | Wskazuje, czy budowanie powinno sprawdzać typy TypeScript i logować błędy.                                                       | `boolean`                        | `false`                                                                                                                                                                           |                                                                                                                                                                                                                                                        | Może spowolnić proces budowania.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `chunkGrouping`       | Określa, czy fragmenty słownika dla poszczególnych języków mają być grupowane według granicy podziału kodu, która ich używa.     | `boolean`                        | `true`                                                                                                                                                                            |                                                                                                                                                                                                                                                        | • Bez grupowania strona złożona z wielu komponentów wysyła jedno żądanie na słownik.<br/>• Słowniki osiągane z kilku granic trafiają do wspólnego fragmentu, więc żadna strona nie dostarcza treści innej strony.<br/>• Dotyczy tylko słowników używających `importMode: 'dynamic'`.<br/>• Dotyczy tylko builda klienta i tylko podczas bundlowania (nie w trybie dev).                                                                                                                                                                                          |
| `dictionariesPreload` | Określa, czy słownik ma być ładowany razem z fragmentem, który go używa, zamiast być pobierany po wyrenderowaniu tego fragmentu. | `boolean`                        | `true`                                                                                                                                                                            |                                                                                                                                                                                                                                                        | • Wygenerowany punkt wejścia oczekuje na język przeglądania na najwyższym poziomie, więc leniwie ładowana trasa nie jest uznawana za załadowaną, dopóki jej treść nie jest dostępna.<br/>• Odczyty renderują się synchronicznie zamiast zawieszać, więc nawigacja nie miga już stanem ładowania.<br/>• Oczekiwany jest tylko rozwiązany język, więc strona pobiera wyłącznie język, który wyświetla.<br/>• Dotyczy tylko słowników używających `importMode: 'dynamic'`, w buildzie klienta.<br/>• Wymaga bundlera obsługującego top-level await (Vite, esbuild). |
| `traversePattern`     | Wzorzec dla plików, które mają być skanowane podczas optymalizacji.                                                              | `string[]`                       | `['**/*.{tsx,ts,js,mjs,cjs,jsx,vue,svelte,svte}', '!**/node_modules/**', '!**/dist/**', '!**/.intlayer/**', '!**/*.config.*', '!**/*.test.*', '!**/*.spec.*', '!**/*.stories.*']` | `['src/**/*.{ts,tsx}', '../ui-library/**/*.{ts,tsx}', '!**/node_modules/**']`                                                                                                                                                                          | • Poprawia wydajność budowania poprzez ograniczenie optymalizacji do odpowiednich plików.<br/>• Ignorowane, jeśli `optimize` jest wyłączone.<br/>• Używa wzorców glob.                                                                                                                                                                                                                                                                                                                                                                                           |
| `watch`               | Wskazuje, czy Intlayer powinien śledzić zmiany w plikach deklaracji treści w celu regeneracji słowników.                         | `boolean`                        | `true`                                                                                                                                                                            |                                                                                                                                                                                                                                                        |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `formatCommand`       | Polecenie do formatowania plików treści, gdy Intlayer zapisuje je lokalnie.                                                      | `string`                         | `undefined`                                                                                                                                                                       | `'npx oxfmt "{{file}}"'` (oxfmt), `'vp fmt "{{file}}"'` (Vite+), `'npx prettier --write "{{file}}" --log-level silent'` (Prettier), `'npx biome format "{{file}}" --write --log-level none'` (Biome), `'npx eslint --fix "{{file}}" --quiet'` (ESLint) | • `{{file}}` zostanie zastąpione ścieżką do pliku.<br/>• Jeśli niezdefiniowane, Intlayer spróbuje automatycznie wykryć (testuje prettier, biome, eslint).                                                                                                                                                                                                                                                                                                                                                                                                        |

### Konfiguracja kompilatora (Compiler)

Kontroluje ustawienia kompilatora Intlayer, który kolekcjonuje słowniki bezpośrednio z Twoich komponentów.
To, gdzie zapisywana jest wyodrębniona treść, ustawiają [reguły treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md) (`code` i `content`), a klucz słownika ich pole `key`.

| Pole                    | Opis                                                                                                                                                               | Typ                                   | Domyślnie   | Przykład                  | Uwagi                                                                                                                                                                                                                  |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------- | ----------- | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`               | Wskazuje, czy kompilator powinien być aktywny w celu kolekcjonowania słowników.                                                                                    | `boolean` &#124; <br/> `'build-only'` | `false`     | `'build-only'`            | `'build-only'` pomija kompilator podczas deweloperki dla szybszego startu; uruchamia się tylko podczas poleceń budowania.                                                                                              |
| `saveComponents`        | Czy zapisać komponenty po ich przekształceniu.                                                                                                                     | `boolean`                             | `false`     |                           | • Jeśli `true`, oryginalne pliki zostaną nadpisane przekształconymi wersjami.<br/>• Pozwala na jednorazowe uruchomienie kompilatora, a następnie jego usunięcie.                                                       |
| `extractAttributes`     | Atrybuty wyodrębniane z każdego elementu, oprócz `title`, `description`, `placeholder`, `alt`, `aria-label` i `label`.                                             | `string[]`                            | `undefined` | `['subtitle', 'tooltip']` | • Dotyczy komponentów React, Vue i Svelte.                                                                                                                                                                             |
| `extractComponentProps` | Wyodrębnia także tekstowe propsy komponentów przypominające prozę (`<SettingsRow hint="Shown in the sidebar" />`).                                                 | `boolean`                             | `false`     | `true`                    | • Tylko dla elementów zaczynających się wielką literą, dla wartości z co najmniej dwóch słów.<br/>• Propsy identyfikatorów i stylów nigdy nie są wyodrębniane: `className`, `variant`, `href`, `*Id`, `data-*`, `on*`… |
| `cache`                 | Ponownie używa wyodrębnienia komponentu, gdy od ostatniego buildu nie zmienił się ani jego kod źródłowy, ani konfiguracja kompilatora, ani jego deklaracja treści. | `boolean`                             | `true`      | `false`                   | • Wyniki są zapisywane w `.intlayer/cache/compiler`.<br/>• Edycja komponentu lub jego pliku treści powoduje ponowne wyodrębnienie tylko tego komponentu.                                                               |

### Własne schematy (Custom Schemas)

| Pole      | Opis                                                                                                                                                                      | Typ                         |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| `schemas` | Nazwane schematy Zod. Przypisz schemat do słownika polem `schema`, aby walidować treść każdej wersji językowej, lub wymień go w `database.tables`, aby uczynić go tabelą. | `Record<string, ZodSchema>` |

Ten sam schemat waliduje słowniki i definiuje pola tabeli Intlayer Database, więc treści i rekordy mają jedno źródło prawdy. Zobacz [Walidacja słowników schematami](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/schema.md) i [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_database.md).

### Konfiguracja bazy danych

`database` zamienia schematy w tabele [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_database.md): wielojęzyczne rekordy zarządzane w Studio, odczytywane i zapisywane przez `@intlayer/db`. Każdy klucz `database.tables` to nazwa schematu z `schemas`. Uruchom `npx intlayer config push`, aby utworzyć lub zaktualizować tabele.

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

| Pole            | Opis                                                                                                   | Typ                                   | Domyślnie           | Uwagi                                                                                              |
| --------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------- | ------------------- | -------------------------------------------------------------------------------------------------- |
| `tables`        | Tabele do utworzenia, według nazwy ich schematu w `schemas`.                                           | `Record<string, DatabaseTableConfig>` | `undefined`         | Zobacz opcje tabeli poniżej.                                                                       |
| `auth`          | Wystawca tokenów użytkowników końcowych (`{ jwt: { jwksURL, issuer, audience } }`), dla reguł `owner`. | `DatabaseAuthConfig`                  | `undefined`         | Kilku wystawców w tablicy na czas zmiany dostawcy uwierzytelniania.                                |
| `migrationsDir` | Katalog plików migracji, względem katalogu głównego projektu.                                          | `string`                              | `'./db/migrations'` |                                                                                                    |
| `functions`     | Moduł eksportujący funkcje `query` i `mutation`, względem katalogu głównego projektu.                  | `string`                              | `undefined`         | Wywoływane przez `functions.<name>()` z `@intlayer/db`, zarówno na serwerze, jak i w przeglądarce. |

Opcje tabeli (`database.tables.<name>`):

| Pole         | Opis                                                                                                       | Typ                                                            | Domyślnie   |
| ------------ | ---------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | ----------- |
| `indexes`    | Indeksy tabeli.                                                                                            | `(string[] &#124; { fields: string[] })[]`                     | `undefined` |
| `autoFill`   | Tłumaczy pola wielojęzyczne za pomocą AI po każdym zapisie.                                                | `boolean` &#124; <br/> `{ locales?, mode?, overwriteManual? }` | `false`     |
| `publicRead` | Pozwala przeglądarce odczytywać tabelę z tokenem publicznym. Postać obiektowa ogranicza rekordy i pola.    | `boolean` &#124; <br/> `{ where?, fields? }`                   | `false`     |
| `owner`      | Pozwala użytkownikom końcowym odczytywać i zapisywać własne rekordy (`{ field, allow, writableFields? }`). | `DatabaseOwnerConfig`                                          | `undefined` |
| `relations`  | Nazwane relacje, które może załadować `include`.                                                           | `Record<string, { table?, field }>`                            | `undefined` |
| `variants`   | Warianty rekordów (testy A/B, kampanie, nadpisania per tenant).                                            | `boolean` &#124; <br/> `{ names?, objects? }`                  | `false`     |
| `tags`       | Tagi grupujące tabelę w Studio.                                                                            | `string[]`                                                     | `undefined` |

### Konfiguracja feature flag

`flags` deklaruje [feature flagi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/feature_flags.md) projektu, według klucza. Odczytuj je przez `useFlag` (`react-intlayer/flags`, …) lub `getFlag` (`intlayer/flags`) i przełączaj ze Studio bez rebuildu, gdy Live Content jest włączony. Bieżące wartości znajdują się w `.intlayer/flag/flags.json`.

```ts
flags: {
  "new-checkout": { type: "boolean", default: false },
  "pricing-layout": { type: "string", values: ["grid", "list"] },
},
```

| Pole          | Opis                                              | Typ                           | Domyślnie                       |
| ------------- | ------------------------------------------------- | ----------------------------- | ------------------------------- |
| `type`        | Typ wartości.                                     | `'boolean'` &#124; `'string'` |                                 |
| `values`      | Dozwolone wartości flagi typu string.             | `string[]`                    | Wymagane dla `type: 'string'`   |
| `default`     | Wartość zwracana, gdy nic innego jej nie ustawia. | `boolean` &#124; `string`     | `false` lub pierwsza z `values` |
| `description` | Przeznaczenie flagi, wyświetlane w Studio.        | `string`                      | `undefined`                     |

### Konfiguracja eksperymentów

`experiments` decyduje dla każdego odwiedzającego, jaka wartość flagi jest zwracana i jaka treść za nią podąża: targetowanie, stopniowe wdrożenia i [testy A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/ab_testing.md). Reguły są sprawdzane po kolei; wygrywa pierwsza pasująca.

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

| Pole           | Opis                                                                                                                                                        | Typ        |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| `flag`         | Klucz flagi (`flags.<key>`) ustawianej przez eksperyment.                                                                                                   | `string`   |
| `dictionaries` | Słowniki, których wariant podąża za flagą. Flaga string zwraca wariant o nazwie równej jej wartości, flaga boolean wariant o nazwie flagi, gdy jest `true`. | `string[]` |
| `database`     | Tabele bazy danych, których wariant rekordu podąża za flagą.                                                                                                | `string[]` |
| `rules`        | Reguły per odwiedzający: `target` (grupa odbiorców), `rollout` (stały odsetek odwiedzających) lub `experiment` (warianty porównywane w analityce).          | `Rule[]`   |
| `description`  | Przeznaczenie eksperymentu.                                                                                                                                 | `string`   |

Grupa odbiorców (`when`) może dopasowywać `locales`, `countries`, `urlPatterns` (`/blog/*`) i `devices`. Reguła `experiment` przyjmuje `arms` (`{ value, weight? }`, pierwszy jest kontrolny) oraz `allocation` od 0 do 100.

### Wtyczki (Plugins)

| Pole      | Opis                                                                                                     | Typ                |
| --------- | -------------------------------------------------------------------------------------------------------- | ------------------ |
| `plugins` | Wtyczki, które dostarczają słowniki z innego źródła lub zapisują je gdzie indziej wokół buildu Intlayer. | `IntlayerPlugin[]` |

Wtyczka łączy Intlayer z zewnętrznym systemem, na przykład platformą tłumaczeń. Do odczytu lub zapisu plików komunikatów biblioteki (JSON, PO, katalogi Lingui…) użyj zamiast tego [reguł treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md): projektowi wystarczy `content: { format: "next-intl" }`. Wtyczki [`syncJSON`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-json.md) i [`syncPO`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-po.md) nadal działają i zachowują zachowanie z v9.

## Często Zadawane Pytania

<FAQ>

<Question title="Gdzie powinien znajdować się plik intlayer.config.ts?">

W katalogu głównym projektu, obok `package.json`. Intlayer przeszukuje katalog roboczy i jego katalogi nadrzędne w poszukiwaniu `intlayer.config.ts`, `intlayer.config.js`, `intlayer.config.mjs` lub `intlayer.config.cjs`. Możesz również wskazać niestandardową ścieżkę za pomocą flagi `--config` w poleceniach CLI.

</Question>
<Question title="Czy kilka aplikacji w monorepo może współdzielić jedną konfigurację?">

Tak. Umieść wspólne ustawienia (locale, dostawcę AI…) w jednym pliku, a następnie wskaż go w polu `preset` każdej aplikacji: `preset: "../../packages/i18n/intlayer.config.ts"`. Każda aplikacja deklaruje tylko to, co się różni, a jej wartości mają pierwszeństwo.

</Question>
<Question title="O ile i18n zwiększa rozmiar mojego bundle'a?">

Znacznie mniej niż rozwiązania oparte na przestrzeniach nazw, ponieważ strona nigdy nie pobiera katalogu, którego nie renderuje. Znaczniki renderowane po stronie serwera rozwiązują treść na serwerze, a kompilator czasu budowy zastępuje wywołania `useIntlayer` dokładnymi wpisami, których używa komponent, dzięki czemu nieużywane klucze i nieużywane języki są usuwane. [Słowniki dynamiczne](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/index.md) dzielą resztę na poszczególne języki. W porównaniu z typowymi alternatywami, Intlayer zmniejsza rozmiar bundle'a i strony nawet o 50%. Zobacz [optymalizację bundle'a](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/bundle_optimization.md) oraz [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/index.md).

- [Słowniki dynamiczne](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/index.md)
- [optymalizację bundle'a](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/index.md)

</Question>
<Question title="Czy mogę zmigrować z i18next, next-intl lub react-i18next bez przepisywania moich komponentów?">

Tak, i są dwie drogi. Możesz migrować treść stopniowo za pomocą [przewodnika migracji z i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_i18next_to_intlayer.md) lub [przewodnika migracji z next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_next-intl_to_intlayer.md). Możesz także zachować obecne API w całości: [adaptery kompatybilności](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/index.md) udostępniają dokładnie to samo API co `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` i `Lingui`, ale zasilane słownikami Intlayer, więc zmieniają się importy, a kod komponentów pozostaje nienaruszony.

- [przewodnika migracji z i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_i18next_to_intlayer.md)
- [przewodnika migracji z next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_next-intl_to_intlayer.md)
- [adaptery kompatybilności](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/index.md)

</Question>
<Question title="Czy mogę zachować moje istniejące pliki tłumaczeń JSON?">

Tak. [Reguła treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md) odczytuje je tam, gdzie leżą: `content: { format: "next-intl" }` dla `/messages/{locale}.json`, i tak samo dla katalogów `i18next`, `react-intl`, `vue-i18n` lub `lingui` (JSON i PO). Pliki pozostają źródłem prawdy: treści wyodrębnione przez kompilator i tłumaczenia AI z `fill` są do nich zapisywane z powrotem. [Pliki per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/per_locale_file.md) pozwalają też dzielić pliki `.content` według języka.

- [reguły treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md)
- [pliki per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/per_locale_file.md)

</Question>
<Question title="Czy muszę przenosić moją zawartość klucz po kluczu?">

Nie. Uruchom `npx intlayer extract`, a Intlayer odczyta Twoje pliki źródłowe, wyodrębni ciągi widoczne dla użytkownika i utworzy plik `.content` obok każdego z nich, dzięki czemu przeglądasz diff zamiast ręcznie kopiować ciągi do katalogu pojedynczo. Zobacz [polecenie extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/extract.md).

- [polecenie extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/extract.md)

W przypadku w pełni zautomatyzowanego procesu [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md) robi to samo w czasie budowania w kodzie JSX, TSX, Vue i Svelte, generując słowniki przy każdej zmianie, dzięki czemu nie ma potrzeby ręcznego zarządzania kluczami. Działa on w oparciu o analizę statyczną, więc ciągi istniejące tylko w czasie wykonywania pozostają poza jego zasięgiem i wymaga kilku adnotacji do odróżnienia tekstu dla użytkownika od logiki aplikacji.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md)

</Question>
<Question title="Jakie narzędzia dla edytora i agentów AI są dostępne?">

Pięć narzędzi, wszystkie opcjonalne:

- **[Rozszerzenie VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md)**: przejście od klucza `useIntlayer` do pliku treści, który go deklaruje, wyodrębnianie treści z komponentu oraz uruchamianie build, fill, test, push i pull z palety poleceń lub dedykowanej karty Intlayer.
- **[Serwer LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/lsp.md)**: taka sama świadomość w dowolnym edytorze obsługującym LSP, z funkcjami przejdź do definicji (go to definition), znajdź wszystkie referencje, podglądem przetłumaczonej wartości po najechaniu kursorem, autouzupełnianiem kluczy i pól oraz ostrzeżeniem, gdy klucz nie jest nigdzie zadeklarowany. Rozpoznaje również wywołania `i18next`, `react-i18next`, `next-intl` i `use-intl`, co ułatwia migrację.
- **[Serwer MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md)**: udostępnia dokumentację i CLI Intlayer dla Cursor, VS Code, Claude Desktop, Claude Code i ChatGPT, dzięki czemu asystent odpowiada na podstawie aktualnej dokumentacji zamiast zgadywać i może samodzielnie wykonywać polecenia, takie jak `intlayer fill`.
- **[Umiejętności agenta (Agent skills)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/agent_skills.md)**: wyspecjalizowane umiejętności, takie jak `intlayer-config`, `intlayer-cli` i `intlayer-content`, oraz po jednej dla każdego frameworka, które uczą agenta konfiguracji routingu i typów węzłów treści.
- **[Wtyczka ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/eslint.md)**: reguła `no-raw-text` oznacza zakodowane na stałe ciągi tekstowe, z dodatkowymi regułami dla statycznych kluczy słownika i nieużywanej zawartości.

</Question>
<Question title="Jak dodać nowy język do mojej aplikacji?">

Dodaj kod języka do tablicy `internationalization.locales`, a następnie uruchom `npx intlayer fill`, aby przetłumaczyć na niego istniejącą treść za pomocą AI. Kompilator automatycznie uwzględni nowy język przy następnym uruchomieniu.

</Question>
<Question title="Jak usunąć prefiks języka z moich adresów URL?">

Ustaw `routing.mode`. Wartość `"no-prefix"` usuwa prefiks języka dla wszystkich lokalizacji, określając aktywny język na podstawie ciasteczka, nagłówka lub domeny. Wartość `"prefix-no-default"` (domyślna) usuwa prefiks tylko dla języka domyślnego, zachowując go dla pozostałych.

</Question>
<Question title="Czy mogę serwować każdy język z jego własnej domeny?">

Tak. Opcja `routing.domains` mapuje każdą lokalizację na nazwę hosta, na przykład `{ pl: 'example.pl', en: 'example.com' }`. Identyfikacja domeny ma pierwszeństwo przed prefiksami ścieżek, a `getMultilingualUrls` generuje pełne adresy URL w metadanych `hreflang`.

</Question>
<Question title="W jaki sposób wykrywany jest język użytkownika?">

Poprzez `routing.storage`, które określa źródła w kolejności ważności: zazwyczaj najpierw URL, potem ciasteczko, a następnie nagłówek `Accept-Language`, powracając do domyślnego języka.

</Question>
<Question title="Co robi opcja routing.enableProxy?">

Kontroluje proxy routingu językowego: middleware, który obsługuje prefiksy i przekierowania. Pozostawiona pusta automatycznie uruchamia proxy w trybie deweloperskim i produkcyjnym. Ustawienie `false` wyłącza je całkowicie, jeśli samodzielnie zarządzasz trasowaniem.

</Question>
<Question title="Jaka jest różnica między importMode static, dynamic i fetch?">

`"static"`, domyślny, importuje słowniki statycznie, więc są wbudowane w bundle i odczytywane synchronicznie. `"dynamic"` importuje je przez Suspense, więc locale jest pobierany tylko wtedy, gdy renderuje go komponent, co sprawdza się przy dużych zbiorach treści. `"fetch"` pobiera je w czasie działania z Live Content i w razie błędu wraca do `"dynamic"`. Zobacz [optymalizację bundla](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/bundle_optimization.md) i [słowniki dynamiczne](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/index.md).

- [optymalizacja bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/bundle_optimization.md)
- [słowniki dynamiczne](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/index.md)

</Question>
<Question title="Gdzie ustawić dostawcę AI i klucz API dla automatycznego tłumaczenia?">

W pliku konfiguracyjnym albo w wierszu poleceń za pomocą `--provider`, `--model` i `--api-key`. Klucz pozostaje Twój: wywołania tłumaczeń idą z Twojej maszyny lub runnera CI bezpośrednio do wybranego dostawcy, więc nic nie przechodzi przez stronę trzecią. Zobacz [polecenie fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/fill.md).

- [polecenie fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/fill.md)

</Question>
<Question title="Czy muszę restartować serwer deweloperski po zmianie konfiguracji?">

Zazwyczaj nie. Watcher Intlayer obserwuje plik `intlayer.config.ts`: po zapisaniu przeładowuje konfigurację i przygotowuje słowniki w tle.

</Question>

</FAQ>
