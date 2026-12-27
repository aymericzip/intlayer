---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: useIntlayer Hook Dokumentation | react-intlayer
description: "Nutzen Sie useIntlayer in React, um lokalisierte Wörterbuchinhalte per Schlüssel zu lesen, typisiert aus Ihren Inhaltsdeklarationsdateien."
keywords:
  - useIntlayer
  - Wörterbuch
  - Schlüssel
  - Intlayer
  - Internationalisierung
  - Dokumentation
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
    changes: "Initiale Historie"
author: aymericzip
---

# Dokumentation zum Hook useIntlayer

Mit dem Hook `useIntlayer` rufen Sie lokalisierten Content aus einem Dictionary über dessen Key ab. Er basiert auf `useDictionary`, injiziert aber automatisch eine optimierte Version des Dictionary aus den generierten Deklarationen.

## Verwendung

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

## Beschreibung

Der Hook führt folgende Aufgaben aus:

1. **Locale-Erkennung**: Er verwendet die aktuelle Locale aus dem `IntlayerProvider`-Kontext.
2. **Dictionary-Injektion**: Er injiziert automatisch den Content des Dictionary zum angegebenen Key mithilfe der vom Intlayer-Compiler generierten optimierten Deklarationen.
3. **Übersetzungsverarbeitung**: Er löst den Content anhand der erkannten Locale auf und verarbeitet alle `t()`-, `enu()`- usw. Definitionen im Dictionary.
