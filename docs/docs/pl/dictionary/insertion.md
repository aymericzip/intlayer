---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 8
title: "Wstawianie: zmienne w przetłumaczonej treści"
description: "Wstawiaj dynamiczne wartości do przetłumaczonych tekstów za pomocą węzła insert() w Intlayer i {{placeholderów}}, typowanych z deklaracji treści."
keywords:
  - Wstawianie
  - Dynamiczna Treść
  - Miejsca na wstawki
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - insertion
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Przykłady JSON używają klucza `$insert`, który zastępuje `nodeType`"
  - version: 8.0.0
    date: 2026-01-18
    changes: "Automatyczna dekoracja treści wstawiania"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inicjalizacja historii"
author: aymericzip
---

# Treść Wstawiania / Wstawianie w Intlayer

## Jak działa wstawianie

Funkcja `insert` oznacza symbole zastępcze w ciągu, takie jak `{{name}}` lub `{{age}}`, które aplikacja wypełnia w czasie działania.

Z React Intlayer lub Next Intlayer przekaż obiekt z wartością dla każdego symbolu. Intlayer wyrenderuje ciąg z podstawionymi wartościami.

## Konfiguracja treści wstawiania

Deklaruj wstawienia w module treści.

<Tabs>
  <Tab label="Ręczne opakowanie" value="manual-wrapping">
    Zadeklaruj wstawienie funkcją `insert`.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
    import { insert, type Dictionary } from "intlayer";

    const myInsertionContent = {
      key: "my-key",
      content: {
        myInsertion: insert("Cześć, mam na imię {{name}} i mam {{age}} lat!"),
      },
    } satisfies Dictionary;

    export default myInsertionContent;
    ```

    ```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
    {
      "$schema": "https://intlayer.org/schema.json",
      "key": "my-key",
      "content": {
        "myInsertion": {
          "$insert": "Cześć, mam na imię {{name}} i mam {{age}} lat!",
        },
      },
    }
    ```

  </Tab>
  <Tab label="Automatyczne wykrywanie" value="automatic-detection">
    Intlayer automatycznie przekształca ciągi zawierające znaczniki wstawiania, takie jak `{{name}}`.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
    import { type Dictionary } from "intlayer";

    const myInsertionContent = {
      key: "my-key",
      content: {
        myInsertion: "Cześć, mam na imię {{name}} i mam {{age}} lat!",
      },
    } satisfies Dictionary;

    export default myInsertionContent;
    ```

    ```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
    {
      "$schema": "https://intlayer.org/schema.json",
      "key": "my-key",
      "content": {
        "myInsertion": "Cześć, mam na imię {{name}} i mam {{age}} lat!",
      },
    }
    ```

  </Tab>
</Tabs>

> W plikach `.content.json` i `.content.yaml` klucz `$insert` deklaruje insercję, tak jak `insert()` w TypeScript. Jego wartością jest string lub węzeł, który go zwraca, na przykład `{ "$insert": { "$t": { … } } }`. Zobacz [Węzły treści w JSON i YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/content_file.md#wezły-tresci-w-json-i-yaml).

## Używanie treści wstawianej z React Intlayer

W komponencie React odczytaj klucz przez `useIntlayer` z `react-intlayer`, a następnie wywołaj wstawienie z obiektem przypisującym każdemu symbolowi wartość.

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const InsertionComponent: FC = () => {
  const { myInsertion } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* Wynik: "Cześć, mam na imię John i mam 30 lat!" */
          myInsertion({ name: "John", age: "30" })
        }
      </p>
      <p>
        {
          /* Możesz ponownie użyć tej samej wstawki z różnymi wartościami */
          myInsertion({ name: "Alice", age: "25" })
        }
      </p>
    </div>
  );
};

export default InsertionComponent;
```

## Często Zadawane Pytania

<FAQ>

<Question title="Jak dodać zmienną do przetłumaczonego stringa w Intlayer?">

Opakuj `t()` w `insert()`. Każdy język umieszcza placeholder tam, gdzie wymaga tego gramatyka:

```ts
greeting: insert(t({ en: "Hello {{name}}", ja: "{{name}}さん、こんにちは" }));
```

W komponencie wywołaj `greeting({ name: "Alice" })`. TypeScript wie wtedy, jakich nazw placeholderów oczekuje węzeł.

</Question>

<Question title="Co się stanie, gdy brakuje wartości placeholdera?">

Intlayer zastępuje placeholder pustym stringiem, więc nawiasy klamrowe nie pojawiają się na ekranie, ale zdanie może brzmieć dziwnie. W TypeScript wygenerowane typy wymieniają oczekiwane nazwy placeholderów i zgłaszają wywołanie, które którąś pomija. Wartości z API mogą w runtime nadal być `undefined`, więc przed przekazaniem nadaj im wartość domyślną.

</Question>

</FAQ>

## Dodatkowe zasoby

Powiązana dokumentacja:

- [Dokumentacja Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md)
- [Dokumentacja React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_create_react_app.md)
- [Dokumentacja Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nextjs_15.md)
