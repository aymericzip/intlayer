---
createdAt: 2025-08-23
updatedAt: 2026-12-23
priority: 10
title: "Erste Schritte mit Intlayer: i18n für jedes Framework"
description: "Übersetzen Sie eine App mit Next.js, React, Vue, Svelte, Angular, Astro oder ein Node.js-Backend mit Intlayer. Sehen Sie sich den Code an und öffnen Sie den Guide für Ihr Framework."
keywords:
  - Einführung
  - Erste Schritte
  - Intlayer
  - Anwendung
  - Pakete
slugs:
  - doc
  - get-started
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Init history"
author: aymericzip
---

# Dokumentation

Hier finden Sie alles, was Sie benötigen, um Intlayer für all Ihre Anforderungen an die Internationalisierung (i18n) zu integrieren, zu konfigurieren und zu meistern, unabhängig davon, ob Sie mit Next.js, React, Vite, Express oder einer anderen JavaScript-Umgebung arbeiten.

## Einführung

### Was ist Intlayer?

Intlayer ist eine Open-Source-Bibliothek für Internationalisierung (i18n) von JavaScript- und TypeScript-Apps. Sie deklarieren den Text einer Komponente in einer Datei direkt daneben, in allen Sprachen, und lesen ihn mit einem einzigen Hook.

Intlayer bietet auch einen optionalen visuellen Editor, mit dem Sie Ihre Inhalte einfach bearbeiten und verwalten können.

### Anwendungsbeispiel

![Ein Ordner Home mit der Komponente Home.tsx und ihrer Inhaltsdatei home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)

```bash
.
└── components
    └── Home
        ├── home.content.ts
        └── Home.tsx
```

Deklarieren Sie den Text der Komponente:

```tsx fileName="src/components/Home/home.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({
      en: "Hello World",
      es: "Hola Mundo",
      fr: "Bonjour le monde",
      de: "Hallo Welt",
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

```json fileName="src/components/Home/home.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "home",
  "content": {
    "title": {
      "$t": {
        "en": "Hello World",
        "fr": "Bonjour le monde",
        "es": "Hola Mundo",
        "de": "Hallo Welt"
      }
    }
  }
}
```

Lesen Sie ihn dann mit `useIntlayer`:

```tsx fileName="src/components/Home/Home.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

