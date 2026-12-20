---
createdAt: 2026-12-04
updatedAt: 2026-12-19
priority: 8
title: "Paraglide von GT übernommen: Solltest du 2027 migrieren?"
description: "Paraglide JS gehört jetzt zu General Translation. So wechselst du zu Intlayer, extrahierst Inhalte aus Komponenten und lieferst nur das aktuelle Locale aus."
keywords:
  - Paraglide
  - Paraglide JS
  - Migration
  - General Translation
  - Intlayer
  - Compiler
  - TanStack Start
  - Internationalisierung
  - i18n
  - Bundle-Größe
  - Blog
slugs:
  - blog
  - migrate-from-paraglide-to-intlayer
author: aymericzip
---

# Warum du 2027 einen Wechsel von Paraglide JS erwägen solltest

Paraglide JS gehörte zu den von TanStack empfohlenen i18n-Bibliotheken. Sowohl der offizielle i18n-Leitfaden von TanStack Router als auch das Beispiel `start-i18n-paraglide` basieren darauf.

Am 16. November 2026 kam Paraglide JS zu General Translation (GT). Die MIT-Lizenz bleibt erhalten, bestehende Apps funktionieren weiter. Die Richtung hat sich aber geändert: Die [Paraglide-README](https://github.com/opral/paraglide-js) empfiehlt jetzt General Translation für die Übersetzung der Nachrichtendateien. Wer Texte wieder in Komponenten schreiben möchte, wird von GT auf die eigenen SDKs [`gt-react` oder `gt-next`](https://github.com/generaltranslation/gt) verwiesen.

Das Risiko ist eine nachlassende Wartung in den nächsten Monaten. Laut Ankündigung übernimmt das GT-Team das Projekt. Dass auch der Ersteller oder Inlang, das Unternehmen hinter Paraglide.js, zu GT wechseln, steht dort nicht. Fast alle früheren Kernentwickler arbeiten bereits anderswo.
GT hat außerdem ein eigenes SDK zu vermarkten, das im Dezember 2026 noch nicht ausgereift ist (siehe unten). Fehler- und Sicherheitskorrekturen sind zugesagt. Die Roadmap konzentriert sich jedoch auf GTs Übersetzungs-CLI, Dashboard und Inferenz. Die wöchentlichen npm-Downloads von [`@inlang/paraglide-js`](https://www.npmjs.com/package/@inlang/paraglide-js) sanken von 1,51 Millionen (7. bis 13. November) auf 1,32 Millionen (27. November bis 3. Dezember), etwa 13 %. In den zweiten Zeitraum fällt Thanksgiving in den USA; ein Teil des Rückgangs ist daher saisonal.

Dieser Leitfaden richtet sich an dich, wenn du nicht von einem Unternehmen abhängig sein möchtest, das Übersetzungen verkauft. Intlayer erzeugt Übersetzungen kostenlos auf deinem Rechner, mit eigenen API-Schlüsseln (OpenAI, Anthropic, Mistral ...) oder einem lokalen Modell in Ollama oder LM Studio.

<TOC/>

## Was Paraglide richtig macht

Paraglide kompiliert jede Nachricht in eine eigene JavaScript-Funktion (`m.hero_title()`). Eine Seite importiert nur aufgerufene Funktionen; der Bundler entfernt die Nachrichten anderer Seiten. Im [TanStack-Start-Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/tanstack.md) lädt Paraglide 0 % fremde Seiteninhalte, während die meisten Bibliotheken eine große JSON-Datei je Locale ausliefern.

- [TanStack Start benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/tanstack.md)

## Die Kosten

Jede Nachrichtenfunktion importiert den Text aller Locales:

```js fileName="paraglide/messages/_index.js"
export const hero_title = (inputs = {}, options = {}) => {
  const locale = options.locale ?? getLocale();

  if (locale === "en") return en.hero_title(inputs);
  if (locale === "fr") return fr.hero_title(inputs);
  // ...one branch per locale
};
```

Ein französischer Besucher lädt die englische, spanische, deutsche und weitere Versionen jedes Strings der Seite. Bei zwei Locales ist die Hälfte der Übersetzungen ungenutzt. Bei zehn werden 90 % der ausgelieferten Übersetzungen nie angezeigt. Paraglide bietet keinen dynamischen Modus dafür. Eine Funktion pro Nachricht verzögert zu laden, würde Tausende Anfragen bedeuten.

Die zweiten Kosten verursacht `getLocale()`. Ohne Provider ermittelt jeder Aufruf von `m.key()` das Locale erneut (Cookie, Speicher, URL). Bei 200 Strings geschieht das 200-mal pro Renderdurchlauf.

Weitere Details unter [Ist Intlayer leichter als Paraglide?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/is_intlayer_lighter_than_paraglide.md).

- [Is Intlayer lighter than Paraglide?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/is_intlayer_lighter_than_paraglide.md)

## Für Svelte gemacht, weniger für React

Paraglide erzeugt gewöhnliches JavaScript in deiner Codebase. Das Ergebnis funktioniert in Svelte, Vue, Vanilla JS und React. In Svelte-Templates ist `{m.hero_title()}` idiomatisch; im Svelte-Vite-Benchmark funktioniert das Tree Shaking am besten.

- Ein Funktionsaufruf pro String (`<>{m.hero_title()}</>`) kann in React als Anti-Pattern gelten.
- React kennt die Abhängigkeit vom Locale nicht und rendert bei dessen Änderung nicht erneut. Paraglides `setLocale()` lädt standardmäßig die gesamte Seite neu.
- Der Aufruf läuft bei jedem Rendern jeder Komponente erneut, einschließlich Locale-Ermittlung.
- Rich Content wie ein Link oder `<strong>` innerhalb eines Satzes passt nicht in eine Funktion, die einen String zurückgibt.

Intlayer unterstützt ebenfalls mehrere Frameworks, bietet aber jeweils eine Integration passend zum Rendering: React-Kontext und Server Components, Vue-Refs, Svelte-Stores, Solid- und Angular-Signals sowie Next.js, Nuxt, SvelteKit, TanStack Start, React Router, Astro und Server-Frameworks wie Express oder Hono.

## Und General Translation?

GT ist ein junges Framework. Sein Geschäft sind KI-Übersetzungen über das eigene CDN. Wir haben eine produktive `gt-react`-App untersucht ([T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/t3code_i18n_reverse_engineered.md)) und Folgendes gefunden:

- **38 KB** Runtime nach gzip, etwa doppelt so viel wie `react-i18next`;
- einen Katalog je Locale für die ganze App: **63 %** der von französischen Nutzern geladenen Inhalte gehören zu ungeöffneten Ansichten;
- jeden String **zweimal**: den englischen Quelltext im Code und die Übersetzung im Katalog;
- Schlüssel als Hash des englischen Texts, sodass eine Tippfehlerkorrektur den Schlüssel ändert.

- [T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/t3code_i18n_reverse_engineered.md)

Wenn du Paraglide wegen der Bundle-Größe gewählt hast, geht GT in die andere Richtung.

## Warum Intlayer

Auch Intlayer importiert Wörterbücher dort, wo sie gebraucht werden. Fremde Seiteninhalte werden nicht mitgeladen. Mit `importMode: "dynamic"` lädt es außerdem nur das aktuelle Locale, was Paraglide nicht kann. Ein Provider liest das Locale einmal pro Renderdurchlauf statt pro String. Mit dem Compiler schreibst du Text direkt in JSX und lässt ihn beim Build extrahieren.

TanStack Start, zehn Seiten, gzip:

| Konfiguration                      | JS je Seite im Mittel | Über Basis  | Fremde Locales | Fremde Seiten |
| ---------------------------------- | --------------------- | ----------- | -------------- | ------------- |
| Basis (ohne i18n)                  | 111.0 KB              | -           | 0.0%           | 0.0%          |
| `paraglide` (jede Strategie)       | 125.1 KB              | +14.1 KB    | 49.7%          | 0.0%          |
| `intlayer` (`importMode: dynamic`) | **118.6 KB**          | **+7.6 KB** | **0.0%**       | **0.0%**      |

<I18nBenchmark framework="tanstack" packages="paraglide,intlayer" vertical/>

> Vollständige Daten: [TanStack-Start-Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/tanstack.md), [Next.js-Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/nextjs.md).

- [TanStack Start benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/tanstack.md)
- [Next.js benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/nextjs.md)

## Funktionsvergleich

| Funktion                            | Intlayer                                                                      | Paraglide JS                              | General Translation (`gt-react`, `gt-next`)       |
| ----------------------------------- | ----------------------------------------------------------------------------- | ----------------------------------------- | ------------------------------------------------- |
| **Wartung**                         | Intlayer-Team (Apache-2.0)                                                    | GT-Team seit November 2026 (MIT)          | GT, Anbieter von KI-Übersetzungen (SDK unter MIT) |
| **Übersetzungen bei Komponenten**   | ✅ Benachbarte Inhaltsdateien oder Text mit Compiler                          | ❌ Ein JSON je Locale                     | ⚠️ Quelltext inline, Übersetzungen zentral        |
| **TypeScript**                      | ✅ Automatisch erzeugte Typen                                                 | ✅ Typisierte Nachrichtenfunktionen       | ⚠️ Keine typisierbaren Schlüssel (Quelltext-Hash) |
| **Fehlende Übersetzungen erkennen** | ✅ Typfehler, Build-Warnungen, `npx intlayer test` in CI                      | ⚠️ Fallback auf Basis-Locale              | ⚠️ Fallback auf Quelltext                         |
| **Rich Content (JSX, Markdown)**    | ✅ Direkt unterstützt                                                         | ⚠️ Nur Strings                            | ✅ JSX in `<T>`                                   |
| **Pluralisierung**                  | ✅ `plural()`, `enu()`                                                        | ✅ Varianten                              | ✅ `<Plural>`, `<Branch>`                         |
| **Lokalisierte Routen**             | ✅ Integriert (Next.js, Vite)                                                 | ✅ `urlPatterns` und Router-Rewrite       | ✅ `gt-next`-Middleware                           |
| **Inhalte pro Seite aufteilen**     | ✅ Pro Wörterbuch                                                             | ✅ Pro Nachricht (Bundler-abhängig)       | ❌ Ein Katalog je Locale für die gesamte App      |
| **Nur aktuelles Locale laden**      | ✅ `importMode: "dynamic"` oder `"fetch"`                                     | ❌ Alle Locales in jeder Nachricht        | ⚠️ Ein Katalog plus englischer Quelltext im Code  |
| **Locale-Ermittlung**               | ✅ Einmal per Provider                                                        | ⚠️ Bei jedem Nachrichtenaufruf            | ✅ Einmal per Provider                            |
| **Runtime-Größe (gzip)**            | ~5 KB                                                                         | 1,8 KB plus generierte Runtime in der App | ~38 KB                                            |
| **KI-Übersetzung**                  | ✅ Kostenlos, eigener API-Schlüssel oder lokales Modell (Ollama, LM Studio)   | ⚠️ Nicht integriert, Verweis auf GT       | ⚠️ Kostenpflichtiger GT-Dienst                    |
| **Visueller Editor / CMS**          | ✅ Lokaler Editor und optionales CMS                                          | ⚠️ inlang-Apps                            | ✅ Gehostetes GT-Dashboard                        |
| **VS-Code-Erweiterung**             | ✅ Definition, Extraktion, Inlay-Hinweise, Schlüssel umbenennen               | ⚠️ Sherlock (inlang) per Plugin           | ❌ Keine gefunden                                 |
| **LSP (Zed, Neovim, andere)**       | ✅ `@intlayer/lsp`                                                            | ❌ Nein                                   | ❌ Nein                                           |
| **Frameworks**                      | React, Next.js, Vue, Svelte, Angular, Solid, Astro, Lit, Backends und weitere | Jedes JS-Framework                        | React, Next.js, React Native, TanStack Start, Vue |

> Die Runtime-Größen stammen aus dem [TanStack-Start-Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/tanstack.md) und der [T3-Code-Analyse](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/t3code_i18n_reverse_engineered.md). Siehe auch [VS-Code-Erweiterung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md), [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/lsp.md) und [KI-Anbieterkonfiguration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md).

- [TanStack Start benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/tanstack.md)
- [T3 Code analysis](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/t3code_i18n_reverse_engineered.md)
- [VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md)
- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/lsp.md)
- [AI provider configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md)

## API-Zuordnung

| Paraglide JS                         | Intlayer                                                |
| ------------------------------------ | ------------------------------------------------------- |
| `project.inlang/settings.json`       | `intlayer.config.ts`                                    |
| `messages/{locale}.json`             | Text in Komponenten (Compiler) oder `.content.ts`       |
| `m.hero_title()`                     | `Ship faster` in JSX oder `content.title`               |
| `m.greeting({ name })`               | `Hello {name}` in JSX oder `content.greeting({ name })` |
| `getLocale()` / `setLocale()`        | `useLocale()` aus `react-intlayer`                      |
| `localizeHref()`                     | `getLocalizedUrl()` aus `intlayer`                      |
| `paraglideMiddleware` in `server.ts` | Im Vite-Plugin `intlayer()` enthalten                   |
| Router-`rewrite` (`deLocalizeUrl`)   | Routensegment `{-$locale}`                              |
| `urlPatterns` (lokalisierte Pfade)   | `routing.rewrite` in `intlayer.config.ts`               |
| `paraglideVitePlugin`                | `intlayer()` aus `vite-intlayer`                        |

## Schrittweise migrieren

Die Beispiele verwenden TanStack Start mit React. Mit dem passenden Intlayer-Package gelten dieselben Schritte für Next.js, Svelte, Vue oder Astro.

<Steps>
<Step number={1} title="Intlayer installieren">

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

Der Befehl erkennt dein Framework, installiert `intlayer`, `react-intlayer` und `vite-intlayer` und erstellt `intlayer.config.ts`. Wähle auf Nachfrage **Compiler**.

</Step>
<Step number={2} title="Locales übernehmen und Compiler aktivieren">

Kopiere die Locales aus `project.inlang/settings.json`:

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default", // /about, /fr/about
  },
  dictionary: {
    importMode: "dynamic", // load only the current locale
  },
  compiler: {
    enabled: true,
  },
  content: [
    // Write the extracted content next to each component
    {
      code: "**/*",
      content: ({ fileName, extension }) => `./${fileName}${extension}`,
    },
  ],
};

