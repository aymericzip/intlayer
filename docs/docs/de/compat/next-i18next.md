---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "@intlayer/next-i18next: Kompatibilitätsadapter für next-i18next"
description: "Behalten Sie Ihren next-i18next-Code und liefern Sie ihn mit Intlayer aus: @intlayer/next-i18next installieren, Imports umleiten und sehen, was der Adapter intern ändert."
keywords:
  - next-i18next
  - nextjs
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - next-i18next
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "Spracherkennung von `getT` unter Next.js 14 und 15 sowie die Build-Caller von `getT`, `useT` und `<Trans>` dokumentiert"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Verlauf initialisiert"
author: aymericzip
---

# @intlayer/next-i18next: Kompatibilitätsadapter für next-i18next

Für ein vollständiges und detailliertes Schritt-für-Schritt-Tutorial lesen Sie bitte unsere vollständige [next-i18next Migrationsanleitung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_next-i18next_to_intlayer.md).

- [next-i18next Migrationsanleitung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_next-i18next_to_intlayer.md)

Der Adapter deckt sowohl den Pages Router als auch den App Router ab, und Ihr `next-i18next`-Code bleibt unverändert.

## Was zu tun ist

Um zu beginnen, führen Sie aus:

```bash
npx intlayer init --interactive
```

Dies erstellt die erforderliche Intlayer-Setup-Datei. Um im Hintergrund zu Intlayer zu wechseln, aktualisieren Sie Ihre `next.config.ts`:

```typescript fileName="next.config.ts"
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = {}; // Pages Router: { i18n }

export default withIntlayer(nextConfig);
```

## Was im Hintergrund geschieht

Das `createNextI18nPlugin` kombiniert das native Verhalten von Next.js mit dem Kern-`next-intlayer`-Plugin und injiziert alle erforderlichen Webpack/Turbopack-Aliase für `next-i18next`, `react-i18next` und `i18next`.

- **`serverSideTranslations` & `appWithTranslation`:** `appWithTranslation` umschließt Ihre `App` mit `IntlayerProvider`. `serverSideTranslations` lädt kein JSON in die Page-Props, da die Wörterbücher zur Build-Zeit kompiliert werden: Es gibt nur die `_nextI18Next`-Struktur zurück, die Ihre Seiten erwarten.
- **Client-Hooks:** Delegiert sofort an `@intlayer/react-i18next` und behält alle Formatierungs-, Plural- und verschachtelte Namespace-Funktionen bei.
- **`getT` (App Router):** Die Sprache kommt aus der Option `lng`, dann aus dem Root-Param `localeParamName`, dem Header `headerName`, dem Cookie `cookieName`, der von `next-intlayer` aufgelösten Locale (Header `x-intlayer-locale`, Locale-Cookie, `Accept-Language`) und zuletzt aus `fallbackLng`. Das Plugin aktiviert Root-Params nur, wo Next.js `next/root-params` bereitstellt: Next.js 16 oder Next.js 15 mit `experimental.rootParams` / `cacheComponents`. Unter Next.js 14 und unter 15 ohne dieses Flag importiert `getT` dieses Modul nie, daher braucht der Build keinen Workaround: Übergeben Sie `lng` oder lassen Sie den Proxy den Locale-Header setzen.
- **Build-Optimierung:** Der Build kennt `getT`, `useT` und `<Trans>` aus `next-i18next/server` und `next-i18next/client` und behält und kürzt ihre Wörterbücher wie bei `useIntlayer`.

> Um zu verstehen, woher diese Bibliotheken kommen, lesen Sie die Geschichte von i18n in JavaScript.

- [Die Geschichte von i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/history_of_i18n.md)
