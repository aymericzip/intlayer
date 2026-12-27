---
createdAt: 2025-08-23
updatedAt: 2026-12-26
priority: 8
title: "Function fetching: ładowanie treści z funkcji"
description: "Deklaruj treści Intlayer z funkcji synchronicznych lub asynchronicznych, na przykład aby pobierać tłumaczenia z API podczas budowania."
keywords:
  - Pobieranie funkcji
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
  - function-fetching
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inicjalizacja historii"
author: aymericzip
---

# Pobieranie funkcji

Pole treści może być funkcją synchroniczną lub asynchroniczną. Intlayer wykonuje ją podczas budowania i zapisuje wynik, który musi być obiektem JSON lub prostą wartością, np. ciągiem lub liczbą.

> Uwaga: pobieranie funkcji jest obecnie niedostępne w deklaracjach zawartości JSON oraz w plikach zdalnych deklaracji zawartości.

## Deklaracje funkcji

Funkcja synchroniczna:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import type { Dictionary } from "intlayer";

const functionContent = {
  key: "function-content",
  content: {
    text: () => "To jest zawartość renderowana przez funkcję",
  },
} satisfies Dictionary;

export default functionContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "function-content",
  "content": {
    "text": "To jest zawartość renderowana przez funkcję"
  }
}
```

Funkcja `text` zwraca ciąg. Wyrenderuj go w React pakietem interpretera, np. `react-intlayer`.

## Asynchroniczne pobieranie funkcji

Funkcja asynchroniczna może pobierać dane z zewnętrznego źródła lub zwracać dane testowe.

Ta symuluje pobranie z serwera:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { setTimeout } from "node:timers/promises";
import type { Dictionary } from "intlayer";

const fakeFetch = async (): Promise<string> => {
  // Poczekaj 200ms, aby zasymulować pobieranie z serwera
  return await setTimeout(200).then(
    () => "To jest zawartość pobrana z serwera"
  );
};

const asyncFunctionContent = {
  key: "async-function-content",
  content: { text: fakeFetch },
} satisfies Dictionary;

export default asyncFunctionContent;
```

```plaintext fileName="**/*.content.json" contentDeclarationFormat="json"
Brak możliwości pobrania zawartości z pliku JSON, użyj zamiast tego pliku .ts lub .js
```

`fakeFetch` czeka, aby naśladować czas odpowiedzi serwera. Intlayer wykonuje ją i używa wyniku jako treści `text`.

## Pobieranie zdalnej zawartości

Do pola treści możesz też przypisać promise. Intlayer czeka na niego podczas budowania słowników i wstawia otrzymaną wartość:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import type { Dictionary } from "intlayer";

const remoteContent = {
  key: "remote-content",
  content: {
    externalContent: fetch("https://example.com").then((res) => res.json()),
  },
} satisfies Dictionary;

export default remoteContent;
```

```plaintext fileName="**/*.content.json" contentDeclarationFormat="json"
Brak możliwości pobrania zawartości z pliku JSON, użyj zamiast tego pliku .ts lub .js
```

> Żądanie jest wykonywane w czasie budowania, więc pobrane dane są migawką osadzoną w słowniku. Przebuduj słowniki, aby je odświeżyć.

## Używanie zawartości opartej na funkcjach w komponentach React

W komponencie React wywołaj `useIntlayer` z `react-intlayer` z identyfikatorem treści:

```typescript fileName="**/*.jsx" codeFormat={["typescript", "esm", "commonjs"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const MyComponent: FC = () => {
  const functionContent = useIntlayer("function-content");
  const asyncFunctionContent = useIntlayer("async-function-content");

  return (
    <div>
      <p>{functionContent.text}</p>
      {/* Wyjście: To jest zawartość renderowana przez funkcję */}
      <p>{asyncFunctionContent.text}</p>
      {/* Wyjście: To jest zawartość pobrana z serwera */}
    </div>
  );
};

export default MyComponent;
```

## Często Zadawane Pytania

<FAQ>

<Question title="Jak odświeżyć tłumaczenia pobrane z API?">

Przebuduj słowniki, na przykład poleceniem `npx intlayer build`, lub zrób redeploy. Funkcja działa podczas builda, a jej wynik to migawka, więc zmiana w API nie dociera do działającej aplikacji. Jeśli redaktorzy mają publikować zmiany bez deploymentu, użyj [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/live-sync.md) z Intlayer Studio.

</Question>

<Question title="Czy funkcja treści może otrzymać bieżące locale?">

Nie. Intlayer wywołuje ją bez argumentów, raz dla słownika. Zwróć węzeł `t()` zawierający wszystkie języki, a komponent odczytujący wybierze właściwy.

```typescript
title: async () => {
  const [en, fr] = await Promise.all([getTitle("en"), getTitle("fr")]);
  return t({ en, fr });
},
```

</Question>

<Question title="Czy mogę użyć klucza API w funkcji treści?">

Tak, odczytaj go z `process.env`. Funkcja działa w Node.js na maszynie budującej słowniki i zapisywana jest tylko jej wartość zwracana, więc klucz nie trafia do bundle klienta, chyba że go zwrócisz. Upewnij się, że zmienna jest też zdefiniowana w środowisku builda w CI lub na hostingu.

</Question>

<Question title="Co się stanie, jeśli żądanie API nie powiedzie się podczas builda?">

Jeśli funkcja rzuci wyjątek lub promise zostanie odrzucony, Intlayer loguje błąd i pomija ten słownik, razem z polami statycznymi. Przechwytuj błędy wewnątrz funkcji i zwracaj tekst zapasowy, gdy treść musi zawsze istnieć. Sprawdzaj też status HTTP, bo `fetch` nie odrzuca promise przy 404 ani 500.

</Question>

</FAQ>