export default config;
```

</Step>
<Step number={3} title="Vite-Plugin ersetzen und Paraglide-Middleware entfernen">

```ts fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    // paraglideVitePlugin({ project: "./project.inlang", outdir: "./src/paraglide" }),
    intlayer(),
    tanstackStart({
      router: {
        routeFileIgnorePattern:
          ".content.(ts|tsx|js|mjs|cjs|jsx|json|jsonc|json5|md|mdx|yaml|yml)$",
      },
    }),
    viteReact(),
  ],
});
```

Das Plugin `intlayer()` übernimmt Locale-Erkennung und Weiterleitung von `paraglideMiddleware`. Entferne daher `src/server.ts` (oder den Middleware-Aufruf darin) und den `rewrite`-Block in `src/router.tsx`.

</Step>
<Step number={4} title="Routen unter {-$locale} verschieben">

Paraglide entfernt das Locale-Präfix mit einem Router-Rewrite. Intlayer nutzt ein optionales Routensegment, damit TanStack Router das Locale kennt und typisierte Links weiterhin funktionieren:

```bash
src/routes/
├── __root.tsx
└── {-$locale}/
    ├── route.tsx      # Validates the prefix, renders <IntlayerProvider>
    ├── index.tsx      # / and /fr
    └── about.tsx      # /about and /fr/about
