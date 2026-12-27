---
createdAt: 2025-02-07
updatedAt: 2026-12-25
priority: 5
title: Hook useDictionary - Dokumentacja React Intlayer
description: "Użyj useDictionary w React, aby zinterpretować zadeklarowany przez siebie obiekt słownika z tłumaczeniami, enumeracjami i nie tylko."
keywords:
  - useDictionary
  - React
  - hook
  - intlayer
  - lokalizacja
  - i18n
  - słownik
  - tłumaczenie
slugs:
  - doc
  - packages
  - react-intlayer
  - useDictionary
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inicjalizacja historii"
author: aymericzip
---

# Dokumentacja hooka useDictionary

Hook `useDictionary` przetwarza obiekt przypominający słownik (z kluczem i treścią) oraz obsługuje zawarte w nim tłumaczenia, enumeracje itp. W przeciwieństwie do `useIntlayer`, przeznaczonego dla wygenerowanych deklaracji słowników, `useDictionary` jest bardziej elastyczny i działa z dowolnym obiektem o strukturze słownika.

## Użycie

```tsx
import { useDictionary } from "react-intlayer";
import { t } from "intlayer";

const MyComponent = () => {
  const content = useDictionary({
    key: "my-key",
    content: {
      myTranslation: t({
        en: "Hello",
        fr: "Bonjour",
      }),
    },
  });

  return (
    <div>
      <p>{content.myTranslation}</p>
    </div>
  );
};
```

## Opis

Hook wykonuje następujące zadania:

1. **Wykrywanie locale**: Używa bieżącego locale z kontekstu `IntlayerProvider`.
2. **Przetwarzanie tłumaczeń**: Rozwiązuje treść na podstawie wykrytego locale, przetwarzając definicje `t()`, `enu()` itp. w obiekcie.
3. **Elastyczna treść**: Działa bezpośrednio na przekazanym obiekcie, więc nadaje się do obiektów spoza zbudowanych wcześniej słowników. Wynik jest memoizowany według `key` słownika i locale, więc sama zmiana `content` nie powoduje ponownego obliczenia.
