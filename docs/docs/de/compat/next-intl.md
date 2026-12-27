---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/next-intl: Kompatibilitätsadapter für next-intl"
description: "Behalten Sie Ihren next-intl-Code und liefern Sie ihn mit Intlayer aus: @intlayer/next-intl installieren, Imports umleiten und sehen, was der Adapter intern ändert."
keywords:
  - next-intl
  - nextjs
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - next-intl
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Plugin in `createNextIntl()` umbenannt"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Verlauf initialisiert"
author: aymericzip
---

# @intlayer/next-intl: Kompatibilitätsadapter für next-intl

Für ein vollständiges und detailliertes Schritt-für-Schritt-Tutorial lesen Sie bitte unsere vollständige [next-intl Migrationsanleitung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_next-intl_to_intlayer.md).

- [next-intl Migrationsanleitung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_next-intl_to_intlayer.md)

Beim Umstieg von `next-intl` auf Intlayer bleiben Routing und Syntax Ihrer Anwendung erhalten.

## Was zu tun ist

Führen Sie den folgenden Befehl in Ihrem Repository aus:

```bash
npx intlayer init --interactive
```

Dadurch wird eine `intlayer.config.ts` erstellt. Verwenden Sie in Ihrer `next.config.ts` den Plugin-Wrapper, um die `next-intl`-Aliase nahtlos zu `@intlayer/next-intl` weiterzuleiten.

```diff fileName="next.config.ts"
  import type { NextConfig } from "next";
- import createNextIntlPlugin from "next-intl/plugin";
+ import { createNextIntl } from "@intlayer/next-intl/plugin";

- const withNextIntl = createNextIntlPlugin();
+ const withIntlayer = createNextIntl();

  const nextConfig: NextConfig = {};

- export default withNextIntl(nextConfig);
+ export default withIntlayer(nextConfig);
```

## Was im Hintergrund geschieht

Der Bundler-Wrapper leitet `next-intl`, `/server`, `/routing`, `/navigation` und `/middleware` auf `@intlayer/next-intl` um: `Link`, `redirect` und `usePathname` kommen also ebenfalls aus dem Adapter. Als `next-intl` belassene Importe behalten dessen Typen: Benennen Sie sie in `@intlayer/next-intl` um, damit die Schlüssel anhand Ihrer Wörterbücher typisiert werden.

- **ICU-Laufzeit:** Plurale (`=0`, `one`, `other`), select/selectordinal, `#` und formatierte Argumente (`{ts, date, long}`) funktionieren: Die Content-Regel wandelt sie beim Build um, und der Adapter wertet sie aus.
- **`useTranslations()` & `getTranslations()`:** Ohne Namespace benennt das erste Schlüsselsegment das Wörterbuch. Ein verschachtelter Namespace (`about.counter`) wird in ein Wörterbuch und ein Schlüsselpräfix aufgeteilt.
- **Rich Formatting:** `t.rich()` gibt React-Knoten zurück und `t.markup()` einen String, jeweils aus `<tag>chunks</tag>`-Markup.
- **`useFormatter`:** `relativeTime`, `list`, `dateTimeRange` und die übrigen Formatter nutzen natives `Intl`. Benannte Formate werden aus den an `createFormatter` übergebenen `formats` gelesen, nicht aus Ihrer next-intl-Konfiguration.

> Um zu verstehen, woher diese Bibliotheken kommen, lesen Sie die Geschichte von i18n in JavaScript.

- [Die Geschichte von i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/history_of_i18n.md)

## Häufig gestellte Fragen

<FAQ>

<Question title="Funktioniert die next-intl-Middleware mit Intlayer noch?">

Ja. `createMiddleware` aus dem Adapter führt den Proxy von Intlayer aus und schreibt zusätzlich das Cookie `NEXT_LOCALE`. Das Argument `routing` wird akzeptiert, aber ignoriert: Locales, Default-Locale und URL-Modus kommen aus `intlayer.config.ts`, deklarieren Sie sie also dort. Wenn Sie ein eigenes `routing.storage` setzen, ersetzt es den `NEXT_LOCALE`-Standard des Plugins.

</Question>

<Question title="Kann ich meine `messages/en.json`-Dateien von next-intl behalten?">

Ja. Deklarieren Sie eine [Content Rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md) mit `format: "next-intl"`, das ICU-Platzhalter wie `{count, plural, one {# item} other {# items}}` parst. Bei einer Datei pro Locale ist jeder Key der obersten Ebene ein Namespace.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "next-intl",
    content: ({ locale }) => `./messages/${locale}.json`,
  },
],
```

</Question>

<Question title="Warum werden meine `useTranslations`-Keys nach der Migration von next-intl nicht typgeprüft?">

Das Plugin setzt den Alias von `next-intl` auf `@intlayer/next-intl` nur zur Build-Zeit, und TypeScript folgt Bundler-Aliasen nicht. Eine Datei, die weiterhin aus `next-intl` importiert, behält die ursprünglichen Typen. Ändern Sie den Import zu `@intlayer/next-intl` (oder `@intlayer/next-intl/server`), um Namespaces und Keys gegen Ihre Intlayer-Dictionaries zu prüfen.

</Question>

</FAQ>
