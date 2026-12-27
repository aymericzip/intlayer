---
createdAt: 2025-02-07
updatedAt: 2026-12-26
priority: 8
title: "Treść warunkowa w Intlayer"
description: "Wyświetlaj różne treści w zależności od warunku logicznego za pomocą węzła cond() w Intlayer, deklarowanego raz i rozwiązywanego przy renderowaniu."
keywords:
  - Zawartość warunkowa
  - Treść warunkowa
  - Dynamiczne renderowanie
  - Dokumentacja
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - condition
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Przykłady JSON używają klucza `$cond`, który zastępuje `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inicjalizacja historii"
author: aymericzip
---

# Zawartość warunkowa / Warunek w Intlayer

## Jak działa warunek

Funkcja `cond()` przypisuje treść do warunku (zwykle boolean). W React Intlayer lub Next Intlayer wartość przekazana w czasie działania wybiera pasującą treść.

## Konfiguracja zawartości warunkowej

Zadeklaruj warunki w pliku treści:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { cond, type Dictionary } from "intlayer";

const myConditionalContent = {
  key: "my-key",
  content: {
    myCondition: cond({
      true: "moja treść, gdy prawda",
      false: "moja treść, gdy fałsz",
      fallback: "treść domyślna (fallback)", // Opcjonalne
    }),
  },
} satisfies Dictionary;

export default myConditionalContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "myCondition": {
      "$cond": {
        "true": "moja treść, gdy prawda",
        "false": "moja treść, gdy fałsz",
        "fallback": "treść domyślna (fallback)", // Opcjonalne
      },
    },
  },
}
```

> W plikach `.content.json` i `.content.yaml` klucz `$cond` deklaruje warunek, tak jak `cond()` w TypeScript. Zobacz [Węzły treści w JSON i YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/content_file.md#wezły-tresci-w-json-i-yaml).

> Bez `fallback` przy niedopasowanym warunku używany jest ostatni zadeklarowany klucz.

## Używanie zawartości warunkowej

<Tabs group="framework">
  <Tab label="React" value="react">

Wywołaj węzeł zwrócony przez `useIntlayer` (z `react-intlayer`), podając warunek:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const ConditionalComponent: FC = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* Wynik: moja treść, gdy prawda */
          myCondition(true)
        }
      </p>
      <p>
        {
          /* Wynik: moja treść, gdy fałsz */
          myCondition(false)
        }
      </p>
      <p>
        {
          /* Wynik: treść domyślna (fallback) */
          myCondition("")
        }
      </p>
      <p>
        {
          /* Wynik: treść domyślna (fallback) */
          myCondition(undefined)
        }
      </p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

W Client Component odczytaj go przez `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const ConditionalComponent: FC = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>{myCondition(true)}</p>
      <p>{myCondition(false)}</p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Odczytaj go przez `useIntlayer`:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { myCondition } = useIntlayer("my-key");
</script>

<template>
  <div>
    <p>{{ myCondition(true) }}</p>
    <p>{{ myCondition(false) }}</p>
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
  <p>{$content.myCondition(true)}</p>
  <p>{$content.myCondition(false)}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Odczytaj go przez `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const ConditionalComponent: FC = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>{myCondition(true)}</p>
      <p>{myCondition(false)}</p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Odczytaj go przez `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const ConditionalComponent: Component = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>{myCondition(true)}</p>
      <p>{myCondition(false)}</p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Odczytaj go przez `useIntlayer`:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-conditional",
  template: `
    <div>
      <p>{{ content().myCondition(true) }}</p>
      <p>{{ content().myCondition(false) }}</p>
    </div>
  `,
})
export class ConditionalComponent {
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
  document.getElementById("true-content")!.textContent =
    newContent.myCondition(true);
  document.getElementById("false-content")!.textContent =
    newContent.myCondition(false);
});

// Pierwsze renderowanie
document.getElementById("true-content")!.textContent =
  content.myCondition(true);
document.getElementById("false-content")!.textContent =
  content.myCondition(false);
```

  </Tab>
</Tabs>

## Często Zadawane Pytania

<FAQ>

<Question title="Jak przetłumaczyć komunikat warunkowy, np. zalogowany lub wylogowany, w React?">

Użyj `t()` wewnątrz każdej gałęzi `cond()`, a potem przekaż wartość logiczną z komponentu:

```ts
status: cond({
  true: t({ en: "Signed in", fr: "Connecté" }),
  false: t({ en: "Signed out", fr: "Déconnecté" }),
});
```

`status(isLoggedIn)` zwraca pasujący tekst w bieżącym locale.

</Question>

<Question title="Jaka jest różnica między `cond()`, `enu()` i `select()` w Intlayer?">

Różni się przekazywana wartość. `cond()` przyjmuje wartość logiczną, `enu()` liczbę i dopasowuje dokładne wartości lub zakresy, a `select()` string, taki jak status czy rola. Dla wariantów męskich i żeńskich istnieje też `gender()`. Zobacz [wyliczenia](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/enumeration.md) i [select](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/select.md).

</Question>

<Question title="Czy mogę przekazać do `cond()` obiekt lub zmienną użytkownika?">

`cond()` oczekuje wartości logicznej, więc najpierw ją skonwertuj: `myCondition(Boolean(user))` lub `myCondition(items.length > 0)`. Dzięki temu test zostaje w kodzie aplikacji, a oba teksty w pliku treści. Przy więcej niż dwóch stanach, takich jak ładowanie, pusto i gotowe, `select()` sprawdza się lepiej niż zagnieżdżone warunki.

</Question>

</FAQ>

## Dodatkowe zasoby

- [Dokumentacja Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md)
- [Dokumentacja React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_create_react_app.md)
- [Dokumentacja Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nextjs_15.md)