export const Home: FC = () => {
  const { title } = useIntlayer("home");

  return <h1>{title}</h1>;
};
```

Beim Build kompiliert Intlayer die Inhaltsdateien zu typisierten Dictionaries, sodass Ihr Editor jedes Feld automatisch vervollständigt. Die Details stehen in [So funktioniert Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/how_works_intlayer.md).

### Warum Intlayer gegenüber Alternativen?

Im Vergleich zu `next-intl` oder `i18next` bringt Intlayer diese Optimierungen mit:

<AccordionGroup>
<Accordion header="Bundle-Größe">

Anstatt riesige JSON-Dateien in Ihre Seiten zu laden, laden Sie nur die erforderlichen Inhalte. Intlayer hilft dabei, **Ihre Bundle- und Seitengrößen um bis zu 50% zu reduzieren**.

![Größe der Bibliothek unter Next.js, gzip-komprimiert: 5,2 KiB für next-intlayer, 12,2 für lingui, 13,2 für next-intl und 21,3 für next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

</Accordion>
<Accordion header="Wartbarkeit">

Die Lokalisierung der Inhalte Ihrer Anwendung **erleichtert die Wartung** für große Anwendungen. Sie können einen einzelnen Funktionsordner duplizieren oder löschen, ohne die mentale Last, Ihre gesamte Inhalts-Codebase überprüfen zu müssen. Darüber hinaus ist Intlayer **vollständig typisiert** (fully typed), um die Genauigkeit Ihrer Inhalte zu gewährleisten.

</Accordion>
<Accordion header="KI-Agent">

Das gemeinsame Ablegen von Inhalten **reduziert den Kontext**, der von großen Sprachmodellen (LLMs) benötigt wird. Intlayer bietet auch eine Reihe von Tools, wie eine **CLI**, um auf fehlende Übersetzungen zu testen, einen **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/lsp.md)**, einen **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md)** und **[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/agent_skills.md)**, um die Entwicklererfahrung (DX) für KI-Agenten noch reibungsloser zu gestalten.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md)
- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/agent_skills.md)

</Accordion>
<Accordion header="Automatisierung">

Nutzen Sie die Automatisierung zur Übersetzung in Ihrer CI/CD-Pipeline mit dem LLM Ihrer Wahl auf Kosten Ihres KI-Anbieters. Intlayer bietet auch einen **Compiler** zur Automatisierung der Inhaltsextraktion sowie [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md), die dabei hilft, **im Hintergrund zu übersetzen**.

- [Webplattform](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)

![Der Befehl npx intlayer fill übersetzt einen Titel ins Englische, Französische und Spanische](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

</Accordion>
<Accordion header="Leistung">

Die Verbindung von riesigen JSON-Dateien mit Komponenten kann zu Leistungs- und Reaktivitätsproblemen führen. Intlayer optimiert das Laden Ihrer Inhalte zum Zeitpunkt des Builds.

</Accordion>
<Accordion header="Skalierung mit Nicht-Entwicklern">

Intlayer ist mehr als nur eine i18n-Lösung. Es bietet einen **selbst gehosteten [visuellen Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)** und **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)**, um Ihnen bei der Verwaltung Ihrer mehrsprachigen Inhalte in **Echtzeit** zu helfen und die Zusammenarbeit mit Übersetzern, Textern und anderen Teammitgliedern nahtlos zu gestalten. Inhalte können lokal und/oder remote gespeichert werden.

- [visuellen Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)

![Visueller Editor: ein in der App ausgewählter Text mit seinen Werten auf Englisch, Französisch und Spanisch in einem Seitenpanel](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

</Accordion>
</AccordionGroup>

## Hauptfunktionen

| Sie möchten                                                                  | Verwenden Sie                                                                                                                                                                                 |
| :--------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Übersetzer den Text direkt in der App bearbeiten lassen                      | [Visueller Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)                                                                                   |
| Inhalte ohne neues Deployment ändern                                         | [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)                                                                                           |
| Fehlende Inhalte mit dem LLM Ihrer Wahl übersetzen                           | [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/fill.md)                                                                                              |
| Fehlende Übersetzungen finden, lokal oder in der CI                          | [`npx intlayer test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/testing.md)                                                                                               |
| Den Text aus bestehenden Komponenten extrahieren                             | [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/extract.md), [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md) |
| Die API von `i18next`, `next-intl` oder `vue-i18n` behalten                  | [Compat-Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/index.md)                                                                                               |
| In der IDE zur Inhaltsdatei springen und Übersetzungen in der Vorschau sehen | [VS Code-Erweiterung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md), [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/lsp.md)        |
| Ihrem KI-Agenten die Doku und die Befehle geben                              | [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md), [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/agent_skills.md)             |
| Hartcodierten Text finden                                                    | [ESLint-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/eslint.md)                                                                                                      |
| Locales und Routing einstellen, einen Befehl nachschlagen                    | [Konfiguration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md), [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md)            |

## Kernkonzepte

### Wörterbuch

Organisieren Sie Ihre mehrsprachigen Inhalte nah an Ihrem Code, um alles konsistent und wartbar zu halten.

- [Erste Schritte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/content_file.md)
- [Übersetzung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/translation.md)
- [Plural](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/plurial.md)
- [Auswahl (Select)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/select.md)
- [Aufzählung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/enumeration.md)
- [Bedingung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/condition.md)
- [Geschlecht](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/gender.md)
- [Einfügen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/insertion.md)
- [Datei-Einbettungen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/file.md)
- [Verschachtelung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/nesting.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/markdown.md)
- [HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/html.md)
- [Funktionsabruf](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/function_fetching.md)
- [Schema-Validierung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/schema.md)

### Umgebungen & Integrationen

Jeder Guide führt von der Installation bis zur funktionierenden mehrsprachigen App.

#### Next.js

