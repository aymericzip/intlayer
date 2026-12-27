---
createdAt: 2025-02-07
updatedAt: 2026-12-26
priority: 8
title: "Zagnieżdżanie: ponowne użycie treści między słownikami"
description: "Odwołuj się z jednego słownika do innego za pomocą węzła nest() w Intlayer, aby używać wspólnych treści bez duplikowania tłumaczeń."
keywords:
  - Zagnieżdżanie
  - Ponowne wykorzystywanie treści
  - Dokumentacja
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - nesting
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Przykłady JSON używają klucza `$nest`, który zastępuje `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inicjalizacja historii"
author: aymericzip
---

# Zagnieżdżanie / Odwołania do podtreści

## Jak działa zagnieżdżanie

Funkcja `nest()` odwołuje się do treści innego słownika przez jego klucz, bez jej powielania.

## Konfiguracja zagnieżdżania

Zdefiniuj treść do ponownego użycia, a potem zaimportuj ją do innego pliku treści przez `nest()`.

### Słownik podstawowy

Słownik do ponownego użycia:

```typescript fileName="firstDictionary.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { type Dictionary } from "intlayer";

const firstDictionary = {
  key: "key-of-my-first-dictionary",
  content: {
    content: "content",
    subContent: {
      contentNumber: 0,
      contentString: "string",
    },
  },
} satisfies Dictionary;

export default firstDictionary;
```

```json fileName="firstDictionary.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "key-of-my-first-dictionary",
  "content": {
    "content": "content",
    "subContent": {
      "contentNumber": 0,
      "contentString": "string"
    }
  }
}
```

### Odwoływanie się ze słownika bazowego

Odwołaj się do niego z innego pliku treści, do całości lub pojedynczej wartości:

```typescript fileName="secondDictionary.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { nest, type Dictionary } from "intlayer";

const myNestingContent = {
  key: "key-of-my-second-dictionary",
  content: {
    // Odwołanie do całego słownika:
    fullNestedContent: nest("key-of-my-first-dictionary"),
    // Odwołanie do konkretnej zagnieżdżonej wartości:
    partialNestedContent: nest(
      "key-of-my-first-dictionary",
      "subContent.contentNumber"
    ),
  },
} satisfies Dictionary;

export default myNestingContent;
```

```json fileName="secondDictionary.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "key-of-my-second-dictionary",
  "content": {
    "fullNestedContent": { "$nest": "key-of-my-first-dictionary" },
    "partialNestedContent": {
      "$nest": "key-of-my-first-dictionary",
      "$path": "subContent.contentNumber"
    }
  }
}
```

> W plikach `.content.json` i `.content.yaml` `$nest` zawiera klucz wskazanego słownika, a opcjonalny atrybut `$path` ścieżkę do wartości. Zobacz [Węzły treści w JSON i YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/content_file.md#wezły-tresci-w-json-i-yaml).

Drugi argument to opcjonalna ścieżka do wartości wewnątrz wskazanej treści. Bez niej otrzymasz całą treść słownika.

## Używanie zagnieżdżania

<Tabs group="framework">
  <Tab label="React" value="react">

Odczytaj go przez `useIntlayer` z `react-intlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const NestComponent: FC = () => {
  const { fullNestedContent, partialNestedContent } = useIntlayer(
    "key-of-my-second-dictionary"
  );

  return (
    <div>
      <p>Full Nested Content: {JSON.stringify(fullNestedContent)}</p>
      <p>Partial Nested Value: {partialNestedContent}</p>
    </div>
  );
};

export default NestComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

