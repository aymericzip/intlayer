---
createdAt: 2025-08-23
updatedAt: 2026-12-26
priority: 8
title: "Tłumaczenia: funkcja t()"
description: "Deklaruj tłumaczenia dla każdego locale funkcją t() w Intlayer, z typowaniem, które wskazuje brakujące locale podczas budowania."
keywords:
  - Tłumaczenie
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
  - translation
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Przykłady JSON używają klucza `$t`, który zastępuje `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inicjalizacja historii"
author: aymericzip
---

# Tłumaczenie

## Definiowanie tłumaczeń

`t` deklaruje treść w wielu językach. TypeScript zgłasza błąd, gdy brakuje tłumaczenia.

Przykład:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

interface Content {
  welcomeMessage: string;
}

export default {
  key: "multi-lang",
  content: {
    welcomeMessage: t({
      pl: "Witaj w naszej aplikacji",
      en: "Welcome to our application",
      fr: "Bienvenue dans notre application",
      es: "Bienvenido a nuestra aplicación",
    }),
  },
} satisfies Dictionary<Content>;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "multi-lang",
  "content": {
    "welcomeMessage": {
      "$t": {
        "pl": "Witaj w naszej aplikacji",
        "en": "Welcome to our application",
        "fr": "Bienvenue dans notre application",
        "es": "Bienvenido a nuestra aplicación"
      }
    }
  }
}
```

> W plikach `.content.json` i `.content.yaml` klucz `$t` deklaruje tłumaczenie, tak jak `t()` w TypeScript. Zobacz [Węzły treści w JSON i YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/content_file.md#wezły-tresci-w-json-i-yaml).

## Konfiguracja lokalizacji

Ustaw obsługiwane języki w `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.POLISH, Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

## Używanie tłumaczeń w komponentach

<Tabs group="framework">
  <Tab label="React" value="react">

W komponentach React, z `react-intlayer`:

```jsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const MyComponent: FC = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

Komponent renderuje tłumaczenie dla bieżącego locale.

  </Tab>
  <Tab label="Next.js" value="nextjs">

Z `next-intlayer`, w Server Components lub Client Components. Przykład Client Component:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const MyComponent: FC = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

W komponentach Vue, z `vue-intlayer`:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const content = useIntlayer("multi-lang");
</script>

<template>
  <div>
    <p>{{ content.welcomeMessage }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Hook zwraca store Svelte. W komponentach Svelte, z `svelte-intlayer`:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("multi-lang");
</script>

<div>
  <p>{$content.welcomeMessage}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

W komponentach Preact, z `preact-intlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const MyComponent: FC = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

W komponentach SolidJS, z `solid-intlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const MyComponent: Component = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

W komponentach Angular, z `angular-intlayer`:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-my-component",
  template: `
    <div>
      <p>{{ content().welcomeMessage }}</p>
    </div>
  `,
})
export class MyComponent {
  content = useIntlayer("multi-lang");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Z `vanilla-intlayer` subskrybuj zmiany treści:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("multi-lang").onChange((newContent) => {
  document.getElementById("welcome-message")!.textContent =
    newContent.welcomeMessage;
});

// Pierwsze renderowanie
document.getElementById("welcome-message")!.textContent =
  content.welcomeMessage;
```

  </Tab>
</Tabs>

## Często Zadawane Pytania

<FAQ>

<Question title="Co się stanie, gdy w Intlayer brakuje tłumaczenia dla locale?">

TypeScript zgłasza błąd dla każdego brakującego wymaganego locale. Domyślnie wymagane jest każde locale z `locales`; listę można zawęzić przez `requiredLocales` lub poluzować sprawdzanie przez `strictMode`. W runtime Intlayer spada na domyślne locale, więc użytkownik nadal widzi treść. Zobacz [opis konfiguracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md).

</Question>

<Question title="Czy funkcja `t()` w Intlayer tłumaczy obiekty i tablice, a nie tylko stringi?">

Tak. Każde locale w węźle `t()` może zawierać string, obiekt, tablicę lub inny węzeł treści, taki jak `plural()` czy `gender()`. Zachowaj ten sam kształt w każdym locale, aby wartość czytana w komponencie pozostała otypowana. W częściowo przetłumaczonych obiektach Intlayer uzupełnia brakujące klucze z locale zapasowego.

</Question>

<Question title="Jak obsłużyć warianty regionalne, takie jak `en-GB` lub `fr-CA`, w Intlayer?">

Zadeklaruj locale regionalne w `locales`, a potem dodaj jego klucz do `t()`. Intlayer szuka najpierw dokładnego locale (`en-GB`), potem języka bazowego (`en`), a potem locale domyślnego. W treści obiektowej wpis regionalny może wymieniać tylko różniące się klucze, a reszta pochodzi z `en`. Jeśli wariant jest wymaganym locale, TypeScript nadal oczekuje jego klucza.

</Question>

</FAQ>
