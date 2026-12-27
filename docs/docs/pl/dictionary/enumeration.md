---
createdAt: 2025-08-23
updatedAt: 2026-12-26
priority: 8
title: "Zawartość wyliczeniowa: komunikaty zależne od ilości i liczb"
description: "Używaj enumeracji w Intlayer, aby wyświetlać różne treści w zależności od liczby lub zakresu, z węzłem enu() i warunkami takimi jak '<-1' czy '>5'."
keywords:
  - Enumeracja
  - Pluralizacja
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
  - enumeration
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Przykłady JSON używają klucza `$enu`, który zastępuje `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inicjalizacja historii"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=2357s
---

# Enumeracja / Liczba mnoga

<iframe title="Wszystko o i18n: kompletny przewodnik po internacjonalizacji stron" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=2357&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Jak działa enumeracja

Funkcja `enu` przypisuje treść kluczom (liczbom, zakresom lub własnym identyfikatorom). Intlayer wybiera wpis na podstawie przekazanej wartości.

## Konfiguracja enumeracji

Zadeklaruj przypadki w pliku treści, tutaj dla liczby samochodów:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { enu, type Dictionary } from "intlayer";

const carEnumeration = {
  key: "car-count",
  content: {
    numberOfCar: enu({
      "<-1": "Mniej niż minus jeden samochód",
      "-1": "Minus jeden samochód",
      "0": "Brak samochodów",
      "1": "Jeden samochód",
      ">19": "Wiele samochodów",
      ">5": "Kilka samochodów",
      "fallback": "Wartość domyślna", // Opcjonalne
    }),
  },
} satisfies Dictionary;

export default carEnumeration;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "car-count",
  "content": {
    "numberOfCar": {
      "$enu": {
        "<-1": "Mniej niż minus jeden samochód",
        "-1": "Minus jeden samochód",
        "0": "Brak samochodów",
        "1": "Jeden samochód",
        ">19": "Wiele samochodów",
        ">5": "Kilka samochodów",
        "fallback": "Wartość domyślna" // Opcjonalne
      }
    }
  }
}
```

> W plikach `.content.json` i `.content.yaml` klucz `$enu` deklaruje enumerację, tak jak `enu()` w TypeScript. Zobacz [Węzły treści w JSON i YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/content_file.md#wezły-tresci-w-json-i-yaml).

> Kolejność deklaracji jest istotna w enumeracjach Intlayer. Pierwsza pasująca deklaracja jest tą, która zostanie wybrana. Jeśli wiele warunków ma zastosowanie, upewnij się, że są one poprawnie uporządkowane, aby uniknąć nieoczekiwanego zachowania.

> Jeśli nie zostanie zadeklarowana wartość domyślna (`fallback`), funkcja zwróci `undefined`, gdy żaden warunek nie pasuje.

## Używanie enumeracji w komponentach

<Tabs group="framework">
  <Tab label="React" value="react">

Wywołaj węzeł zwrócony przez `useIntlayer` z liczbą:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const CarComponent: FC = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>
        {
          numberOfCar(0) // Wynik: Brak samochodów
        }
      </p>
      <p>
        {
          numberOfCar(6) // Wynik: Kilka samochodów
        }
      </p>
      <p>
        {
          numberOfCar(20) // Wynik: Wiele samochodów
        }
      </p>
      <p>
        {
          numberOfCar(0.01) // Wynik: Wartość domyślna
        }
      </p>
    </div>
  );
};
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Wywołaj węzeł zwrócony przez `useIntlayer` z liczbą:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const CarComponent: FC = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>{numberOfCar(0)}</p>
      <p>{numberOfCar(6)}</p>
      <p>{numberOfCar(20)}</p>
      <p>{numberOfCar(0.01)}</p>
    </div>
  );
};

export default CarComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Wywołaj węzeł zwrócony przez `useIntlayer` z liczbą:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { numberOfCar } = useIntlayer("car-count");
</script>