- [Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_nextjs_16.md)
- [Next.js 15](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_nextjs_15.md)
- [Next.js 14 (App Router)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_nextjs_14.md)
- [Next.js Page Router](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_nextjs_page_router.md)
- [vinext](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_vinext.md)
- [Intlayer mit next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/intlayer_with_next-intl.md)
- [Intlayer mit next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/intlayer_with_next-i18next.md)

#### React

- [Vite + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_tanstack.md)
- [React Router v7](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_react_router_v7.md)
- [Create React App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_create_react_app.md)
- [React Native + Expo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_react_native+expo.md)
- [Lynx + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_lynx+react.md)

#### Vue, Svelte, Angular, Solid

- [Vite + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_vite+vue.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_nuxt.md)
- [Vite + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_vite+svelte.md)
- [SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_svelte_kit.md)
- [Angular 22](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_angular_21.md)
- [Angular 19](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_angular_19.md)
- [Analog](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_analog.md)
- [Vite + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_vite+solid.md)
- [SolidStart](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_solid_start.md)
- [TanStack Start + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_tanstack+solid.md)

#### Astro

- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_astro.md)
- [Astro + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_astro_react.md)
- [Astro + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_astro_vue.md)
- [Astro + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_astro_svelte.md)
- [Astro + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_astro_solid.md)
- [Astro + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_astro_preact.md)
- [Astro + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_astro_lit.md)

#### Weitere Frontend-Setups

- [Remix 3](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_remix_3.md)
- [Vite + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_vite+preact.md)
- [Vite + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_vite+lit.md)
- [Vite + Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_vite+vanilla.md)
- [Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_vanilla.md)
- [htmx](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_htmx.md)
- [Storybook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_storybook.md)

#### Backend

- [Express](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_express.md)
- [NestJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_nestjs.md)
- [Fastify](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_fastify.md)
- [Hono](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_hono.md)
- [AdonisJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_adonisjs.md)
- [Elysia](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_elysia.md)

## Beitrag & Feedback