W Client Component odczytaj go przez `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const NestComponent: FC = () => {
  const { fullNestedContent, partialNestedContent } = useIntlayer(
    "key-of-my-second-dictionary"
  );

  return (
    <div>
      <p>Full Nested Content: {JSON.stringify(fullNestedContent)}</p>
      <p>Partial Nested Value: {partialNestedContent}</p>
    </div>
  );
};

export default NestComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Odczytaj go przez `useIntlayer`:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { fullNestedContent, partialNestedContent } = useIntlayer(
  "key-of-my-second-dictionary"
);
</script>

<template>
  <div>
    <p>Full Nested Content: {{ JSON.stringify(fullNestedContent) }}</p>
    <p>Partial Nested Value: {{ partialNestedContent }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Odczytaj go przez `useIntlayer`, a do store'a odwołaj się przez `$`:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("key-of-my-second-dictionary");
</script>

<div>
  <p>Full Nested Content: {JSON.stringify($content.fullNestedContent)}</p>
  <p>Partial Nested Value: {$content.partialNestedContent}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Odczytaj go przez `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const NestComponent: FC = () => {
  const { fullNestedContent, partialNestedContent } = useIntlayer(
    "key-of-my-second-dictionary"
  );

  return (
    <div>
      <p>Full Nested Content: {JSON.stringify(fullNestedContent)}</p>
      <p>Partial Nested Value: {partialNestedContent}</p>
    </div>
  );
};

export default NestComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Odczytaj go przez `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const NestComponent: Component = () => {
  const { fullNestedContent, partialNestedContent } = useIntlayer(
    "key-of-my-second-dictionary"
  );

  return (
    <div>
      <p>Full Nested Content: {JSON.stringify(fullNestedContent)}</p>
      <p>Partial Nested Value: {partialNestedContent}</p>
    </div>
  );
};

export default NestComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Odczytaj go przez `useIntlayer`:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-nest",
  template: `
    <div>
      <p>
        Full Nested Content: {{ JSON.stringify(content().fullNestedContent) }}
      </p>
      <p>Partial Nested Value: {{ content().partialNestedContent }}</p>
    </div>
  `,
})
export class NestComponent {
  content = useIntlayer("key-of-my-second-dictionary");
  JSON = JSON;
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

W `vanilla-intlayer` odczytaj go przez `useIntlayer`:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("key-of-my-second-dictionary").onChange(
  (newContent) => {
    document.getElementById("nested")!.textContent =
      newContent.partialNestedContent;
  }
);

// Pierwsze renderowanie
document.getElementById("nested")!.textContent = content.partialNestedContent;
```

  </Tab>
</Tabs>

## Często Zadawane Pytania

<FAQ>

<Question title="Jak użyć tego samego tłumaczenia w kilku słownikach?">

Zadeklaruj je raz we wspólnym słowniku, na przykład `common`, a potem odwołuj się przez `nest("common", "buttons.save")` tam, gdzie potrzebujesz. Edytujesz jeden string, a każdy słownik, który go zagnieżdża, podąża za zmianą. Odwołanie działa też w plikach JSON i YAML przez `$nest`, więc nie zależy od importu TypeScript.

</Question>

<Question title="Czy zagnieżdżone tłumaczenie podąża za bieżącym locale?">

Tak. Odwołanie `nest()` jest rozwiązywane przy odczycie słownika nadrzędnego, z tym samym locale. Jeśli `common.buttons.save` jest zadeklarowane przez `t()`, odczyt rodzica po francusku zwraca francuski string, więc nie opakowujesz wywołania `nest()` w kolejne `t()`.

</Question>

<Question title="Co się stanie, gdy ścieżka przekazana do `nest()` nie istnieje?">

Intlayer zwraca w miejsce brakującej wartości całą treść wskazanego słownika, więc nieaktualna ścieżka nie rzuca błędu. Jeśli widzisz obiekt lub `[object Object]` tam, gdzie oczekiwałeś stringa, porównaj drugi argument z kluczami słownika docelowego, z kropkami między poziomami, np. `subContent.contentNumber`.

</Question>

</FAQ>

## Dodatkowe zasoby

- [Dokumentacja Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md)
- [Dokumentacja React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_create_react_app.md)
- [Dokumentacja Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nextjs_15.md)
