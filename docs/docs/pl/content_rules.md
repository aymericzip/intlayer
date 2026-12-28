---
createdAt: 2026-12-19
updatedAt: 2026-12-27
priority: 8
title: "Reguły treści: gdzie Intlayer odczytuje i zapisuje Twoje tłumaczenia"
description: "Skonfiguruj, gdzie jest treść, za pomocą reguł treści: pliki .content, pliki komunikatów next-intl, i18next, vue-i18n, react-intl lub Lingui, cele ekstrakcji i cele AI fill."
keywords:
  - Reguły treści
  - Konfiguracja
  - Pliki komunikatów
  - next-intl
  - i18next
  - Lingui
  - Kompilator
  - Fill
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - content-rules
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "`content` reguły może zmienić rozszerzenie `.content`, na przykład na `.i18n.ts`. Dodanie `exclude` do reguł, zastępującego `system.excludedPath`; o pominięciu decyduje najdokładniejsza reguła. `code` wskazuje kod spoza projektu lub z pakietu i zastępuje `system.codeDir`. Dodanie reguł treści zastępujących `content.contentDir`, `compiler.output`, `dictionary.fill` i pluginy sync"
author: aymericzip
---

# Reguły treści

Pole `content` w `intlayer.config.ts` mówi Intlayer, gdzie jest Twoja treść. Zastępuje `content.contentDir`, `compiler.output`, `dictionary.fill` oraz pluginy `syncJSON` / `syncPO` z v9.

Każda reguła odpowiada na co najwyżej trzy pytania:

