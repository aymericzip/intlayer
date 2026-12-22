---
createdAt: 2026-01-21
updatedAt: 2026-12-22
priority: 5
title: Dokumentation des useIntlayer-Hooks | solid-intlayer
description: "Nutzen Sie useIntlayer in Solid, um lokalisierte Wörterbuchinhalte per Schlüssel zu lesen, als reaktive Werte, die der Locale folgen."
keywords:
  - useIntlayer
  - Wörterbuch
  - Intlayer
  - intlayer
  - Internationalisierung
  - Dokumentation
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
    changes: "Das zweite Argument jedes Lese-Hooks kann eine Funktion sein, die die Locale oder den Selektor zurückgibt"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Aktualisieren der Solid useIntlayer API-Nutzung auf direkten Eigenschaftszugriff"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Einheitliche Dokumentation für alle Exporte"
author: aymericzip
---

# useIntlayer-Hook-Dokumentation

Der `useIntlayer`-Hook ermöglicht es, lokalisierten Inhalt aus einem Wörterbuch über dessen Schlüssel abzurufen. In Solid gibt dieser Hook eine reaktive **Accessor**-Funktion zurück, die sich aktualisiert, sobald sich die Locale ändert.

## Verwendung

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

## Beschreibung

Der Hook führt die folgenden Aufgaben aus:

1. **Locale-Erkennung**: Er verwendet die aktuelle locale aus dem `IntlayerProvider`-Kontext.
2. **Wörterbuch-Injektion**: Er injiziert automatisch den Inhalt des Wörterbuchs, das dem angegebenen Schlüssel entspricht, unter Verwendung der vom Intlayer-Compiler generierten optimierten Deklarationen.
3. **Reaktivität**: Er gibt einen Solid-Accessor (`Accessor<T>`) zurück, der sich automatisch neu auswertet, wenn sich der globale locale-Zustand ändert.
4. **Übersetzungsverarbeitung**: Es löst den Inhalt basierend auf der erkannten locale auf und verarbeitet dabei alle im Wörterbuch gefundenen Definitionen wie `t()`, `enu()` usw.

## Parameter

- **key**: Der eindeutige Schlüssel des Wörterbuchs (wie in deinen content declaration files definiert).
- **localeOrSelector** (optional): Eine Locale, ein Selektor (`{ variant }`, `{ item }`, optional mit `locale`) oder eine Funktion, die einen davon zurückgibt.

## Reaktiver Selektor

Der Body einer Solid-Komponente läuft nur einmal. Um einem Signal zu folgen, übergib eine Funktion: Der Hook ruft sie in seinem reaktiven Scope auf, und der Inhalt aktualisiert sich, wenn sich das Signal ändert.

```tsx
import { createSignal } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const Hero = () => {
  const [variant, setVariant] = createSignal("default");
  const hero = useIntlayer("hero-banner", () => ({ variant: variant() }));

  return <h1>{hero.headline}</h1>;
};
```

## Rückgabewert

Eine Accessor-Funktion (`() => Content`), die den lokalisierten Inhalt zurückgibt.