<template>
  <div>
    <p>{{ numberOfCar(0) }}</p>
    <p>{{ numberOfCar(6) }}</p>
    <p>{{ numberOfCar(20) }}</p>
    <p>{{ numberOfCar(0.01) }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Dostęp do store uzyskuje się przez `$`. Wywołaj węzeł zwrócony przez `useIntlayer` z liczbą:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("car-count");
</script>

<div>
  <p>{$content.numberOfCar(0)}</p>
  <p>{$content.numberOfCar(6)}</p>
  <p>{$content.numberOfCar(20)}</p>
  <p>{$content.numberOfCar(0.01)}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Wywołaj węzeł zwrócony przez `useIntlayer` z liczbą:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const CarComponent: FC = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>{numberOfCar(0)}</p>
      <p>{numberOfCar(6)}</p>
      <p>{numberOfCar(20)}</p>
      <p>{numberOfCar(0.01)}</p>
    </div>
  );
};

export default CarComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Wywołaj węzeł zwrócony przez `useIntlayer` z liczbą:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const CarComponent: Component = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>{numberOfCar(0)}</p>
      <p>{numberOfCar(6)}</p>
      <p>{numberOfCar(20)}</p>
      <p>{numberOfCar(0.01)}</p>
    </div>
  );
};

export default CarComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Wywołaj węzeł zwrócony przez `useIntlayer` z liczbą:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-car",
  template: `
    <div>
      <p>{{ content().numberOfCar(0) }}</p>
      <p>{{ content().numberOfCar(6) }}</p>
      <p>{{ content().numberOfCar(20) }}</p>
      <p>{{ content().numberOfCar(0.01) }}</p>
    </div>
  `,
})
export class CarComponent {
  content = useIntlayer("car-count");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Wywołaj węzeł zwrócony przez `useIntlayer` z liczbą:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("car-count").onChange((newContent) => {
  document.getElementById("cars")!.textContent = newContent.numberOfCar(6);
});

// Pierwsze renderowanie
document.getElementById("cars")!.textContent = content.numberOfCar(6);
```

  </Tab>
</Tabs>

## Łączenie enumeracji z interpolacją (insert) dla liczb porządkowych

Częstym przypadkiem użycia jest wyświetlanie liczb porządkowych (1., 2., 3. miejsce itd. lub 1st, 2nd, 3rd place). Możesz połączyć `enu` z `insert`, aby utworzyć dynamiczną treść dla liczb porządkowych:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { enu, insert, type Dictionary } from "intlayer";

const rankingContent = {
  key: "ranking-component",
  content: {
    ordinal: enu({
      1: insert("{{count}}st place"),
      2: insert("{{count}}nd place"),
      3: insert("{{count}}rd place"),
      fallback: insert("{{count}}th place"),
    }),
  },
} satisfies Dictionary;

export default rankingContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "ranking-component",
  "content": {
    "ordinal": {
      "$enu": {
        "1": {
          "$insert": "{{count}}st place"
        },
        "2": {
          "$insert": "{{count}}nd place"
        },
        "3": {
          "$insert": "{{count}}rd place"
        },
        "fallback": {
          "$insert": "{{count}}th place"
        }
      }
    }
  }
}
```

### Używanie enumeracji liczb porządkowych

<Tabs group="framework">
  <Tab label="React" value="react">

Wywołaj enumerację z ostatnią cyfrą, aby uzyskać sufiks, a następnie przekaż pełną liczbę jako wartość wstawiania:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const RankingComponent: FC<{ count: number }> = ({ count }) => {
  const { ordinal } = useIntlayer("ranking-component");

  // Pobierz ostatnią cyfrę, aby wyznaczyć odpowiedni sufiks
  const lastDigit = Math.abs(count) % 10;

  return (
    <div>
      <p>
        {
          ordinal(lastDigit)({ count }) // np. "5th place" dla count=5
        }
      </p>
    </div>
  );
};
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Wywołaj enumerację z ostatnią cyfrą, aby uzyskać sufiks, a następnie przekaż pełną liczbę jako wartość wstawiania:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const RankingComponent: FC<{ count: number }> = ({ count }) => {
  const { ordinal } = useIntlayer("ranking-component");
  const lastDigit = Math.abs(count) % 10;

  return (
    <div>
      <p>{ordinal(lastDigit)({ count })}</p>
    </div>
  );
};

export default RankingComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Wywołaj enumerację z ostatnią cyfrą, aby uzyskać sufiks, a następnie przekaż pełną liczbę jako wartość wstawiania:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

defineProps<{ count: number }>();

const { ordinal } = useIntlayer("ranking-component");
</script>

<template>
  <div>
    <p>{{ ordinal(Math.abs(count) % 10)({ count }) }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Wywołaj enumerację z ostatnią cyfrą, aby uzyskać sufiks, a następnie przekaż pełną liczbę jako wartość wstawiania:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

export let count: number;

const content = useIntlayer("ranking-component");
$: lastDigit = Math.abs(count) % 10;
</script>

<div>
  <p>{$content.ordinal(lastDigit)({ count })}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Wywołaj enumerację z ostatnią cyfrą, aby uzyskać sufiks, a następnie przekaż pełną liczbę jako wartość wstawiania:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const RankingComponent: FC<{ count: number }> = ({ count }) => {
  const { ordinal } = useIntlayer("ranking-component");
  const lastDigit = Math.abs(count) % 10;

  return (
    <div>
      <p>{ordinal(lastDigit)({ count })}</p>
    </div>
  );
};

export default RankingComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Wywołaj enumerację z ostatnią cyfrą, aby uzyskać sufiks, a następnie przekaż pełną liczbę jako wartość wstawiania:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const RankingComponent: Component<{ count: number }> = (props) => {
  const { ordinal } = useIntlayer("ranking-component");
  const lastDigit = () => Math.abs(props.count) % 10;

  return (
    <div>
      <p>{ordinal(lastDigit())({ count: props.count })}</p>
    </div>
  );
};

export default RankingComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Wywołaj enumerację z ostatnią cyfrą, aby uzyskać sufiks, a następnie przekaż pełną liczbę jako wartość wstawiania:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component, Input } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-ranking",
  template: `
    <div>
      <p>{{ content().ordinal(lastDigit())({ count }) }}</p>
    </div>
  `,
})
export class RankingComponent {
  @Input() count!: number;

