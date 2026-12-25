---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "@intlayer/vue-i18n: Kompatibilitätsadapter für vue-i18n"
description: "Behalten Sie Ihren vue-i18n-Code und liefern Sie ihn mit Intlayer aus: @intlayer/vue-i18n installieren, Imports umleiten und sehen, was der Adapter intern ändert."
keywords:
  - vue-i18n
  - vue
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - vue-i18n
history:
  - version: 9.0.0
    date: 2026-06-13
    changes: "Verlauf initialisiert"
author: aymericzip
---

# @intlayer/vue-i18n: Kompatibilitätsadapter für vue-i18n

Wenn Ihre App `vue-i18n` verwendet, bildet der Compat-Adapter dessen API nach, sodass Sie zu Intlayer wechseln können, ohne Komponenten oder Übersetzungs-Hooks neu zu schreiben.

## Was zu tun ist

Um zu beginnen, führen Sie einfach den Initialisierungsbefehl in Ihrem Projekt aus:

```bash
npx intlayer init --interactive
```

Dadurch wird `intlayer.config.ts` erstellt. Fügen Sie dann das Intlayer-Plugin zu Ihrer Vite-Konfiguration hinzu, um die `vue-i18n`-Importe umzuleiten, und behalten Sie `createI18n()` und `app.use(i18n)` bei: Sie registrieren `$t`, `<i18n-t>` und `v-t`.

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import vueI18nVitePlugin from "@intlayer/vue-i18n/plugin";

export default defineConfig({
  plugins: [vue(), vueI18nVitePlugin()],
});
```

## Was im Hintergrund geschieht

Das `vueI18nVitePlugin` injiziert einen Modul-Alias in Ihren Bundler. Jeder Import von `vue-i18n` in Ihrem Codebase wird transparent zu `@intlayer/vue-i18n` weitergeleitet.

**Im Hintergrund behandelt der Adapter die komplexe `vue-i18n`-Syntax nativ:**

- **Interpolation & Plurale:** Löst `{name}`- und Listen-`{0}`-Interpolationen auf. Pipe-Plurale (`"car | cars"`) werden basierend auf positionaler Semantik in Intlayer-Enumerations-/Plural-Knoten umgewandelt.
- **Formate:** Funktionen wie `d()` und `n()` umhüllen `Intl` im Hintergrund und berücksichtigen die in Ihren Optionen definierten `datetimeFormats` und `numberFormats`.
- **Globaler & lokaler Zustand:** `global.locale` wird einem `WritableComputedRef` zugeordnet, das vom Intlayer-Client unterstützt wird, sodass sich die Reaktivität genau wie erwartet verhält (z.B. `locale.value = 'fr'`).
- **Direktiven:** Die `v-t`-Direktive ist registriert und funktioniert normal.

Ihre App rendert wie zuvor, mit Inhalten aus Ihren Intlayer-Wörterbüchern, besserer Bundle-Optimierung und Studio-Integration. Die Schlüssel werden typgeprüft, sobald Sie `useI18n` aus `@intlayer/vue-i18n` importieren und einen `namespace` übergeben.

> Um zu verstehen, woher diese Bibliotheken kommen, lesen Sie die Geschichte von i18n in JavaScript.

- [Die Geschichte von i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/history_of_i18n.md)
