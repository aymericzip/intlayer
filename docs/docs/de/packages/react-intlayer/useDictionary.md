---
createdAt: 2025-02-07
updatedAt: 2026-12-25
priority: 5
title: useDictionary Hook - React Intlayer Dokumentation
description: "Nutzen Sie useDictionary in React, um ein selbst deklariertes Wörterbuchobjekt zu interpretieren, mit aufgelösten Übersetzungen, Enumerationen und mehr."
keywords:
  - useDictionary
  - React
  - hook
  - intlayer
  - lokalisierung
  - i18n
  - wörterbuch
  - übersetzung
slugs:
  - doc
  - packages
  - react-intlayer
  - useDictionary
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historie initialisiert"
author: aymericzip
---

# Dokumentation zum Hook useDictionary

Mit dem Hook `useDictionary` verarbeiten Sie ein dictionary-ähnliches Objekt (mit Key und Content) und dessen Übersetzungen, Aufzählungen usw. Anders als `useIntlayer`, das für generierte Dictionary-Deklarationen gedacht ist, ist `useDictionary` flexibler und funktioniert mit jedem Objekt, das der Dictionary-Struktur folgt.

## Verwendung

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

## Beschreibung

Der Hook führt folgende Aufgaben aus:

1. **Locale-Erkennung**: Er verwendet die aktuelle Locale aus dem `IntlayerProvider`-Kontext.
2. **Übersetzungsverarbeitung**: Er löst den Content anhand der erkannten Locale auf und verarbeitet alle `t()`-, `enu()`- usw. Definitionen im Objekt.
3. **Flexibler Content**: Er arbeitet direkt mit dem übergebenen Objekt und eignet sich so für Objekte, die nicht zu den vorgebauten Dictionaries gehören. Das Ergebnis wird nach Dictionary-`key` und Locale memoisiert; eine reine Änderung von `content` berechnet es also nicht neu.
