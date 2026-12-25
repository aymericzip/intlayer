---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "@intlayer/i18next: Kompatibilitätsadapter für i18next"
description: "Behalten Sie Ihren i18next-Code und liefern Sie ihn mit Intlayer aus: @intlayer/i18next installieren, Imports umleiten und sehen, was der Adapter intern ändert."
keywords:
  - i18next
  - vanilla
  - javascript
  - typescript
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - i18next
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "Astro-Einrichtung hinzugefügt"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Verlauf initialisiert"
author: aymericzip
---

# @intlayer/i18next: Kompatibilitätsadapter für i18next

Für ein detailliertes Schritt-für-Schritt-Tutorial lesen Sie bitte unsere vollständige [i18next Migrationsanleitung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_i18next_to_intlayer.md).

- [i18next Migrationsanleitung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_i18next_to_intlayer.md)

`@intlayer/i18next` bildet das zentrale Laufzeitverhalten von `i18next` nach: Ihre Vanilla-Anwendungen und internen Module behalten dieselbe Syntax.

## Was zu tun ist

Um zu beginnen, initialisieren Sie Intlayer in Ihrem Projekt:

```bash
npx intlayer init --interactive
```

Wenn Sie Vite verwenden, fügen Sie das Intlayer-Plugin hinzu, um Imports zu `@intlayer/i18next` weiterzuleiten:

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { i18nextVitePlugin } from "@intlayer/i18next/plugin";

export default defineConfig({
  plugins: [i18nextVitePlugin()],
});
```

### Astro

`astro-intlayer` fügt das Vite-Plugin von Intlayer bereits hinzu und erkennt `@intlayer/i18next` nach der Installation: Fügen Sie `i18nextVitePlugin()` nicht hinzu. Der Alias behält die `i18next`-Imports Ihres Codes bei:

```ts fileName="astro.config.mjs"
import { defineConfig } from "astro/config";
import { intlayer } from "astro-intlayer";

export default defineConfig({
  integrations: [intlayer()],
  vite: {
    resolve: { alias: { i18next: "@intlayer/i18next" } },
  },
});
```

## Was im Hintergrund geschieht

Das `i18nextVitePlugin` aliasiert `i18next`-Imports zu `@intlayer/i18next` und vermeidet so Bundle-Aufblähung durch JSON-Datei-Einschlüsse.

- **Instanzkonfiguration:** `createInstance` analysiert und wendet Namespace-Fallbacks korrekt an und nutzt dabei Intlayers Kompilierungs-Pipeline für den Wörterbuchabruf.
- **Interpolation:** Native Unterstützung für `{{name}}`-Ersetzungen und rekursives `$t(key)`-Verschachteln.
- **Kontext & Plurale:** Identifiziert und löst Suffix-Formate wie `key_male` und `key_one`/`key_other` auf, die gegen Standard-`Intl.PluralRules` ausgewertet werden.
- **Rückgabeobjekte:** Der Modus `returnObjects: true` extrahiert sicher Bäume aus Intlayer-Wörterbüchern.
- **Typisierung:** Die Schlüssel und Rückgabetypen von `getFixedT` stammen aus Ihren Intlayer-Wörterbüchern. Auch Schlüssel aus den Namespaces, die in `CustomTypeOptions['fallbackNS']` von i18next deklariert sind, bestehen die Typprüfung.

> Um zu verstehen, woher diese Bibliotheken kommen, lesen Sie die Geschichte von i18n in JavaScript.

- [Die Geschichte von i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/history_of_i18n.md)