- **`code`**: których komponentów dotyczy, gdy [kompilator](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md) lub `intlayer extract` wyodrębnia z nich stringi?
- **`content`**: gdzie jest treść tych komponentów albo które pliki odczytać?
- **`fill`**: dokąd trafiają tłumaczenia AI?

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  content: [
    {
      code: "src/**/*.tsx",
      content: ({ componentName }) => `./${componentName}.content.ts`,
    },
    {
      code: "src/pages/**/*.tsx",
      format: "i18next",
      content: ({ locale, key }) => `/public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

<iframe title="Twoje pliki JSON i18n, sprawdzone i uzupełnione przez AI" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Spis treści

<TOC/>

## Być może nie potrzebujesz żadnej reguły

Bez `content` Intlayer odczytuje wszystkie pliki `.content.*` projektu (`.ts`, `.tsx`, `.js`, `.json`, `.jsonc`, `.json5`, `.md`, `.mdx`, `.yaml`…), a kompilator zapisuje `./{{fileName}}.content.ts` obok każdego komponentu (`.content.js` w projekcie bez TypeScript).

Pliki `.content.*` są odczytywane niezależnie od dodanych reguł, chyba że któraś z nich [zmienia ich rozszerzenie](#zmiana-rozszerzenia) lub [ogranicza miejsca, w których są szukane](#przepisy). `node_modules`, wyniki buildu (`dist`, `build`, `.next`…) i pliki testowe są domyślnie pomijane.

## Dodanie design systemu

Aby używać komponentów design systemu leżącego poza projektem, dodaj regułę wskazującą jego kod. Dla reszty projektu zachowanie domyślne pozostaje bez zmian.

```ts fileName="intlayer.config.ts"
content: [{ code: "../../packages/design-system/src/**" }],
```

Pliki `.content` obok komponentów design systemu są również odczytywane, a kompilator wyodrębnia ich treść obok nich. Zainstalowany pakiet działa tak samo: `{ code: "@my-org/design-system/dist/**" }`. Pliki `.content` skompilowane do `dist` lub `node_modules` nie są odczytywane, więc żaden słownik nie jest deklarowany dwa razy.

## Zmiana rozszerzenia

Nazwij pliki treści `.i18n.ts` zamiast `.content.ts` za pomocą reguły obejmującej cały projekt:

```ts fileName="intlayer.config.ts"
content: [
  {
    code: "**/*",
    content: ({ componentName }) => `./${componentName}.i18n.ts`,
  },
],
```

Reguła zastępuje domyślne zachowanie: odczytywany jest każdy plik `.i18n.*` (`.i18n.ts`, `.i18n.json`, `.i18n.md`…), kompilator zapisuje pliki `.i18n.ts`, a pliki `.content.*` nie są już odczytywane. Po jej dodaniu zmień nazwy istniejących plików.

Przy węższym `code`, takim jak `src/shop/**`, pliki `.i18n.*` z tego folderu są odczytywane obok plików `.content.*` projektu.

Reguła, której ścieżka kończy się na `.json` lub `.po`, opisuje pliki wiadomości, niezależnie od tego, co stoi przed rozszerzeniem, z wyjątkiem `.content.json`, który pozostaje plikiem treści: `./{{key}}.i18n.json` zawiera tylko wiadomości. Napisz `./{{fileName}}.i18n.{{format}}`, aby pozostawić format otwarty.

## Pomijanie plików

`exclude` wymienia ścieżki pomijane przez regułę, w jej kodzie i w jej treści. Bez niego obowiązuje lista domyślna.

```ts fileName="intlayer.config.ts"
content: [
  // Reszta projektu
  { exclude: ["**/node_modules/**", "**/*.stories.*"] },
  // Design system zachowuje listę domyślną
  { code: "../../packages/design-system/src/**" },
],
```

- Ustawienie `exclude` zastępuje listę domyślną dla tej reguły.
- Reguły bez `code` określają, co pomija reszta projektu.
- Tak jak w `.gitignore`, nazwa (`generated`) obowiązuje na każdej głębokości, a ścieżka (`src/legacy/**`) liczy się od korzenia projektu.
- Folder, od którego zaczyna się glob `code` lub `content`, jest odczytywany nawet wewnątrz pomijanego folderu (`node_modules/@my-org/ui`). Wykluczenia obowiązują poniżej niego.
- Gdy do pliku pasuje kilka reguł, obowiązuje najdokładniejsza i to jej `exclude` decyduje. Szersza reguła ani reszta projektu nigdy nie przywracają pliku, który ona pomija.
- Aby potraktować folder osobno, nadaj mu własną regułę: przy `{ code: "src/**", exclude: ["src/admin"] }` dodanie `{ code: "src/admin/public/**" }` przywraca ten folder.
- `code` nie przyjmuje wzorców `!`: wypisz te ścieżki w `exclude`.

## Akceptowane formy

| Co piszesz                | Co odczytuje Intlayer    |
| ------------------------- | ------------------------ |
| nic                       | zachowanie domyślne      |
| `{ format: 'next-intl' }` | jedna reguła             |
| `[{ … }, { … }]`          | kilka reguł              |
| `[]`                      | tylko pliki `.content.*` |

`content` projektu zastępuje to samo pole jego [presetu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md). Aby je rozszerzyć, zaimportuj preset i rozwiń (spread) jego tablicę.

## Pola reguły

| Pole        | Opis                                                                                                                                       | Domyślnie                           |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------- |
| `code`      | Glob (lub lista globów) komponentów, których wyodrębniona treść podlega tej regule. Może leżeć poza projektem lub w pakiecie.              | brak: reguła jest tylko odczytywana |
| `content`   | Ścieżka lub glob treści.                                                                                                                   | konwencja `format`                  |
| `fill`      | Dokąd trafiają tłumaczenia AI. `false` wyłącza fill dla reguły lub dla jednego locale.                                                     | `content` lub ten sam plik          |
| `key`       | Klucz słownika, na przykład `` ({ key }) => `shop-${key}` `` lub `'common'`.                                                               | według nazwy komponentu             |
| `format`    | Biblioteka, dla której zapisywane są pliki: `next-intl`, `react-intl`, `i18next`, `vue-i18n`, `lingui`, `icu`, `po`, `intlayer`.           | `intlayer`                          |
| `locale`    | Locale pliku, którego ścieżka nie zawiera `{{locale}}`.                                                                                    | `defaultLocale`                     |
| `readOnly`  | Nigdy nie przepisuj tych plików. Tłumaczenia potrzebują wtedy ścieżki `fill`.                                                              | `false`                             |
| `priority`  | Kolejność scalania, gdy kilka źródeł deklaruje ten sam klucz.                                                                              | `0`                                 |
| `name`      | Nazwa źródła w logach i w Studio.                                                                                                          | `content source 1`: jego pozycja    |
| `splitKeys` | Czy każdy klucz najwyższego poziomu pliku jest osobnym słownikiem. `'key-prefix'` dzieli identyfikatory Lingui według pierwszego segmentu. | konwencja `format`                  |
| `exclude`   | Ścieżki pomijane w kodzie i w treści reguły. Ustawienie zastępuje listę domyślną.                                                          | `node_modules`, buildy, testy       |

## Ścieżki i zmienne

Ścieżka to funkcja lub szablon `{{variable}}`. Obie formy są równoważne. W TypeScript lepsza jest funkcja: zmienne są typowane.

<Tabs>
  <Tab label="Funkcja (TypeScript)">

```ts
content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
```

  </Tab>
  <Tab label="Szablon (JSON, JavaScript)">

```json
"content": "/locales/{{locale}}/{{key}}.json"
```

  </Tab>
</Tabs>

Wartości dla `src/pages/home/HeroBanner.tsx`:

| Zmienna              | Wartość          | W `key` |
| -------------------- | ---------------- | ------- |
| `componentName`      | `HeroBanner`     | tak     |
| `fileName`           | `heroBanner`     | tak     |
| `key`                | `hero-banner`    | tak     |
| `componentDirPath`   | `src/pages/home` | tak     |
| `componentFileName`  | `HeroBanner`     | tak     |
| `componentExtension` | `.tsx`           | tak     |
| `componentFormat`    | `ts`             | tak     |
| `locale`             | `fr`             | nie     |
| `extension`          | `.content.ts`    | nie     |
| `format`             | `ts`             | nie     |

Z `format: 'i18next'` szablony akceptują też `{{lng}}` i `{{ns}}`.

Skąd zaczyna się ścieżka:

| Ścieżka zaczyna się od | Reguła z `code`         | Reguła bez `code`       |
| ---------------------- | ----------------------- | ----------------------- |
| `./`, `../`            | folder komponentu       | katalog główny projektu |
| `/` lub nic            | katalog główny projektu | katalog główny projektu |

Funkcja ścieżki pliku komunikatów powinna tylko interpolować swoje zmienne: Intlayer odczytuje klucz z powrotem ze ścieżki pliku.

## Gdy reguły się pokrywają

Kolejność reguł nie ma znaczenia: stosowana jest najbardziej precyzyjna. Intlayer porównuje kolejno liczbę segmentów literalnych, liczbę znaków literalnych, a następnie najmniejszą liczbę `**` i symboli wieloznacznych.

| Plik                      | Reguły                                                | Stosowana                 |
| ------------------------- | ----------------------------------------------------- | ------------------------- |
| `src/pages/home/Hero.tsx` | `src/**/*.tsx`, `src/pages/home/**/*.tsx`             | `src/pages/home/**/*.tsx` |
| `src/components/Hero.tsx` | `src/components/**/*.tsx`, `src/components/Hero.tsx`  | `src/components/Hero.tsx` |
| `locales/fr/home.json`    | `…/{{locale}}/{{key}}.json`, `…/{{locale}}/home.json` | `…/{{locale}}/home.json`  |

Gdy dwie reguły są dokładnie tak samo precyzyjne, stosowana jest ostatnia, a Intlayer wyświetla ostrzeżenie. Aby zobaczyć, która reguła dotyczy pliku i dlaczego:

```bash
npx intlayer config explain src/pages/home/Hero.tsx
```

## Formaty

`format` określa składnię komunikatów, sposób podziału plików na słowniki i ścieżkę domyślną:

| `format`                  | Składnia        | Jeden słownik to                                                                             | Domyślne `content`                     |
| ------------------------- | --------------- | -------------------------------------------------------------------------------------------- | -------------------------------------- |
| brak, `.content.*`        | intlayer        | jeden plik                                                                                   | `./{{fileName}}.content.ts`            |
| `next-intl` (i use-intl)  | ICU             | jeden klucz najwyższego poziomu                                                              | `/messages/{{locale}}.json`            |
| `react-intl`              | ICU             | pierwszy segment identyfikatora                                                              | `/src/i18n/{{locale}}.json`            |
| `i18next` (react-, next-) | i18next         | jeden plik (namespace)                                                                       | `/src/locales/{{locale}}/{{key}}.json` |
| `vue-i18n` (i Nuxt)       | vue-i18n        | jeden plik z `{{key}}`, w przeciwnym razie klucz najwyższego poziomu                         | `/locales/{{locale}}/{{key}}.json`     |
| `lingui`                  | ICU lub gettext | cały katalog                                                                                 | `/src/locales/{{locale}}/{{key}}.po`   |
| `icu`, `po`               | ICU, gettext    | jeden plik z `{{key}}`, w przeciwnym razie klucz najwyższego poziomu (`icu`) lub plik (`po`) | brak: ustaw `content`                  |

Format nazwany od biblioteki to kontrakt: biblioteka odczytuje pliki zapisane przez Intlayer bez Intlayer, brakujące tłumaczenie pozostaje brakujące, aby zadziałał fallback biblioteki, i nie są dodawane żadne metadane Intlayer.

Pliki wiadomości mogą być też napisane w TypeScript lub JavaScript, jako eksport domyślny albo jedyny eksportowany obiekt:

```ts
content: {
  format: "next-intl",
  content: ({ locale }) => `/messages/${locale}.ts`,
},
```

Intlayer edytuje wiadomości zapisane w pliku i zachowuje resztę kodu: importy, typy, `as const`, komentarze. Ścieżka musi zawierać locale albo reguła musi ustawiać `locale`. Wiadomości, które plik importuje lub oblicza, są odczytywane, ale ich zmiana jest błędem: wskaż w regule pliki, które je zawierają, np. `/messages/${locale}/${key}.ts`, gdzie każdy `index.ts` jest pomijany.

Treść, której biblioteka nie potrafi odczytać, powoduje błąd i nigdy nie jest zapisywana w przybliżeniu. Intlayer wskazuje słownik, pole i alternatywę. Sprawdzone z każdą biblioteką:

| Treść                                 | ICU (next-intl, react-intl) | Lingui                      | vue-i18n | i18next |
| ------------------------------------- | --------------------------- | --------------------------- | -------- | ------- |
| tekst, `insert()`, `md()`             | tak                         | tak                         | tak      | tak     |
| `html()` z tagami                     | tak (rich text)             | tak (surowy, dla `<Trans>`) | tak      | tak     |
| `html()` z atrybutami                 | nie                         | tak                         | tak      | tak     |
| `plural()` na `count`                 | tak                         | tak                         | tak      | tak     |
| `plural()` z literalnym `#`           | tak                         | nie                         | tak      | tak     |
| `plural()` na innej zmiennej          | tak                         | tak                         | tak      | nie     |
| `enu()` z dokładnymi liczbami         | tak                         | tak                         | tak      | nie     |
| `enu()` z zakresami (`<=3`), `cond()` | nie                         | nie                         | nie      | nie     |
| `gender()`, `select()`                | tak                         | tak                         | nie      | tak     |
| `nest()` pola                         | nie                         | nie                         | nie      | tak     |
| tekst wokół `plural()` (tablica)      | tak                         | tak                         | nie      | nie     |
| liczby, wartości logiczne             | nie                         | nie                         | nie      | tak     |

Wyodrębniony tekst jest escape'owany pod docelową składnię (`{`, `}`, `'`, `<` w ICU, `{`, `}`, `@`, `|` w vue-i18n). i18next nie ma escape'owania dla `{{` i `$t(`: ekstrakcja zatrzymuje się na nich i proponuje komentarz `intlayer-ignore-next-line`.

## Przepisy

<Tabs>
  <Tab label="Istniejąca biblioteka">

Pozostaw pliki komunikatów biblioteki bez zmian. Stosowana jest domyślna ścieżka formatu:

```ts
content: { format: "next-intl" },
```

  </Tab>
  <Tab label="Własna ścieżka">

```ts
content: {
  format: "i18next",
  content: ({ locale, key }) => `/public/locales/${locale}/${key}.json`,
},
```

`loadPath` w i18next to URL: `/locales/…` często odpowiada plikowi `/public/locales/…`.

  </Tab>
  <Tab label="Stopniowa migracja">

Istniejące pliki zostają, nowy kod przechodzi na pliki `.content`:

```ts
content: [
  { format: "i18next" },
  {
    code: "src/features/**/*.tsx",
    content: ({ fileName }) => `./${fileName}.content.ts`,
  },
],
```

  </Tab>
  <Tab label="Ekstrakcja do next-intl">

Kompilator zapisuje każdy komponent jako klucz w `messages/{{locale}}.json`:

```ts
content: { code: "src/**/*.tsx", format: "next-intl" },
```

  </Tab>
</Tabs>

Inne przypadki:

```ts
// Jeden JSON na obszar, nadal jeden słownik na komponent w bundle
content: [
  {
    code: "src/components/**/*.tsx",
    content: ({ locale }) => `/locales/${locale}/common.json`,
  },
  {
    code: "src/pages/home/**/*.tsx",
    content: ({ locale }) => `/locales/${locale}/home.json`,
  },
],

// Lingui z ekstrakcją, podział według pierwszego segmentu identyfikatora
content: { code: "src/**/*.tsx", format: "lingui", splitKeys: "key-prefix" },

// Jeden JSON na locale obok każdego komponentu
content: {
  code: "src/**/*.tsx",
  content: ({ locale, componentName }) => `./${locale}/${componentName}.json`,
},

// Źródło tylko do odczytu, tłumaczenia zapisywane gdzie indziej
content: {
  content: ({ key }) => `/vendor/en/${key}.json`,
  readOnly: true,
  fill: ({ locale, key }) => `/locales/${locale}/${key}.json`,
},

// Ograniczenie miejsc wyszukiwania plików .content (`contentDir` z v9)
content: [
  { content: "/src/**/*.content.*" },
  { content: "@my-company/design-system/**/*.content.*" },
],
```

## Gdzie zapisywana jest treść

Każdy zapisujący (kompilator, `intlayer extract`, `intlayer fill`, `intlayer pull`, edytor wizualny i rozszerzenie VS Code) stosuje te same zasady:

- istniejący klucz jest zapisywany z powrotem do pliku, który go deklaruje;
- nowy klucz wyodrębniony z komponentu trafia do `content` jego najbardziej precyzyjnej reguły;
- tłumaczenia trafiają do `fill` pliku `.content`, następnie do `fill` reguły, następnie do `content`, jeśli zależy od `{{locale}}`, w przeciwnym razie do tego samego pliku.

Pliki zachowują kolejność kluczy, płaski lub zagnieżdżony kształt, wcięcia, `$schema` i komentarze. We współdzielonym pliku przepisywane są tylko zmienione klucze.

## Migracja z v9

Zaktualizuj pakiety i zmigruj konfigurację TypeScript, JavaScript lub JSON jednym poleceniem:

```bash
npx intlayer@latest upgrade
```

Jeśli Twoje pakiety są już w v10, `npx intlayer config migrate` migruje tylko konfigurację. Konfiguracja bez `content` nie potrzebuje żadnej reguły: domyślnie odczytywane są wszystkie pliki `.content.*`.

| v9                               | v10                                                     |
| -------------------------------- | ------------------------------------------------------- |
| `content.contentDir`             | reguła bez `code`, z globem                             |
| `content.fileExtensions`         | usunięte: odczytywane są wszystkie rozszerzenia         |
| `content.codeDir`                | reguła z `code`, na przykład `{ code: '../ui/src/**' }` |
| `content.excludedPath`           | `exclude` reguł                                         |
| `content.watch`, `formatCommand` | `build.watch`, `build.formatCommand`                    |
| `compiler.output`                | `{ code: '**/*', content }`                             |
| `compiler.dictionaryKeyPrefix`   | `` key: ({ key }) => `prefix-${key}` ``                 |
| `compiler.noMetadata`            | usunięte: pliki komunikatów nie zawierają metadanych    |
| `dictionary.fill`                | `fill` reguły                                           |
| `syncJSON({ source, format })`   | `{ content, format }`                                   |
| `syncPO({ source })`             | `{ content }` ze ścieżką `.po`                          |
| `loadJSON`, `loadPO`             | `{ content, readOnly: true }`                           |
| `location` pluginu               | `name`                                                  |

Pluginy sync nadal działają w v10, z ostrzeżeniem, i zostaną usunięte w przyszłej wersji. Zobacz [informacje o wydaniu v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/releases/v10.md).

## Często Zadawane Pytania

<FAQ>

<Question title="Czy compiler Intlayer może zapisywać wyciągnięte stringi do plików JSON next-intl lub i18next?">

Tak. Dodaj regułę treści z globem `code` i `format` biblioteki, na przykład `content: { code: "src/**/*.tsx", format: "next-intl" }`. Compiler i `intlayer extract` zapisują wtedy stringi tych komponentów w plikach komunikatów tej biblioteki, która nadal może je czytać bez Intlayer. Bez globa `code` nic nie jest do nich wyciągane.

</Question>

<Question title="Jak zablokować skanowanie stories lub folderu legacy przez Intlayer?">

Wymień je w polu `exclude` reguły. Ustawienie `exclude` zastępuje domyślną listę, więc powtórz domyślne wpisy, których nadal potrzebujesz, takie jak `node_modules`, foldery builda i pliki testów:

```ts
content: [
  { exclude: ["**/node_modules/**", "**/dist/**", "**/*.stories.*", "src/legacy/**"] },
],
```

</Question>

<Question title="Dlaczego pliki .content.ts są ignorowane po dodaniu reguły treści?">

Reguła obejmująca cały projekt i wskazująca inne rozszerzenie, na przykład `./${componentName}.i18n.ts` z `code: "**/*"`, zastępuje domyślne zachowanie, więc pliki `.content.*` nie są już czytane. Zmień ich nazwy albo zawęź glob `code` do jednego folderu. Sprawdź też `exclude` w swoich regułach i uruchom `npx intlayer config explain <file>`, aby zobaczyć, która reguła obowiązuje.

</Question>

</FAQ>

## Powiązane

- [Konfiguracja](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md)
- [Kompilator](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md)
- [Auto fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/autoFill.md)
- [Adaptery kompatybilności](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat)