  content = useIntlayer("ranking-component");

  lastDigit() {
    return Math.abs(this.count) % 10;
  }
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Wywołaj enumerację z ostatnią cyfrą, aby uzyskać sufiks, a następnie przekaż pełną liczbę jako wartość wstawiania:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("ranking-component");
const lastDigit = Math.abs(5) % 10;

document.getElementById("ranking")!.textContent = content.ordinal(lastDigit)({
  count: 5,
});
```

  </Tab>
</Tabs>

## Często Zadawane Pytania

<FAQ>

<Question title="Jaka jest różnica między `enu()` a `plural()` w Intlayer?">

`enu()` wybiera treść na podstawie liczb i zakresów, które sam zapisujesz, takich jak `0` czy `>5`, i stosuje te same reguły w każdym locale. `plural()` wybiera kategorię CLDR (`one`, `few`, `many`, ...) z aktywnego locale. Używaj `plural()` do form gramatycznych, a `enu()` do progów biznesowych. Zobacz [treść w liczbie mnogiej](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/plurial.md).

</Question>

<Question title="Dlaczego wyliczenie Intlayer zwraca zły wpis?">

Wpisy są sprawdzane w kolejności kluczy obiektu i wygrywa pierwsze dopasowanie. Umieszczaj wąskie zakresy przed szerokimi, na przykład `>19` przed `>5`. JavaScript przesuwa też nieujemne klucze całkowite, takie jak `"0"` czy `"2"`, przed wszystkie pozostałe, niezależnie od kolejności zapisu. Dlatego w `{ "<4": ..., "2": ... }` wartość 2 pasuje do `"2"`.

</Question>

<Question title="Jak wyświetlić liczbę w komunikacie wyliczenia?">

Wpisz w przypadkach placeholder `{{count}}`, opakuj je w `insert()` i wywołaj węzeł z obiektem:

```ts
// content: enu({ "1": insert("{{count}} car"), ">1": insert("{{count}} cars") })
numberOfCar({ count: 6 }); // "6 cars"
```

Wartość `count` jednocześnie wybiera przypadek i wypełnia placeholder.

</Question>

<Question title="Jak przetłumaczyć wyliczenie na kilka języków?">

Opakuj po jednym `enu()` na język w `t()`, aby każde locale mogło określić własne zakresy i sformułowania:

```ts
numberOfCar: t({
  en: enu({ "0": "No cars", ">0": "Some cars" }),
  fr: enu({ "0": "Aucune voiture", ">0": "Des voitures" }),
});
```

Komponent nadal wywołuje `numberOfCar(count)`, a Intlayer zwraca tekst dla bieżącego locale.

</Question>

</FAQ>

## Dodatkowe zasoby

- [Dokumentacja Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md)
- [Dokumentacja React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_create_react_app.md)
- [Dokumentacja Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nextjs_15.md)
