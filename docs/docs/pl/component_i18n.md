---
createdAt: 2024-03-07
updatedAt: 2026-12-26
priority: 8
title: "Jak uczynić komponent React lub Next.js wielojęzycznym"
description: Dowiedz się, jak zadeklarować i pobrać zlokalizowaną treść, aby zbudować wielojęzyczny komponent React lub Next.js z Intlayer.
keywords:
  - i18n
  - komponent
  - react
  - wielojęzyczny
  - next.js
  - intlayer
slugs:
  - doc
  - component
  - i18n
applicationTemplate: https://github.com/aymericzip/intlayer-vite-react-template
youtubeVideo: https://www.youtube.com/watch?v=dS9L7uJeak4
author: aymericzip
---

# Jak uczynić komponent wielojęzycznym (i18n) za pomocą Intlayer

Ten przewodnik pokazuje minimalne kroki, aby uczynić komponent UI wielojęzycznym w dwóch popularnych konfiguracjach:

- React (Vite/SPA)
- Next.js (App Router)

## 1) Zadeklaruj swoją treść (wspólne dla React i Next.js)

Utwórz plik deklaracji treści obok swojego komponentu. Pozwala to trzymać tłumaczenia blisko miejsca ich użycia oraz zapewnia bezpieczeństwo typów.

```ts fileName="component.content.ts"
import { t, type Dictionary } from "intlayer";

const componentContent = {
  key: "component-example",
  content: {
    title: t({
      en: "Hello",
      fr: "Bonjour",
      es: "Hola",
    }),
    description: t({
      en: "A multilingual React component",
      fr: "Un composant React multilingue",
      es: "Un componente React multilingüe",
    }),
  },
} satisfies Dictionary;

export default componentContent;
```

Obsługiwany jest również format JSON, jeśli wolisz pliki konfiguracyjne.

```json fileName="component.content.json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "component-example",
  "content": {
    "title": {
      "$t": { "en": "Hello", "fr": "Bonjour", "es": "Hola" }
    },
    "description": {
      "$t": {
        "en": "A multilingual React component",
        "fr": "Un composant React multilingue",
        "es": "Un componente React multilingüe"
      }
    }
  }
}
```

## 2) Pobierz swoją treść

### Przypadek A, aplikacja React (Vite/SPA)

Domyślne podejście: użyj `useIntlayer`, aby pobrać treść po kluczu.

```tsx fileName="ComponentExample.tsx"
import { useIntlayer } from "react-intlayer";

export function ComponentExample() {
  const content = useIntlayer("component-example");
  return (
    <div>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </div>
  );
}
```

Renderowanie po stronie serwera lub poza providerem: użyj `react-intlayer/server` i przekaż jawnie `locale`, gdy jest to potrzebne.

```tsx fileName="ServerRenderedExample.tsx"
import { useIntlayer } from "react-intlayer/server";

export function ServerRenderedExample({ locale }: { locale: string }) {
  const content = useIntlayer("component-example", locale);
  return (
    <>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </>
  );
}
```

Alternatywa: `useDictionary` może odczytać cały zadeklarowany obiekt, jeśli wolisz umieszczać strukturę w miejscu wywołania.

```tsx fileName="ComponentWithDictionary.tsx"
import { useDictionary } from "react-intlayer";
import componentContent from "./component.content";

export function ComponentWithDictionary() {
  const { title, description } = useDictionary(componentContent);
  return (
    <div>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  );
}
```

### Przypadek B. Next.js (App Router)

Preferuj komponenty serwerowe dla bezpieczeństwa danych i wydajności. Używaj `useIntlayer` z `next-intlayer/server` w plikach serwerowych oraz `useIntlayer` z `next-intlayer` w komponentach klienckich.

```tsx fileName="app/[locale]/example/ServerComponent.tsx"
import { useIntlayer } from "next-intlayer/server";

export default function ServerComponent() {
  const content = useIntlayer("component-example");
  return (
    <>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </>
  );
}
```

```tsx fileName="app/[locale]/example/ClientComponent.tsx"
"use client";

import { useIntlayer } from "next-intlayer";

export function ClientComponent() {
  const content = useIntlayer("component-example");
  return (
    <div>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </div>
  );
}
```

Wskazówka: Dla metadanych strony i SEO możesz również pobierać zawartość za pomocą `getIntlayer` oraz generować wielojęzyczne adresy URL za pomocą `getMultilingualUrls`.

## Dlaczego podejście komponentowe Intlayer jest najlepsze

- **Kolokacja**: Deklaracje treści znajdują się blisko komponentów, co zmniejsza rozbieżności i poprawia ponowne wykorzystanie w systemach projektowych.
- **Bezpieczeństwo typów**: Klucze i struktury są silnie typowane; brakujące tłumaczenia ujawniają się podczas kompilacji, a nie w czasie wykonywania.
- **Server-first**: Działa natywnie w komponentach serwerowych dla lepszego bezpieczeństwa i wydajności.
- **Tree-shaking**: Do bundla trafia tylko zawartość używana przez komponent, co utrzymuje rozmiar bundle'a mały w dużych aplikacjach.
- **DX i narzędzia**: Wbudowane middleware, pomocniki SEO oraz opcjonalny Visual Editor/tłumaczenia AI usprawniają codzienną pracę.

Zobacz porównania i wzorce w przeglądzie skupionym na Next.js: https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/next-i18next_vs_next-intl_vs_intlayer.md

## Często Zadawane Pytania

<FAQ>

<Question title="Jak przetłumaczyć atrybuty alt, placeholder lub aria-label w React?">

Odczytaj `.value` pola treści, czyli zwykły string, jakiego oczekują atrybuty HTML:

```tsx
const content = useIntlayer("component-example");

return (
  <input
    placeholder={content.title.value}
    aria-label={content.description.value}
  />
);
```

Gdy renderujesz pole jako element potomny, użyj go bez `.value`, aby edytor wizualny nadal mógł je wskazać.

</Question>

<Question title="Jak dodać zmienną do przetłumaczonego stringa w React?">

W każdym tłumaczeniu wpisz placeholder `{{name}}` i opakuj je w `insert`, na przykład `insert(t({ en: "Hello {{name}}", fr: "Bonjour {{name}}" }))`. Pole staje się wtedy funkcją: wywołaj w komponencie `content.greeting({ name: "Alice" })`. Każdy język może umieścić zmienną tam, gdzie wymaga tego gramatyka. Zobacz [wstawianie](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/insertion.md).

</Question>

<Question title="Jak obsłużyć liczbę mnogą w wielojęzycznym komponencie React lub Next.js?">

Zadeklaruj węzeł `plural` wewnątrz każdego języka w `t`, z kategoriami używanymi w tym języku (`one`, `few`, `many`, `other`). W komponencie wywołaj pole z liczbą, na przykład `content.openings({ count: 3 })`. Intlayer wybiera kategorię według reguł bieżącego locale i podstawia `{{count}}`. Zobacz [liczbę mnogą](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/plurial.md).

</Question>

</FAQ>

## Powiązane przewodniki i odniesienia

- Konfiguracja React (Vite): https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vite+react.md
- React Router v7: https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_react_router_v7.md
- TanStack Start: https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_tanstack.md
- Konfiguracja Next.js: https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nextjs_16.md
- Dlaczego Intlayer vs. next-intl vs. next-i18next - https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/next-i18next_vs_next-intl_vs_intlayer.md

Te strony zawierają pełną konfigurację, providery, routing oraz pomocniki SEO.
