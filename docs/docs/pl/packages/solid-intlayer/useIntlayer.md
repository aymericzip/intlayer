---
createdAt: 2026-01-21
updatedAt: 2026-12-22
priority: 5
title: Dokumentacja hooka useIntlayer | solid-intlayer
description: "Użyj useIntlayer w Solid, aby odczytać zlokalizowaną treść słownika po kluczu jako reaktywne wartości podążające za locale."
keywords:
  - useIntlayer
  - słownik
  - Intlayer
  - intlayer
  - Internacjonalizacja
  - Dokumentacja
  - Solid
  - Solid.js
slugs:
  - doc
  - packages
  - solid-intlayer
  - useIntlayer
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "Drugi argument każdego hooka odczytu może być funkcją zwracającą locale lub selektor"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Aktualizacja użycia API useIntlayer w Solid do bezpośredniego dostępu do właściwości"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Zunifikowana dokumentacja dla wszystkich eksportów"
author: aymericzip
---

# Dokumentacja hooka useIntlayer

Hook `useIntlayer` pozwala pobierać zlokalizowaną zawartość ze słownika za pomocą jego klucza. W Solid hook ten zwraca reaktywną funkcję **accessor**, która aktualizuje się za każdym razem, gdy zmienia się locale.

## Użycie

```tsx
import { useIntlayer } from "solid-intlayer";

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
2. **Wstrzykiwanie słownika**: Automatycznie wstrzykuje zawartość słownika odpowiadającego podanemu kluczowi, korzystając ze zoptymalizowanych deklaracji wygenerowanych przez kompilator Intlayer.
3. **Reaktywność**: Zwraca Solid accessor (`Accessor<T>`), który automatycznie ponownie ewaluowany, gdy zmienia się globalny stan locale.
4. **Przetwarzanie tłumaczeń**: rozwiązuje zawartość na podstawie wykrytego locale, przetwarzając wszelkie definicje `t()`, `enu()`, itp., znalezione w słowniku.

## Parametry

- **key**: Unikalny klucz słownika (zgodny z definicją w twoich plikach deklaracji treści).
- **localeOrSelector** (opcjonalnie): Locale, selektor (`{ variant }`, `{ item }`, opcjonalnie z `locale`) albo funkcja zwracająca jedno z nich.

## Reaktywny selektor

Ciało komponentu Solid wykonuje się tylko raz. Aby podążać za sygnałem, przekaż funkcję: hook wywołuje ją w swoim reaktywnym zakresie, więc treść aktualizuje się, gdy sygnał się zmienia.

```tsx
import { createSignal } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const Hero = () => {
  const [variant, setVariant] = createSignal("default");
  const hero = useIntlayer("hero-banner", () => ({ variant: variant() }));

  return <h1>{hero.headline}</h1>;
};
```

## Zwraca

Funkcja accessor (`() => Content`) zwracająca zlokalizowaną zawartość.
