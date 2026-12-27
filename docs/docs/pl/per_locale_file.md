---
createdAt: 2025-04-18
updatedAt: 2026-12-26
priority: 8
title: "Pliki deklaracji treści dla każdego locale"
description: Dowiedz się, jak deklarować zawartość per locale w Intlayer. Postępuj zgodnie z dokumentacją, aby zrozumieć różne formaty i przypadki użycia.
keywords:
  - Internacjonalizacja
  - Dokumentacja
  - Intlayer
  - Per-Locale
  - TypeScript
  - JavaScript
slugs:
  - doc
  - concept
  - per-locale-file
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inicjalizacja historii"
author: aymericzip
---

# Deklaracja zawartości `Per-Locale` w Intlayer

Intlayer obsługuje dwa sposoby deklarowania wielojęzycznej zawartości:

- Jeden plik ze wszystkimi tłumaczeniami
- Jeden plik na locale (format per-locale)

Pozwala to na:

- Łatwą migrację z innych narzędzi i18n
- Wsparcie dla zautomatyzowanych procesów tłumaczeniowych
- Jasna organizacja tłumaczeń w oddzielnych plikach specyficznych dla locale

## Jeden plik z wieloma tłumaczeniami

Użyj tego formatu, gdy:

- Szybkiej iteracji w kodzie.
- Bezproblemowej integracji z Studio.

Ustaw pole `locale`, aby pisać jeden plik na język:

```tsx fileName="hello-world.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { t, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  content: {
    multilingualContent: t({
      en: "Title of my component",
      es: "Título de mi componente",
    }),
  },
} satisfies Dictionary;

export default helloWorldContent;
```

```js fileName="hello-world.content.cjs" contentDeclarationFormat="commonjs"
const { t } = require("intlayer");

/** @type {import('intlayer').Dictionary} */
const helloWorldContent = {
  key: "hello-world",
  content: {
    multilingualContent: t({
      en: "Title of my component",
      es: "Título de mi componente",
    }),
  },
};

module.exports = helloWorldContent;
```

```json5 fileName="hello-world.pl.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "locale": "pl", // Ważne
  "content": {
    "multilingualContent": "Tytuł mojego komponentu",
  },
}
```

```json fileName="hello-world.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "content": {
    "multilingualContent": {
      "$t": {
        "en": "Title of my component",
        "es": "Título de mi componente"
      }
    }
  }
}
```

> Ważne: pole `locale` mówi Intlayer, jaki język reprezentuje plik.

> Uwaga: w obu formatach nazwa pliku musi pasować do `*.content.{ts,tsx,js,jsx,mjs,cjs,json}`. Przyrostek `.[locale]` to tylko opcjonalna konwencja.

### Globalna konfiguracja dla plików dla poszczególnych lokali

Ustaw domyślne locale plików jednojęzycznych w `intlayer.config.ts`:

```ts
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    locale: Locales.ENGLISH,
  },
};

export default config;
```

Pliki te są wtedy domyślnie angielskie, także pliki `.content` generowane przez polecenie `extract` i kompilator. (Zobacz [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md), [Extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/extract.md).)

- [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md)

## Format per-locale

Idealny do:

- Chcesz wersjonować lub nadpisywać tłumaczenia niezależnie.
- Integrujesz procesy tłumaczeń maszynowych lub ludzkich.

Zalecany w większości przypadków: wszystkie tłumaczenia są w jednym miejscu.

```tsx fileName="hello-world.en.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.ENGLISH, // Ważne
  content: { multilingualContent: "Title of my component" },
} satisfies Dictionary;

export default helloWorldContent;
```

```tsx fileName="hello-world.es.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.SPANISH, // Ważne
  content: { multilingualContent: "Título de mi componente" },
} satisfies Dictionary;

export default helloWorldContent;
```

```json5 fileName="hello-world.es.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "locale": "es", // Ważne
  "content": {
    "multilingualContent": "Título de mi componente",
  },
}
```

> Najlepszy z edytorem wizualnym Intlayer lub przy zarządzaniu tłumaczeniami w kodzie.

## Mieszanie formatów

Oba formaty można łączyć dla tego samego klucza treści. Na przykład:

- Zadeklaruj swoją bazową zawartość statycznie w pliku takim jak index.content.ts.
- Dodaj lub nadpisz konkretne tłumaczenia w osobnych plikach, takich jak index.fr.content.ts lub index.content.json.

Przydatne, gdy:

- Chcesz zdefiniować początkową strukturę zawartości w kodzie.
- Planujesz wzbogacić lub uzupełnić tłumaczenia później, korzystając z Studio lub narzędzi automatycznych.

```bash codeFormat="typescript"
.
└── Components
    └── MyComponent
        ├── index.content.ts
        ├── index.content.json
        └── index.ts
```

### Przykład

Plik jednojęzyczny i plik wielojęzyczny z tym samym kluczem:

```tsx fileName="Components/MyComponent/index.content.ts"
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.ENGLISH,
  content: {
    multilingualContent: "Tytuł mojego komponentu",
    projectName: "Mój projekt",
  },
} satisfies Dictionary;

export default helloWorldContent;
```

```json fileName="Components/MyComponent/index.content.json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "content": {
    "multilingualContent": {
      "$t": {
        "fr": "Titre de mon composant",
        "es": "Título de mi componente"
      }
    }
  }
}
```

Intlayer automatycznie łączy pliki wielojęzyczne i per-locale.

```tsx fileName="Components/MyComponent/index.ts"
import { getIntlayer, Locales } from "intlayer";

const intlayer = getIntlayer("hello-world"); // Domyślny język to ENGLISH, więc zwróci zawartość w języku angielskim

console.log(JSON.stringify(intlayer, null, 2));
// Wynik:
// {
//  "multilingualContent": "Tytuł mojego komponentu",
//  "projectName": "Mój projekt"
// }

const spanishContent = getIntlayer("hello-world", Locales.SPANISH);

console.log(JSON.stringify(spanishContent, null, 2));
// Wynik:
// {
//  "multilingualContent": "Título de mi componente",
//  "projectName": "Mój projekt"
// }

const frenchContent = getIntlayer("hello-world", Locales.FRENCH);

console.log(JSON.stringify(frenchContent, null, 2));
// Wynik:
// {
//  "multilingualContent": "Titre de mon composant",
//  "projectName": "Mój projekt"
// }
```

### Automatyczne generowanie tłumaczeń

Użyj [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md), aby uzupełnić brakujące tłumaczenia wybraną usługą.

- [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md)

## Często Zadawane Pytania

<FAQ>

<Question title="Co się stanie, gdy w Intlayer brakuje tłumaczenia w jednym pliku językowym?">

Brakujące pole jest czytane z Twojego `defaultLocale`. Dla locale regionalnego, takiego jak `fr-CA`, Intlayer najpierw próbuje `fr`. Aby wygenerować brakujące wartości zamiast fallbacku, uruchom `npx intlayer fill`. Zobacz [polecenie fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/fill.md).

</Question>

<Question title="Który plik wygrywa, gdy dwa pliki treści deklarują ten sam klucz i pole?">

Intlayer scala wszystkie słowniki o wspólnym kluczu, więc różne pola się łączą. Dla tego samego pola wygrywa słownik o wyższym `priority`, a słowniki pisane ręcznie nadpisują auto-wypełnione. Domyślnie lokalne pliki nadpisują też treść zdalną. Zobacz [scalanie słowników](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/content_file.md).

</Question>

</FAQ>