Einen Fehler gefunden, oder fehlt ein Guide? Öffnen Sie ein Issue oder einen Pull Request auf [GitHub](https://github.com/aymericzip/intlayer).

## Häufig gestellte Fragen

<FAQ>

<Question title="Wofür wird Intlayer verwendet?">

Intlayer ist eine Internationalisierungsbibliothek (i18n) für JavaScript- und TypeScript-Anwendungen. Sie deklarieren den Inhalt einer Komponente neben dieser Komponente in einer `.content.ts`-Datei, Intlayer kompiliert diese Deklarationen zur Build-Zeit in typisierte Wörterbücher, und Ihre Komponenten lesen sie über einen Hook wie `useIntlayer`. Es deckt Übersetzung, Pluralregeln, Genus, Markdown, Locale-bewusstes Routing, SEO-Metadaten, KI-gestützte Übersetzung und einen visuellen Editor für Nicht-Entwickler ab.

</Question>
<Question title="Wie viel trägt i18n zu meiner Bundle-Größe bei?">

Unter Next.js wiegt die Bibliothek 5,2 KB (gzip), gegenüber 13,2 KB bei `next-intl` und 21,3 KB bei `next-i18next` ([Next.js-Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/nextjs.md)). Der Rest ist Ihr Text: Laden Sie mit [dynamischen Dictionaries](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/index.md) nur eine Sprache auf einmal, und entfernen Sie ungenutzte Felder mit der Option `purge` ([Bundle-Optimierung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/bundle_optimization.md)).

- [Dynamische Wörterbücher](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/index.md)
- [Bundle-Optimierung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/bundle_optimization.md)
- [Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/index.md)

</Question>
<Question title="Kann ich von `i18next`, `next-intl` oder `react-i18next` migrieren, ohne meine Komponenten neu zu schreiben?">

Ja. Die [Compat-Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/index.md) bieten dieselbe API wie `i18next`, `react-i18next`, `next-i18next`, `next-intl`, `use-intl`, `react-intl`, `vue-i18n` und `Lingui`, lesen aber Intlayer-Dictionaries. Ihre Komponenten bleiben, wie sie sind. Um schrittweise auf `useIntlayer` umzusteigen, folgen Sie den [Migrationsguides](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration.md).

- [i18next-Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_i18next_to_intlayer.md)
- [next-intl-Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_next-intl_to_intlayer.md)
- [Kompatibilitätsadapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/index.md)

</Question>
<Question title="Kann ich meine vorhandenen JSON-Übersetzungsdateien behalten?">

Ja. Richten Sie eine [Content-Regel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md) auf Ihre JSON- oder gettext-PO-Dateien, und Intlayer liest und schreibt sie an Ort und Stelle. In v9 verwenden Sie die Plugins [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/plugins/sync-json.md) und [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/plugins/sync-po.md). Auch `.content`-Dateien lassen sich [nach Sprache](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/per_locale_file.md) aufteilen.

- [sync-JSON-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/plugins/sync-json.md)
- [sync-PO-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/plugins/sync-po.md)
- [Dateien pro Locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/per_locale_file.md)

</Question>
<Question title="Muss ich meine Inhalte Schlüssel für Schlüssel umziehen?">

Nein. [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/extract.md) holt den Text aus Ihren Komponenten und schreibt neben jede eine `.content`-Datei.

- [extract-Befehl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/extract.md)

Der [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md) macht dasselbe bei jedem Build. Text, den es nur zur Laufzeit gibt, etwa Meldungen einer API, müssen Sie weiterhin deklarieren.

- [Intlayer-Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md)

</Question>
<Question title="Welches Editor- und KI-Agenten-Tooling ist verfügbar?">

Fünf Bausteine, alle optional:

- **[VS-Code-Erweiterung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md)**: von einem `useIntlayer`-Schlüssel zur Inhaltsdatei springen, die ihn deklariert, Inhalte aus einer Komponente extrahieren und build, fill, test, push und pull über die Befehlspalette oder einen eigenen Intlayer-Tab ausführen.
- **[LSP-Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/lsp.md)**: dieselbe Wahrnehmung in jedem Editor, der LSP spricht, mit „Gehe zu Definition“, „Alle Referenzen suchen“, Hover-Vorschauen eines übersetzten Werts, Autovervollständigung von Schlüsseln und Feldern sowie einer Warnung, wenn ein Schlüssel nirgends deklariert ist. Es löst außerdem `i18next`-, `react-i18next`-, `next-intl`- und `use-intl`-Aufrufe auf, was bei der Migration hilft.
- **[MCP-Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md)**: stellt die Intlayer-Dokumentation und -CLI für Cursor, VS Code, Claude Desktop, Claude Code und ChatGPT bereit, sodass ein Assistent aus der aktuellen Doku antwortet statt zu raten und Befehle wie `intlayer fill` selbst ausführen kann.
- **[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/agent_skills.md)**: fokussierte Skills wie `intlayer-config`, `intlayer-cli` und `intlayer-content` sowie eines pro Framework, die einem Agenten Ihr Routing-Setup und die Inhaltsknoten-Typen beibringen.
- **[ESLint-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/eslint.md)**: `no-raw-text` markiert fest kodierte Strings, mit weiteren Regeln für statische Wörterbuchschlüssel und ungenutzte Inhalte.

</Question>
<Question title="Welche verschiedenen Lösungen gibt es, um eine JavaScript-App zu internationalisieren?">

Das Feld fällt in drei Generationen:

- **Katalogbibliotheken zur Laufzeit**: `i18next`, `react-i18next`, `next-i18next`, `vue-i18n`, `ngx-translate`. Ausgereift, aber standardmäßig ohne Typen und immer als ganzer Namespace geladen.
- **Message-Bibliotheken zur Compile-Zeit**: `Lingui`, `Paraglide`, `react-intl`, `next-intl`. Leichtere Bundles und etwas Typisierung, aber die Kataloge bleiben zentral. `next-intl` braucht dafür seinen Extraktionsschritt.
- **Content-Layer-Bibliotheken**: `Intlayer`. Typen, Tree Shaking und Bearbeitungstools nutzen dieselben Inhaltsdateien.

Siehe [warum Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/interest_of_intlayer.md) für den detaillierten Vergleich und den [Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/index.md) für gemessene Bundle- und Performance-Zahlen.

- [warum Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/interest_of_intlayer.md)
- [Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/index.md)

</Question>
<Question title="Welche Frameworks unterstützt Intlayer?">

React, Next.js, Vite, TanStack Start, React Router, Remix, Vue, Nuxt, Svelte, SvelteKit, Angular, Solid, Preact, Lit, Astro mit jedem Island-Framework, React Native mit Expo, Lynx sowie auf dem Server Express, Fastify, NestJS, Hono, Elysia und AdonisJS. Jedes hat seinen eigenen Leitfaden unter [Umgebungen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/introduction.md).

- [Umgebungen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/introduction.md)

</Question>
<Question title="Warum Inhalte neben der Komponente deklarieren statt in einer zentralen JSON-Datei?">

Drei Gründe. Eine Seite liefert nur die Einträge aus, die ihre Komponenten rendern, keinen ganzen Namespace, das Bundle wird also kleiner. Sie können einen Feature-Ordner in einem Stück kopieren oder löschen, ohne verwaiste Schlüssel in einem gemeinsamen Katalog. Und ein KI-Agent, der eine Komponente bearbeitet, findet ihren Inhalt im selben Ordner. Siehe [wie Intlayer funktioniert](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/how_works_intlayer.md).

- [wie Intlayer funktioniert](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/how_works_intlayer.md)

</Question>
<Question title="Wie übersetze ich meine App automatisch mit KI?">

Führen Sie [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/fill.md) aus. Der Befehl übersetzt fehlende Inhalte mit Ihrem eigenen KI-Anbieter und API-Schlüssel. In [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/CI_CD.md) übersetzt `--git-diff` nur, was sich im Branch geändert hat.

- [fill-Befehl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/fill.md)
- [CI/CD-Integration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/CI_CD.md)

</Question>
<Question title="Wie finde ich fehlende Übersetzungen?">

Führen Sie `npx intlayer test` aus. Es schlägt fehl, wenn einer deklarierten Locale Inhalt fehlt, sodass ein unübersetzter String nie in die Produktion gelangt. Die [VS-Code-Erweiterung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md) zeigt dieselben Fehler inline an, und das [ESLint-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/eslint.md) markiert fest kodierte Strings mit seiner Regel `no-raw-text`. Siehe [Testen Ihrer Inhalte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/testing.md).

- [VS-Code-Erweiterung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md)
- [ESLint-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/eslint.md)
- [Testen Ihrer Inhalte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/testing.md)

</Question>
<Question title="Muss ich die Locale in die URL aufnehmen?">

Nein. `routing.mode` akzeptiert `"prefix-no-default"` (Standard: `/about` und `/fr/about`), `"prefix-all"`, `"no-prefix"` und `"search-params"`. Jede Sprache kann auch [ihre eigene Domain](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/custom_domains.md) haben. In jedem Fall erzeugt `getMultilingualUrls` die `hreflang`-Links. Siehe die [Konfiguration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md).

- [Konfigurationsreferenz](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md)

</Question>
<Question title="Wie können Übersetzer und Inhaltsredakteure arbeiten, ohne den Code anzufassen?">

Im [visuellen Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md) klicken sie auf einen Text der laufenden App, und die Änderung wird in Ihre Inhaltsdateien geschrieben. In [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md) wird der Inhalt außerhalb des Codes verwaltet, und [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/live-sync.md) aktualisiert die App ohne Deployment.

- [visuellen Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)
- [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/live.md)

</Question>
<Question title="Ist Intlayer kostenlos und Open Source?">

Ja, unter der Apache-2.0-Lizenz, auch für kommerzielle Projekte. Das gilt für die Bibliothek, die CLI, den Compiler und den visuellen Editor. Das gehostete Intlayer Studio ist ein optionaler kostenpflichtiger Dienst, und Sie können es [selbst hosten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md).

- [selbst gehostet](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md)

</Question>

</FAQ>
