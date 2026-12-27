---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 8
title: "Treść z pliku: osadzanie plików zewnętrznych"
description: "Osadzaj zewnętrzne pliki, jak markdown czy tekst, w słownikach Intlayer za pomocą funkcji file(), zsynchronizowane z plikiem źródłowym."
keywords:
  - Plik
  - Internacjonalizacja
  - Dokumentacja
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - file
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Przykłady JSON używają klucza `$file`, który zastępuje `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inicjalizacja historii"
author: aymericzip
---

# Zawartość pliku / Osadzanie plików w Intlayer

Funkcja `file()` osadza zewnętrzny plik w słowniku. Intlayer zna plik źródłowy, więc działa z edytorem wizualnym i Studio Intlayer.

## Dlaczego używać `file` zamiast `import`, `require` lub `fs`?

W przeciwieństwie do `import`, `require` czy `fs`, `file` wiąże plik ze słownikiem. Intlayer śledzi go i aktualizuje treść po edycji pliku, co daje lepszą integrację z edytorem wizualnym i Studio.

## Konfiguracja zawartości pliku

Wywołaj `file()` w pliku treści:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { file, type Dictionary } from "intlayer";

const myFileContent = {
  key: "my-key",
  content: {
    myFile: file("./path/to/file.txt"),
  },
} satisfies Dictionary;

export default myFileContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "myFile": {
      "$file": "./path/to/file.txt",
    },
  },
}
```

> W plikach `.content.json` i `.content.yaml` klucz `$file` zawiera ścieżkę do pliku, tak jak `file()` w TypeScript. Zobacz [Węzły treści w JSON i YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/content_file.md#wezły-tresci-w-json-i-yaml).

## Używanie zawartości pliku w komponentach

<Tabs group="framework">
  <Tab label="React" value="react">

Odczytaj go przez `useIntlayer` z `react-intlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const FileComponent: FC = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

W Client Component odczytaj go przez `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const FileComponent: FC = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Odczytaj go przez `useIntlayer`:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { myFile } = useIntlayer("my-key");
</script>

<template>
  <div>
    <pre>{{ myFile }}</pre>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Odczytaj go przez `useIntlayer`, a do store'a odwołaj się przez `$`:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("my-key");
</script>

<div>
  <pre>{$content.myFile}</pre>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Odczytaj go przez `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const FileComponent: FC = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Odczytaj go przez `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const FileComponent: Component = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Odczytaj go przez `useIntlayer`:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-file",
  template: `
    <div>
      <pre>{{ content().myFile }}</pre>
    </div>
  `,
})
export class FileComponent {
  content = useIntlayer("my-key");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

W `vanilla-intlayer` odczytaj go przez `useIntlayer`:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("my-key").onChange((newContent) => {
  document.getElementById("file-content")!.textContent = newContent.myFile;
});

// Pierwsze renderowanie
document.getElementById("file-content")!.textContent = content.myFile;
```

  </Tab>
</Tabs>

## Przykład wielojęzycznego Markdown

Połącz `file` z `t()` i `md()`, aby zadeklarować osobny edytowalny plik Markdown dla każdego języka:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { file, t, md, type Dictionary } from "intlayer";

const myMultilingualContent = {
  key: "my-multilingual-key",
  content: {
    myContent: md(
      t({
        en: file("src/components/test.en.md"),
        fr: file("src/components/test.fr.md"),
        es: file("src/components/test.es.md"),
      })
    ),
  },
} satisfies Dictionary;

export default myMultilingualContent;
```

Treść zależy od języka użytkownika. Edytor wizualny i Studio rozpoznają, że pochodzi z tych plików Markdown, i pozwalają je nadal edytować.

## Różne typy ścieżek

`file` przyjmuje trzy rodzaje ścieżek:

- `file("./path/to/file.txt")` - ścieżka względna wobec bieżącego pliku
- `file("path/to/file.txt")` - ścieżka względna wobec katalogu głównego projektu
- `file("/users/username/path/to/file.txt")` - ścieżka bezwzględna

## Jak Intlayer obsługuje zawartość plików

`file` odczytuje plik modułem `fs` z Node.js i wstawia go do słownika. Z edytorem wizualnym lub Studio Intlayer śledzi powiązanie między nimi, dzięki czemu może:

- Rozpoznać, że treść pochodzi z konkretnego pliku.
- Automatycznie aktualizować zawartość słownika po edycji powiązanego pliku.
- Zapewnić synchronizację między plikiem a słownikiem, zachowując spójność treści.

## Często Zadawane Pytania

<FAQ>

<Question title="Czy funkcja `file()` z Intlayer działa w przeglądarce?">

Tak, ponieważ przeglądarka nigdy nie czyta pliku. `file()` działa w Node.js, gdy Intlayer buduje słowniki: czyta plik jako tekst UTF-8 i zapisuje go w słowniku. Komponent React, Vue lub Svelte dostaje string, bez modułu `fs` i loadera bundlera po stronie klienta.

</Question>

<Question title="Co się stanie, jeśli plik przekazany do `file()` nie istnieje?">

Deklaracja treści nie ładuje się, w wyniku builda pojawia się błąd `File not found`, a słownik z tego pliku nie jest budowany. Sprawdź zapis ścieżki: `./` i `../` są rozwiązywane względem pliku treści, ścieżka bez nich względem katalogu głównego projektu, a ścieżka bezwzględna działa tylko na maszynach z tym samym układem folderów.

</Question>

<Question title="Czy duże pliki ładowane przez `file()` zwiększają rozmiar bundle?">

Tak, tekst pliku staje się częścią słownika, więc długi artykuł waży tyle, co wpisany inline, raz na każdy język. Dla długich dokumentów ustaw `importMode: 'dynamic'` w słowniku, aby ładować go na żądanie i tylko dla bieżącego locale. Zobacz [optymalizację bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/bundle_optimization.md).

</Question>

</FAQ>

## Dodatkowe zasoby

- [Dokumentacja Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md)
- [Dokumentacja React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_create_react_app.md)
- [Dokumentacja Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nextjs_15.md)
- [Dokumentacja treści Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/markdown.md)
- [Dokumentacja treści tłumaczeń](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/translation.md)
