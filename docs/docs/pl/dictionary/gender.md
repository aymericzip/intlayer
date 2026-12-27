---
createdAt: 2025-07-27
updatedAt: 2026-12-26
priority: 8
title: "Treść zależna od płci w Intlayer"
description: "Dopasuj komunikaty do płci czytelnika za pomocą węzła gender() w Intlayer: wariant męski, żeński i domyślny w jednym miejscu."
keywords:
  - Treści oparte na płci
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
  - gender
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Przykłady JSON używają klucza `$gender`, który zastępuje `nodeType`"
  - version: 5.7.2
    date: 2025-07-27
    changes: "Wprowadzenie treści opartych na płci"
author: aymericzip
---

# Treści oparte na płci / Płeć w Intlayer

## Jak działa płeć

Funkcja `gender()` przypisuje treść do wartości płci (`male`, `female`). W React Intlayer lub Next Intlayer płeć przekazana w czasie działania wybiera pasującą treść.

## Konfiguracja treści opartych na płci

Zadeklaruj warianty płci w pliku treści:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { gender, type Dictionary } from "intlayer";

const myGenderContent = {
  key: "my-key",
  content: {
    myGender: gender({
      male: "moja treść dla użytkowników płci męskiej",
      female: "moja treść dla użytkowniczek płci żeńskiej",
      fallback: "moja treść, gdy płeć nie jest określona", // Opcjonalne
    }),
  },
} satisfies Dictionary;

export default myGenderContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "myGender": {
      "$gender": {
        "male": "moja treść dla użytkowników płci męskiej",
        "female": "moja treść dla użytkowniczek płci żeńskiej",
        "fallback": "moja treść, gdy płeć nie jest określona", // Opcjonalne
      },
    },
  },
}
```

> W plikach `.content.json` i `.content.yaml` klucz `$gender` deklaruje węzeł płci, tak jak `gender()` w TypeScript. Zobacz [Węzły treści w JSON i YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/content_file.md#wezły-tresci-w-json-i-yaml).

> Bez `fallback` przy braku płci lub nieznanej płci używany jest ostatni zadeklarowany klucz.

## Używanie treści zależnych od płci

<Tabs group="framework">
  <Tab label="React" value="react">

Wywołaj węzeł zwrócony przez `useIntlayer` (z `react-intlayer`), podając płeć:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* Wynik: moja treść dla użytkowników płci męskiej */
          myGender("male")
        }
      </p>
      <p>
        {
          /* Wynik: moja treść dla użytkowniczek płci żeńskiej */
          myGender("female")
        }
      </p>
      <p>
        {
          /* Wynik: moja treść dla użytkowników płci męskiej */
          myGender("m")
        }
      </p>
      <p>
        {
          /* Wynik: moja treść dla użytkowniczek płci żeńskiej */
          myGender("f")
        }
      </p>
      <p>
        {
          /* Wynik: moja treść, gdy płeć nie jest określona */
          myGender("")
        }
      </p>
      <p>
        {
          /* Wynik: moja treść, gdy płeć nie jest określona */
          myGender(undefined)
        }
      </p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

W Client Component odczytaj go przez `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>{myGender("male")}</p>
      <p>{myGender("female")}</p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Odczytaj go przez `useIntlayer`:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { myGender } = useIntlayer("my-key");
</script>

<template>
  <div>
    <p>{{ myGender("male") }}</p>
    <p>{{ myGender("female") }}</p>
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
  <p>{$content.myGender("male")}</p>
  <p>{$content.myGender("female")}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Odczytaj go przez `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>{myGender("male")}</p>
      <p>{myGender("female")}</p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Odczytaj go przez `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const GenderComponent: Component = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>{myGender("male")}</p>
      <p>{myGender("female")}</p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Odczytaj go przez `useIntlayer`:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-gender",
  template: `
    <div>
      <p>{{ content().myGender("male") }}</p>
      <p>{{ content().myGender("female") }}</p>
    </div>
  `,
})
export class GenderComponent {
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
  document.getElementById("male-content")!.textContent =
    newContent.myGender("male");
  document.getElementById("female-content")!.textContent =
    newContent.myGender("female");
});

// Pierwsze renderowanie
document.getElementById("male-content")!.textContent = content.myGender("male");
document.getElementById("female-content")!.textContent =
  content.myGender("female");
```

  </Tab>
</Tabs>

## Często Zadawane Pytania

<FAQ>

<Question title="Jak obsłużyć płeć niebinarną lub nieznaną w Intlayer?">

Węzeł `gender()` zna `male`, `female` i `fallback`. W `fallback` napisz zdanie neutralne płciowo, które zostanie użyte, gdy płeć nie jest podana lub jest nieznana. Jeśli produkt przechowuje więcej wartości i każda potrzebuje własnego tekstu, użyj [węzła `select()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/select.md), który akceptuje dowolne przypadki stringowe.

</Question>

<Question title="Jak tłumaczyć komunikaty zależne od płci na francuski, hiszpański i inne języki?">

Umieść `t()` w każdym przypadku płci. Języki, które nie odmieniają zdania, powtarzają ten sam tekst:

```ts
welcome: gender({
  male: t({ en: "Welcome", fr: "Bienvenu" }),
  female: t({ en: "Welcome", fr: "Bienvenue" }),
  fallback: t({ en: "Welcome", fr: "Bienvenue à vous" }),
});
```

</Question>

<Question title="Czy mogę połączyć płeć ze zmienną, np. imieniem użytkownika?">

Tak. Zadeklaruj każdy przypadek za pomocą [`insert()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/insertion.md), na przykład `female: insert("{{name}} updated her profile")`. W komponencie najpierw wybierz płeć, a potem przekaż wartości: `profileUpdate("female")({ name: "Alice" })`. Możesz też opakować `t()` w `insert()`, aby przetłumaczyć każdy przypadek.

</Question>

</FAQ>

## Dodatkowe zasoby

- [Dokumentacja Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md)
- [Dokumentacja React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_create_react_app.md)
- [Dokumentacja Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nextjs_15.md)