```

Der [TanStack-Start-Leitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_tanstack.md) enthält die vollständige `route.tsx`, das Root-Layout, lokalisierte Links und den Locale-Umschalter.

- [TanStack Start guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_tanstack.md)

</Step>
<Step number={5} title="Strings wieder in Komponenten schreiben">

Ersetze jeden `m.key()`-Aufruf durch den zurückgegebenen englischen Text:

```tsx fileName="src/components/Hero.tsx"
// Before
import { m } from "../paraglide/messages.js";

export const Hero = ({ name }: { name: string }) => (
  <section>
    <h1>{m.hero_title()}</h1>
    <p>{m.hero_greeting({ name })}</p>
    <input placeholder={m.hero_search_placeholder()} />
  </section>
);
```

```tsx fileName="src/components/Hero.tsx"
// After
export const Hero = ({ name }: { name: string }) => (
  <section>
    <h1>Ship your app in every language</h1>
    <p>Hello {name}, welcome back</p>
    <input placeholder="Search the docs" />
  </section>
);
```

Die Komponente importiert keine Nachrichten mehr und referenziert keine Schlüssel. Bei einer großen Codebase gib deinem Coding-Agenten diesen Prompt:

```text
Entferne Paraglide JS aus diesem Projekt. Ersetze jeden Aufruf einer Nachrichtenfunktion
aus "paraglide/messages" (m.key() oder m.key({ ... })) durch den zugehörigen
englischen Text aus messages/en.json. Schreibe ihn direkt ins JSX oder als
Stringliteral ins Attribut. Wandle {param}-Platzhalter in JSX-Ausdrücke
({param}) oder Template-Literale um. Entferne ungenutzte Imports.
Lass messages/*.json vorerst unverändert.
```

</Step>
<Step number={6} title="Inhalte vom Compiler extrahieren lassen">

Starte den Dev-Server oder einen Build. Der Compiler erkennt sichtbaren Text in Komponenten (JSX-Text, `title`, `placeholder`, `alt`, `aria-label` ...), schreibt eine Inhaltsdatei neben jede Komponente und ersetzt den Text in der Build-Ausgabe durch `useIntlayer()`. Deine Quelldateien bleiben, wie du sie geschrieben hast.

```json fileName="src/components/Hero.content.json"
{
  "key": "hero",
  "content": {
    "shipYourAppInEveryLanguage": {
      "nodeType": "translation",
      "translation": { "en": "Ship your app in every language" }
    }
  }
}
```

Schließe Strings wie Marken oder IDs mit `intlayer-ignore-next-line` von der Extraktion aus. Siehe [Compiler-Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md).

- [compiler documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md)

</Step>
<Step number={7} title="Vorhandene Übersetzungen übernehmen">

Die extrahierten Dateien enthalten zunächst nur Englisch. Deine französischen, spanischen und weiteren Übersetzungen liegen noch in `messages/*.json`. Übernimm sie, bevor du etwas löschst:

```text
Suche für jede vom Intlayer-Compiler erzeugte *.content.json den englischen
Wert in messages/en.json. Lies mit dem zugehörigen Schlüssel die Übersetzung
aus messages/{locale}.json und ergänze sie unter "translation" für jede Sprache.
Wandle {param}-Platzhalter in {{param}} um.
```

Prüfe anschließend auf fehlende Einträge und übersetze den Rest mit eigenem API-Schlüssel oder lokalem Modell:

```bash packageManager="npm"
npx intlayer test   # list missing translations
npx intlayer fill   # translate what's missing
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

</Step>
<Step number={8} title="Paraglide entfernen">

Entferne `project.inlang/`, `messages/`, `src/paraglide/` und die Abhängigkeit `@inlang/paraglide-js`. Öffne dann die Bundle-Visualisierung: Jede Seite sollte nur ihren eigenen Inhalt in einem Locale enthalten.

</Step>
</Steps>

## Lieber explizite Inhaltsdateien?

Der Compiler ist optional. Wenn du Inhaltsdateien selbst schreiben möchtest, lege sie neben der Komponente an:

```ts fileName="src/components/Hero.content.ts"
import { insert, t, type Dictionary } from "intlayer";

export default {
  key: "hero",
  content: {
    title: t({
      de: "Veröffentliche deine App in jeder Sprache",
      en: "Ship your app in every language",
      fr: "Publiez votre app dans toutes les langues",
    }),
    greeting: insert(
      t({
        de: "Hallo {{name}}, willkommen zurück",
        en: "Hello {{name}}, welcome back",
        fr: "Bonjour {{name}}, bon retour",
      })
    ),
  },
} satisfies Dictionary;
```

```tsx fileName="src/components/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = ({ name }: { name: string }) => {
  const { title, greeting } = useIntlayer("hero");

  return (
    <section>
      <h1>{title}</h1>
      <p>{greeting({ name })}</p>
    </section>
  );
};
```

Um bestehende Komponenten gesammelt in Inhaltsdateien umzuwandeln, führe `npx intlayer extract` aus. [Compiler oder deklarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/compiler_vs_declarative_i18n.md) hilft bei der Entscheidung.

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/compiler_vs_declarative_i18n.md)

## FAQ

<FAQ>

<Question title="Wird Paraglide JS weiterhin gewartet?">

Ja. General Translation erklärt, Paraglide bleibe kostenlos und MIT-lizenziert; Fehler und Sicherheitsprobleme würden weiter behoben. Neue Arbeiten fließen in GTs Übersetzungs-CLI, Dashboard und Inferenz.

</Question>

<Question title="Kann ich messages/*.json behalten, statt sie zu migrieren?">

Teilweise. Die [Inhaltsregeln](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md) mit `format: "icu"` lesen `messages/{locale}.json` als Intlayer-Wörterbücher, und einfache `{param}`-Nachrichten funktionieren unverändert. Die Pluralvarianten von Paraglide haben eine andere Form und müssen mit [`plural()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/plurial.md) umgeschrieben werden. Außerdem behielten Sie ein großes Wörterbuch, wodurch die Aufteilung pro Seite verloren geht.

- [Inhaltsregeln](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md)
- [`plural()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/plurial.md)

</Question>

<Question title="Ändern sich meine lokalisierten URLs?">

Nein, solange der Routing-Modus gleich bleibt. `prefix-no-default` ergibt `/about` und `/fr/about`, wie Paraglides standardmäßige `url`-Strategie. Lokalisierte Pfade wie `/fr/a-propos` konfigurierst du in `routing.rewrite`, siehe [Eigene URL-Rewrites](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/custom_url_rewrites.md).

- [Custom URL Rewrites](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/custom_url_rewrites.md)

</Question>

<Question title="Kann ich Seite für Seite migrieren?">

Ja. Paraglide und Intlayer teilen zur Laufzeit nichts und können während der Migration parallel laufen. Entferne Paraglide, sobald der letzte `m.`-Import verschwunden ist.

</Question>

</FAQ>

## Weiterführende Informationen

- [Is Intlayer lighter than Paraglide?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/is_intlayer_lighter_than_paraglide.md)
- [TanStack Start i18n with Paraglide JS](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/i18n_using_tanstack-start_paraglide.md)
- [We reverse-engineered T3 Code's i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/t3code_i18n_reverse_engineered.md)
- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md)
- [Bundle Optimization and `importMode`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/bundle_optimization.md)
