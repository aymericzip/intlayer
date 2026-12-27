---
createdAt: 2025-08-23
updatedAt: 2026-12-25
priority: 5
title: Dokumentacja hooka useIntlayer | react-intlayer
description: "Użyj useIntlayer w React, aby odczytać zlokalizowaną treść słownika po kluczu, typowaną z plików deklaracji treści."
keywords:
  - useIntlayer
  - słownik
  - klucz
  - Intlayer
  - Internacjonalizacja
  - Dokumentacja
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - packages
  - react-intlayer
  - useIntlayer
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inicjalizacja historii"
author: aymericzip
---

# Dokumentacja hooka useIntlayer

Hook `useIntlayer` pobiera zlokalizowaną treść ze słownika na podstawie jego klucza. Opiera się na `useDictionary`, ale automatycznie wstrzykuje zoptymalizowaną wersję słownika z wygenerowanych deklaracji.

## Użycie

```tsx
import { useIntlayer } from "react-intlayer";

const MyComponent = () => {
  const content = useIntlayer("my-dictionary-key");

  return (
    <div>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </div>
  );
};
```

## Opis

Hook wykonuje następujące zadania:

1. **Wykrywanie locale**: Używa bieżącego locale z kontekstu `IntlayerProvider`.
2. **Wstrzykiwanie słownika**: Automatycznie wstrzykuje treść słownika odpowiadającego podanemu kluczowi, korzystając ze zoptymalizowanych deklaracji generowanych przez kompilator Intlayer.
3. **Przetwarzanie tłumaczeń**: Rozwiązuje treść na podstawie wykrytego locale, przetwarzając definicje `t()`, `enu()` itp. w słowniku.
