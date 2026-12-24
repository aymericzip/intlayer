---
createdAt: 2024-08-14
updatedAt: 2026-12-23
priority: 8
title: "Warum Intlayer? Vorteile gegenüber anderen i18n-Bibliotheken"
description: Entdecken Sie die Vorteile und Vorzüge der Verwendung von Intlayer in Ihren Projekten. Verstehen Sie, warum Intlayer sich von anderen Frameworks abhebt.
keywords:
  - Vorteile
  - Vorzüge
  - Intlayer
  - Framework
  - Vergleich
slugs:
  - doc
  - why
history:
  - version: 8.11.2
    date: 2026-05-31
    changes: "Abschnitt 'Warum Intlayer gegenüber Alternativen' hinzugefügt"
  - version: 7.3.1
    date: 2025-11-27
    changes: "Compiler-Veröffentlichung"
  - version: 5.8.0
    date: 2025-08-19
    changes: "Vergleichstabelle aktualisiert"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Verlauf initialisiert"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1317s
---

# Warum sollten Sie Intlayer in Betracht ziehen?

<iframe title="Alles über i18n: Der komplette Leitfaden zur Web-Internationalisierung" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1317&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Was ist Intlayer?

**Intlayer** ist eine Internationalisierungsbibliothek (i18n), die speziell für JavaScript-Entwickler entwickelt wurde. Sie ermöglicht es Ihnen, Ihre Inhalte überall direkt in Ihrem Code zu deklarieren. Sie wandelt Deklarationen von mehrsprachigen Inhalten in strukturierte Wörterbücher um, die sich einfach in Ihren Code integrieren lassen. Durch die Verwendung von TypeScript macht **Intlayer** Ihre Entwicklung robuster und effizienter.

## Warum Intlayer gegenüber Alternativen?

Gegenüber `next-intl` oder `i18next` sind bei Intlayer diese Optimierungen eingebaut:

<AccordionGroup>
<Accordion header="Bundle-Größe">

Eine Seite lädt nur die Inhalte, die sie nutzt, statt ganzer JSON-Dateien. Das **verkleinert Bundle und Seiten um bis zu 50 %**.

![Pro Seite heruntergeladenes JavaScript mit 13 i18n-Setups für Next.js, static und scoped dynamic: von 145,2 KB mit next-intlayer bis 281,4 KB mit tolgee, gegenüber 144,3 KB ohne i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

</Accordion>
<Accordion header="Wartbarkeit">

Inhalte sind pro Feature gekapselt, was die **Wartung** großer Apps **erleichtert**: Sie duplizieren oder löschen einen Feature-Ordner, ohne die gesamten Inhalte zu prüfen. Zudem ist Intlayer **vollständig typisiert**, damit die Inhalte korrekt bleiben.

</Accordion>
<Accordion header="KI-Agenten">

Co-lokalisierte Inhalte **verringern den Kontext**, den ein Large Language Model (LLM) braucht. KI-Agenten erhalten außerdem eine **CLI**, die fehlende Übersetzungen findet, einen **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/lsp.md)**, einen **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md)** und **[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/agent_skills.md)**.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md)
- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/agent_skills.md)

</Accordion>
<Accordion header="Funktionsumfang">

Funktionen, die andere i18n-Lösungen nicht haben: [Markdown-Unterstützung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/markdown.md), [Laden externer Inhalte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/function_fetching.md), [Laden von Dateiinhalten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/file.md), [Live-Inhaltsaktualisierung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/live.md), ein [visueller Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md) und mehr.

- [Markdown-Unterstützung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/markdown.md)
- [Laden von externen Inhalten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/function_fetching.md)
- [Laden von Dateiinhalten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/file.md)
- [Live-Inhaltsaktualisierung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/live.md)
- [visuellen Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)

</Accordion>
<Accordion header="Automatisierung">

Übersetzen Sie in Ihrer CI/CD-Pipeline mit dem LLM Ihrer Wahl, zu den Preisen Ihres KI-Anbieters. Ein **Compiler** extrahiert Inhalte automatisch, und [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md) hilft, **im Hintergrund zu übersetzen**.

- [Webplattform](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)

</Accordion>
<Accordion header="Performance">

Große JSON-Dateien an Komponenten anzubinden kann Performance und Reaktivität beeinträchtigen. Intlayer optimiert das Laden der Inhalte zur Build-Zeit.

</Accordion>
<Accordion header="Skalierung mit Nicht-Entwicklern">

Mit dem **selbst gehosteten [visuellen Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)** und **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)** verwalten Übersetzer, Texter und Teammitglieder Inhalte in **Echtzeit**. Die Inhalte liegen lokal, remote oder beides.

- [visuellen Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)

</Accordion>
<Accordion header="Cross-Framework-Design">

Sie nutzen mehrere Frameworks (React, React Native, Vue, Angular, Svelte usw.)? Intlayer bietet **eine Syntax und Implementierung für die wichtigsten Frontend-Frameworks**, und Sie teilen Inhaltsdeklarationen zwischen Design-System, Apps und Backend.

</Accordion>
</AccordionGroup>

## Warum wurde Intlayer entwickelt?

Intlayer löst ein Problem, das gängige i18n-Bibliotheken wie `next-intl`, `react-i18next`, `react-intl`, `next-i18next` und `vue-i18n` teilen: Sie verwalten die Inhalte an einer zentralen Stelle. Zum Beispiel:

```bash
.
├── locales
│   ├── en.json
│   ├── es.json
│   └── fr.json
├── i18n.ts
└── src
    └── components
        └── MyComponent
            └── index.tsx
```

Oder hier unter Verwendung von Namespaces:

```bash
.
├── locales
│   ├── en
│   │  ├── footer.json
│   │  └── navbar.json
│   ├── fr
│   │  ├── footer.json
│   │  └── navbar.json
│   └── es
│      ├── footer.json
│      └── navbar.json
├── i18n.ts
└── src
    └── components
        └── MyComponent
            └── index.tsx
```

Diese Architektur bremst die Entwicklung und erschwert die Wartung der Codebase:

1. **Für jede neu erstellte Komponente müssen Sie:**
   - Die neue Ressource/den Namespace im Ordner `locales` erstellen
   - Daran denken, den neuen Namespace in Ihrer Seite zu importieren
   - Ihre Inhalte übersetzen (oft manuell per Copy-Paste von KI-Anbietern)

2. **Für jede an Ihren Komponenten vorgenommene Änderung müssen Sie:**
   - Nach der zugehörigen Ressource/dem Namespace suchen (weit entfernt von der Komponente)
   - Ihre Inhalte übersetzen
   - Sicherstellen, dass Ihre Inhalte für jede Sprache auf dem neuesten Stand sind
   - Überprüfen, ob Ihr Namespace keine ungenutzten Schlüssel/Werte enthält
   - Sicherstellen, dass die Struktur Ihrer JSON-Dateien für alle Sprachen gleich ist

Professionelle Projekte ergänzen oft eine Lokalisierungsplattform für die Übersetzungen, was mit wachsendem Projekt teuer wird.

Intlayer kapselt Inhalte pro Komponente und legt sie direkt daneben ab, so wie wir es oft mit CSS (`styled-components`), Typen, Dokumentation (`storybook`) oder Unit-Tests (`jest`) tun.

```bash codeFormat="typescript"
.
└── components
    └── MyComponent
        ├── index.content.ts
        ├── index.test.tsx
        ├── index.stories.tsx
        └── index.tsx
```

```bash codeFormat="commonjs"
.
└── components
    └── MyComponent
        ├── index.content.cjs
        ├── index.test.mjs
        ├── index.stories.mjs
        └── index.tsx
```

```bash codeFormat="esm"
.
└── components
    └── MyComponent
        ├── index.content.mjs
        ├── index.test.mjs
        ├── index.stories.mjs
        └── index.tsx
```

```tsx fileName="./components/MyComponent/index.content.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const componentExampleContent = {
  key: "component-example",
  content: {
    myTranslatedContent: t({
      en: "Hello World",
      es: "Hola Mundo",
      fr: "Bonjour le monde",
    }),
  },
} satisfies Dictionary;

export default componentExampleContent;
```

```tsx fileName="./components/MyComponent/index.tsx" codeFormat={["typescript", "esm"]}
import { useIntlayer } from "react-intlayer";

export const ComponentExample = () => {
  const { myTranslatedContent } = useIntlayer("component-example");

  return <span>{myTranslatedContent}</span>;
};
```

Dieser Ansatz ermöglicht es Ihnen:

1. **Die Entwicklungsgeschwindigkeit zu erhöhen**
   - `.content.{ts|js|mjs|cjs|json|tsx|jsx|md|mdx|yaml|yml}`-Dateien können mithilfe einer VSCode-Erweiterung erstellt werden
   - KI-Autovervollständigungswerkzeuge in Ihrer IDE (wie GitHub Copilot) können Ihnen bei der Deklaration Ihrer Inhalte helfen und so Copy-Paste reduzieren

2. **Ihre Codebasis sauber zu halten**
   - Komplexität reduzieren
   - Wartbarkeit erhöhen

3. **Ihre Komponenten und die zugehörigen Inhalte einfacher zu duplizieren (Beispiel: Login-/Registrierungs-Komponenten usw.)**
   - Durch Begrenzung des Risikos, dass sich die Inhalte anderer Komponenten ändern
   - Durch Kopieren/Einfügen Ihrer Inhalte von einer Anwendung in eine andere ohne externe Abhängigkeiten

4. **Die Codebasis nicht mit ungenutzten Schlüsseln/Werten für ungenutzte Komponenten zu belasten**
   - Wenn Sie eine Komponente nicht verwenden, importiert Intlayer die zugehörigen Inhalte nicht
   - Wenn Sie eine Komponente löschen, denken Sie leichter daran, die zugehörigen Inhalte zu entfernen, da sie sich im selben Ordner befinden

5. **Die Denkbelastung für KI-Agenten bei der Deklaration Ihrer mehrsprachigen Inhalte zu reduzieren**
   - Der KI-Agent muss nicht Ihre gesamte Codebasis scannen, um zu wissen, wo er Ihre Inhalte implementieren soll
   - Übersetzungen können einfach durch KI-Autovervollständigungswerkzeuge in Ihrer IDE (wie GitHub Copilot) durchgeführt werden

6. **Die Ladeleistung zu optimieren**
   - Wenn eine Komponente per Lazy-Loading geladen wird, werden die zugehörigen Inhalte gleichzeitig geladen

> Um zu verstehen, woher diese Bibliotheken kommen, lesen Sie die Geschichte von i18n in JavaScript.

- [Die Geschichte von i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/history_of_i18n.md)

## Zusätzliche Funktionen von Intlayer

| Funktion                                                                                                                        | Beschreibung                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/frameworks.svg?raw=true)                                | **Cross-Framework-Unterstützung**<br><br>Funktioniert mit allen großen Frameworks und Bibliotheken, darunter Next.js, React, Vite, Vue.js, Nuxt, Preact, Express und mehr.                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/content.svg?raw=true)                            | **JavaScript-gestütztes Inhaltsmanagement**<br><br>Definieren und verwalten Sie Inhalte mit der Flexibilität von JavaScript.<br><br> - [Inhaltsdeklaration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/content_file.md)                                                                                                                                                                                                                                                                                                                                                         |
| <img src="https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/compiler.svg?raw=true" alt="Feature" width="700"> | **Compiler**<br><br>Extrahiert Inhalte aus Ihren Komponenten und erzeugt die Wörterbuchdateien.<br><br> - [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md)                                                                                                                                                                                                                                                                                                                                                                                                               |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/per-locale.svg?raw=true)                         | **Inhaltsdeklarationsdatei pro Sprache**<br><br>Deklarieren Sie Inhalte einmal, vor der automatischen Generierung, und entwickeln Sie schneller.<br><br> - [Inhaltsdeklarationsdatei pro Sprache](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/per_locale_file.md)                                                                                                                                                                                                                                                                                                                           |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/autocomplete.svg?raw=true)                       | **Typsichere Umgebung**<br><br>TypeScript findet Fehler in Inhalten und Code, und Ihre IDE vervollständigt automatisch.<br><br> - [TypeScript-Konfiguration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_vite+react.md#configure-typescript)                                                                                                                                                                                                                                                                                                                                  |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/config.svg?raw=true)                             | **Vereinfachtes Setup**<br><br>Start mit minimaler Konfiguration. Internationalisierung, Routing, KI, Build und Inhaltsverarbeitung sind anpassbar.<br><br> - [Erkunden Sie die Next.js-Integration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/hook.svg?raw=true)                               | **Vereinfachtes Abrufen von Inhalten**<br><br>Ein Hook liefert alle Inhalte, ohne `t`-Aufruf pro String.<br><br> - [React-Integration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_create_react_app.md)                                                                                                                                                                                                                                                                                                                                                                       |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/server.svg?raw=true)                             | **Konsistente Implementierung für Server-Komponenten**<br><br>Client- und Next.js-Server-Komponenten nutzen denselben Code, ohne eine `t`-Funktion durchzureichen.<br><br> - [Server-Komponenten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_nextjs_16.md#step-7-utilize-content-in-your-code)                                                                                                                                                                                                                                                                               |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)                              | **Organisierte Codebasis**<br><br>1 Komponente = 1 Wörterbuch im selben Ordner, so sind Übersetzungen leicht zu finden und zu pflegen.<br><br> - [Wie Intlayer funktioniert](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/how_works_intlayer.md)                                                                                                                                                                                                                                                                                                                                             |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/routing.svg?raw=true)                            | **Erweitertes Routing**<br><br>Volle Unterstützung für App-Routing, auch bei komplexen Strukturen, für Next.js, React, Vite, Vue.js usw.<br><br> - [Erkunden Sie die Next.js-Integration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                           |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/markdown.svg?raw=true)                           | **Markdown-Unterstützung**<br><br>Importieren Sie lokale Dateien und Remote-Markdown für mehrsprachige Seiten wie Datenschutzerklärungen oder Dokumentation, und lesen Sie Markdown-Metadaten im Code.<br><br> - [Inhaltsdateien](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/file.md)                                                                                                                                                                                                                                                                                           |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)                             | **Kostenloser visueller Editor & Intlayer Studio**<br><br>Redakteure nutzen einen kostenlosen visuellen Editor und Intlayer Studio, ganz ohne Lokalisierungsplattform. Synchronisieren Sie Inhalte mit Git oder lagern Sie sie teilweise oder ganz in Intlayer Studio aus.<br><br> - [Intlayer-Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md) <br> - [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)                                                                                                    |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/bundle.webp?raw=true)                                   | **Tree-shakable Inhalte**<br><br>Lädt Inhalte pro Komponente und lässt ungenutzte Inhalte aus dem Bundle. Unterstützt Lazy Loading.<br><br> - [Optimierung des App-Builds](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/how_works_intlayer.md#app-build-optimization)                                                                                                                                                                                                                                                                                                                        |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/static-rendering.svg?raw=true)                   | **Statisches Rendering**<br><br>Blockiert kein statisches Rendering.<br><br> - [Next.js-Integration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                                                                                |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)                                 | **KI-gestützte Übersetzung**<br><br>Übersetzen Sie Ihre Website mit einem Klick in 231 Sprachen, mit eigenem KI-Anbieter und API-Schlüssel.<br><br> - [CI/CD-Integration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/CI_CD.md) <br> - [Intlayer-CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md) <br> - [Automatisches Ausfüllen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/autoFill.md)                                                                                                                                               |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/mcp.svg?raw=true)                                | **MCP-Server-Integration**<br><br>Ein MCP-Server (Model Context Protocol), um Inhalte und i18n-Workflows aus der IDE zu verwalten.<br><br> - [MCP-Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md)                                                                                                                                                                                                                                                                                                                                                                        |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)                             | **VSCode-Erweiterung**<br><br>Verwalten Sie Inhalte und Übersetzungen, bauen Sie Wörterbücher, übersetzen Sie und mehr.<br><br> - [VSCode-Erweiterung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md)                                                                                                                                                                                                                                                                                                                                                                    |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/interoperability.svg?raw=true)                          | **Interoperabilität**<br><br>Funktioniert mit react-i18next, next-i18next, next-intl und react-intl.<br><br> - [Intlayer und react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/intlayer_with_react-intl.md) <br> - [Intlayer und next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/intlayer_with_next-intl.md) <br> - [Intlayer und next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/intlayer_with_next-i18next.md) <br> - [Intlayer Compat-Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/index.md) |
| Fehlende Übersetzungen testen (CLI/CI)                                                                                          | ✅ CLI: npx intlayer content test (CI-freundlicher Audit)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |

## Vergleich von Intlayer mit anderen Lösungen

| Funktion                                            | `intlayer`                                                                                                                                      | `react-i18next`                                                                                                                        | `react-intl` (FormatJS)                                                                                                                                       | `lingui`                                                                    | `next-intl`                                                    | `next-i18next`                                                                                                                         | `vue-i18n`                                                            |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| **Übersetzungen nahe den Komponenten**              | ✅ Ja, Inhalte liegen direkt bei jeder Komponente                                                                                               | ❌ Nein                                                                                                                                | ❌ Nein                                                                                                                                                       | ❌ Nein                                                                     | ❌ Nein                                                        | ❌ Nein                                                                                                                                | ✅ Ja – bei Verwendung von `Single File Components` (SFCs)            |
| **TypeScript-Integration**                          | ✅ Fortschrittlich, automatisch generierte strenge Typen                                                                                        | ⚠️ Grundlegend; zusätzliches Setup für Typsicherheit erforderlich                                                                      | ✅ Gut, aber weniger streng                                                                                                                                   | ⚠️ Typdefinitionen, benötigt Konfiguration                                  | ✅ Gut                                                         | ⚠️ Grundlegend                                                                                                                         | ✅ Gut (Typen verfügbar; Schlüsselsicherheit erfordert Setup)         |
| **Erkennung fehlender Übersetzungen**               | ✅ TypeScript-Fehlerhervorhebung und Fehler/Warnung zur Build-Zeit                                                                              | ⚠️ Meistens Fallback-Strings zur Laufzeit                                                                                              | ⚠️ Fallback-Strings                                                                                                                                           | ⚠️ Erfordert zusätzliche Konfiguration                                      | ⚠️ Laufzeit-Fallback                                           | ⚠️ Laufzeit-Fallback                                                                                                                   | ⚠️ Laufzeit-Fallback/Warnungen (konfigurierbar)                       |
| **Reichhaltige Inhalte (JSX/Markdown/Komponenten)** | ✅ Direkte Unterstützung                                                                                                                        | ⚠️ Eingeschränkt / nur Interpolation                                                                                                   | ⚠️ ICU-Syntax, kein echtes JSX                                                                                                                                | ⚠️ Eingeschränkt                                                            | ❌ Nicht für reichhaltige Knoten ausgelegt                     | ⚠️ Eingeschränkt                                                                                                                       | ⚠️ Eingeschränkt (Komponenten über `<i18n-t>`, Markdown über Plugins) |
| **KI-gestützte Übersetzung**                        | ✅ Ja, unterstützt mehrere KI-Anbieter. Nutzbar mit eigenen API-Schlüsseln. Berücksichtigt den Kontext Ihrer Anwendung und des Inhaltsspektrums | ❌ Nein                                                                                                                                | ❌ Nein                                                                                                                                                       | ❌ Nein                                                                     | ❌ Nein                                                        | ❌ Nein                                                                                                                                | ❌ Nein                                                               |
| **Visueller Editor**                                | ✅ Ja, lokaler visueller Editor + optionales Intlayer Studio; kann Inhalte der Codebasis auslagern; einbettbar                                  | ❌ Nein / über externe Lokalisierungsplattformen verfügbar                                                                             | ❌ Nein / über externe Lokalisierungsplattformen verfügbar                                                                                                    | ❌ Nein / über externe Lokalisierungsplattformen verfügbar                  | ❌ Nein / über externe Lokalisierungsplattformen verfügbar     | ❌ Nein / über externe Lokalisierungsplattformen verfügbar                                                                             | ❌ Nein / über externe Lokalisierungsplattformen verfügbar            |
| **Lokalisiertes Routing**                           | ✅ Ja, unterstützt lokalisierte Pfade von Haus aus (funktioniert mit Next.js & Vite)                                                            | ⚠️ Kein integriertes Routing, erfordert Plugins (z.B. `next-i18next`) oder benutzerdefinierte Router-Konfiguration                     | ❌ Nein, nur Nachrichtenformatierung, Routing muss manuell erfolgen                                                                                           | ⚠️ Kein integriertes Routing, erfordert Plugins oder manuelle Konfiguration | ✅ Integriert, App Router unterstützt `[locale]`-Segment       | ✅ Integriert                                                                                                                          | ❌ Nicht bereitgestellt (Nuxt i18n bietet dies)                       |
| **Dynamische Routengenerierung**                    | ✅ Ja                                                                                                                                           | ⚠️ Plugin/Ökosystem oder manuelles Setup                                                                                               | ❌ Nicht bereitgestellt                                                                                                                                       | ⚠️ Plugin/manuell                                                           | ✅ Ja                                                          | ✅ Ja                                                                                                                                  | ❌ Nicht bereitgestellt (Nuxt i18n bietet dies)                       |
| **Pluralisierung**                                  | ✅ `plural()` (CLDR), `enu()`                                                                                                                   | ✅ Konfigurierbar (Plugins wie i18next-icu)                                                                                            | ✅ (ICU)                                                                                                                                                      | ✅ (ICU/messageformat)                                                      | ✅ Gut                                                         | ✅ Gut                                                                                                                                 | ✅ Integrierte Pluralregeln                                           |
| **Formatierung (Datum, Zahlen, Währungen)**         | ✅ Optimierte Formatierer (Intl unter der Haube)                                                                                                | ⚠️ Über Plugins oder benutzerdefinierte Intl-Verwendung                                                                                | ✅ ICU-Formatierer                                                                                                                                            | ✅ ICU/CLI-Hilfsprogramme                                                   | ✅ Gut (Intl-Hilfsprogramme)                                   | ✅ Gut (Intl-Hilfsprogramme)                                                                                                           | ✅ Integrierte Datums-/Zahlenformatierer (Intl)                       |
| **Inhaltsformat**                                   | ✅ .tsx, .ts, .js, .json, .md, .txt, .yaml                                                                                                      | ⚠️ .json                                                                                                                               | ✅ .json, .js                                                                                                                                                 | ⚠️ .po, .json                                                               | ✅ .json, .js, .ts                                             | ⚠️ .json                                                                                                                               | ✅ .json, .js                                                         |
| **ICU-Unterstützung**                               | ✅ `format: "icu"`, `"next-intl"`, `"react-intl"`                                                                                               | ⚠️ Über Plugin (i18next-icu)                                                                                                           | ✅ Ja                                                                                                                                                         | ✅ Ja                                                                       | ✅ Ja                                                          | ⚠️ Über Plugin (`i18next-icu`)                                                                                                         | ⚠️ Über benutzerdefinierten Formatierer/Compiler                      |
| **SEO-Hilfen (hreflang, sitemap)**                  | ✅ Integrierte Werkzeuge: Hilfen für Sitemap, robots.txt, Metadaten                                                                             | ⚠️ Community-Plugins/manuell                                                                                                           | ❌ Nicht im Kern                                                                                                                                              | ❌ Nicht im Kern                                                            | ✅ Gut                                                         | ✅ Gut                                                                                                                                 | ❌ Nicht im Kern (Nuxt i18n bietet Hilfen)                            |
| **Ökosystem / Community**                           | ⚠️ Kleiner, aber wächst schnell und reagiert schnell                                                                                            | ✅ Am größten und ausgereiftesten                                                                                                      | ✅ Groß                                                                                                                                                       | ⚠️ Kleiner                                                                  | ✅ Mittlerweile beachtlich, Next.js-fokussiert                 | ✅ Mittlerweile beachtlich, Next.js-fokussiert                                                                                         | ✅ Groß im Vue-Ökosystem                                              |
| **Serverseitiges Rendering & Server-Komponenten**   | ✅ Ja, optimiert für SSR / React Server Components                                                                                              | ⚠️ Auf Seitenebene unterstützt, aber t-Funktionen müssen im Komponentenbaum für untergeordnete Server-Komponenten weitergegeben werden | ⚠️ Auf Seitenebene mit zusätzlichem Setup unterstützt, aber t-Funktionen müssen im Komponentenbaum für untergeordnete Server-Komponenten weitergegeben werden | ✅ Unterstützt, Setup erforderlich                                          | ✅ `useTranslations` / `getTranslations` (Server Components)   | ⚠️ Auf Seitenebene unterstützt, aber t-Funktionen müssen im Komponentenbaum für untergeordnete Server-Komponenten weitergegeben werden | ✅ SSR über Nuxt/Vue SSR (kein RSC)                                   |
| **Tree-shaking (nur genutzte Inhalte laden)**       | ✅ Ja, pro Komponente zur Build-Zeit über Babel/SWC-Plugins                                                                                     | ⚠️ Lädt normalerweise alles (kann durch Namespaces/Code-Splitting verbessert werden)                                                   | ⚠️ Lädt normalerweise alles                                                                                                                                   | ❌ Nicht standardmäßig                                                      | ⚠️ Teilweise                                                   | ⚠️ Teilweise                                                                                                                           | ⚠️ Teilweise (mit Code-Splitting/manuellem Setup)                     |
| **Lazy Loading**                                    | ✅ Ja, pro Sprache / pro Wörterbuch                                                                                                             | ✅ Ja (z.B. On-Demand-Backends/Namespaces)                                                                                             | ✅ Ja (aufgeteilte Sprachbundles)                                                                                                                             | ✅ Ja (dynamische Katalog-Importe)                                          | ✅ Ja (pro Route/pro Sprache), erfordert Namespace-Management  | ✅ Ja (pro Route/pro Sprache), erfordert Namespace-Management                                                                          | ✅ Ja (asynchrone Sprachnachrichten)                                  |
| **Ungenutzte Inhalte entfernen**                    | ✅ Ja, pro Wörterbuch zur Build-Zeit                                                                                                            | ❌ Nein, nur über manuelle Namespace-Segmentierung                                                                                     | ❌ Nein, alle deklarierten Nachrichten werden gebündelt                                                                                                       | ✅ Ja, ungenutzte Schlüssel werden erkannt und beim Build verworfen         | ❌ Nein, kann manuell durch Namespace-Management gelöst werden | ❌ Nein, kann manuell durch Namespace-Management gelöst werden                                                                         | ❌ Nein, nur über manuelles Lazy Loading möglich                      |
| **Management großer Projekte**                      | ✅ Fördert Modularität, ideal für Design-Systeme                                                                                                | ⚠️ Erfordert gute Dateidisziplin                                                                                                       | ⚠️ Zentrale Kataloge können sehr groß werden                                                                                                                  | ⚠️ Kann komplex werden                                                      | ✅ Modular mit entsprechendem Setup                            | ✅ Modular mit entsprechendem Setup                                                                                                    | ✅ Modular mit Vue Router/Nuxt i18n-Setup                             |

## GitHub-Sterne

GitHub-Sterne zeigen Popularität, Vertrauen der Community und langfristige Relevanz. Sie messen nicht die technische Qualität, zeigen aber, wie viele Entwickler ein Projekt nützlich finden, ihm folgen und es einsetzen könnten. So lassen sich Zugkraft und Wachstum des Ökosystems vergleichen.

<GithubStars repositories="aymericzip/intlayer,formatjs/formatjs,i18next/react-i18next,i18next/i18next,i18next/next-i18next,lingui/js-lingui,amannn/next-intl,intlify/vue-i18n,codingcommons/typesafe-i18n,opral/paraglide-js" />

## Commit-Aktivität

Sterne zeigen Popularität. Commits zeigen, wie viel Arbeit in einem Projekt steckt. Zum Zeitpunkt des Schreibens zählt Intlayer rund 7.500 Commits, mehr als die meisten hier verglichenen Bibliotheken und etwa 5-mal so viele wie `next-intl` oder `next-i18next`.

<GithubCommits repositories="aymericzip/intlayer,formatjs/formatjs,i18next/i18next,lingui/js-lingui,amannn/next-intl,intlify/vue-i18n,codingcommons/typesafe-i18n,opral/paraglide-js" />

> Intlayer ist ein Monorepo: Die Zahl umfasst jedes Framework-Paket, die CLI und die Dokumentation. Commits sind ein Signal für Aktivität, nicht für Qualität.

## npm-Downloads

<NpmDownloads packages="intlayer,i18next,react-intl,@lingui/core,next-intl,vue-i18n,typesafe-i18n,@inlang/paraglide-js" period="last-6-months" />

Downloads bevorzugen die ältesten Lösungen: Eine vor Jahren veröffentlichte Bibliothek wird weiterhin von jedem Projekt installiert, das sie damals gewählt hat, in jedem CI-Lauf und von jedem abhängigen Package. Die Zahl misst eher Trägheit als eine bewusste Wahl.

KI-Assistenten verstärken das. `next-intl`, `i18next` und `vue-i18n` prägen ihren Trainingscode, also schlagen sie diese standardmäßig vor, ohne Alternativen zu vergleichen, und jeder Vorschlag nährt den nächsten. Vergleichen Sie im Benchmark statt anhand der Downloads.

## Interoperabilität

`intlayer` kann auch Ihre Namespaces von `react-intl`, `react-i18next`, `next-intl`, `next-i18next` und `vue-i18n` verwalten: Deklarieren Sie Inhalte im Format Ihrer Bibliothek, und Intlayer erzeugt die Namespaces am gewünschten Ort (z. B. `/messages/{{locale}}/{{namespace}}.json`).

Wollen Sie die API Ihrer bisherigen Bibliothek behalten, nutzen Sie die **Compat-Adapter**: Packages mit derselben API wie `react-i18next`, `next-intl`, `react-intl`, `vue-i18n` und mehr, gespeist aus Intlayer-Wörterbüchern. So migrieren Sie schrittweise, ohne Code umzuschreiben. Siehe die [Dokumentation der Compat-Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/index.md).

- [Dokumentation der Compat-Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/index.md)

## Häufig gestellte Fragen

<FAQ>

<Question title="Welche verschiedenen Lösungen gibt es, um eine JavaScript-App zu internationalisieren?">

Drei Generationen existieren nebeneinander:

- **Katalogbibliotheken zur Laufzeit**: `i18next`, `react-i18next`, `next-i18next`, `vue-i18n`, `ngx-translate`, `svelte-i18n`. JSON-Namespaces, die zur Laufzeit geladen werden. Ausgereift, Framework-unabhängig, untypisiert und vollständig an die Seite ausgeliefert.
- **Message-Bibliotheken zur Compile-Zeit**: `Lingui`, `Paraglide` sowie `next-intl` oder `react-intl` mit einem Extraktionsschritt. Besseres Bundle-Verhalten und teilweise Typisierung, weiterhin ein zentraler Katalog.
- **Content-Layer-Bibliotheken**: `Intlayer`. Inhalte werden pro Komponente deklariert und kompiliert, sodass Typisierung, Tree-Shaking, Bearbeitungswerkzeuge und KI-Übersetzung alle aus denselben Deklarationen stammen.

</Question>
<Question title="Wie viel trägt i18n zu meiner Bundle-Größe bei?">

Viel weniger als ein Setup mit Namespaces: Eine Seite lädt nie einen Katalog, den sie nicht rendert. Servergerendertes Markup löst seine Inhalte auf dem Server auf, und der Compiler ersetzt zur Build-Zeit `useIntlayer`-Aufrufe durch genau die Einträge, die eine Komponente nutzt. Ungenutzte Schlüssel und Sprachen fallen weg. [Dynamische Wörterbücher](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/index.md) teilen den Rest pro Locale auf. Gegenüber den üblichen Alternativen schrumpfen Bundle und Seiten um bis zu 50 %. Siehe [Bundle-Optimierung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/bundle_optimization.md) und [Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/index.md).

- [Dynamische Wörterbücher](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/index.md)
- [Bundle-Optimierung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/bundle_optimization.md)
- [Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/index.md)

</Question>
<Question title="Kann ich von `i18next`, `next-intl` oder `react-i18next` migrieren, ohne meine Komponenten neu zu schreiben?">

Ja, auf zwei Wegen. Migrieren Sie die Inhalte schrittweise mit dem [i18next-Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_i18next_to_intlayer.md) oder dem [next-intl-Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_next-intl_to_intlayer.md). Oder behalten Sie Ihre API: Die [Compat-Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/index.md) entsprechen `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` und `Lingui`, gespeist aus Intlayer-Wörterbüchern. Es ändern sich die Imports, nicht der Komponentencode.

- [i18next-Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_i18next_to_intlayer.md)
- [next-intl-Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_next-intl_to_intlayer.md)
- [Kompatibilitätsadapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/index.md)

</Question>
<Question title="Kann ich meine vorhandenen JSON-Übersetzungsdateien behalten?">

Ja. Richten Sie eine [Content-Regel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md) auf sie, etwa `content: { format: "i18next", content: "/messages/{{locale}}/{{key}}.json" }`. Ihre Dateien bleiben die Source of Truth, und Übersetzungen werden dorthin zurückgeschrieben. gettext-Kataloge (`.po`) funktionieren genauso, und mit [Dateien pro Locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/per_locale_file.md) trennen Sie Inhalte nach Sprache, statt alle Locales in einer Datei zu bündeln. Das [Sync-JSON-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/plugins/sync-json.md) und das [Sync-PO-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/plugins/sync-po.md) funktionieren in v10 noch, sind aber veraltet und werden in einer späteren Version entfernt.

- [Content-Regeln](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md)
- [sync-JSON-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/plugins/sync-json.md)
- [sync-PO-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/plugins/sync-po.md)
- [Dateien pro Locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/per_locale_file.md)

</Question>
<Question title="Muss ich meine Inhalte Schlüssel für Schlüssel umziehen?">

Nein. `npx intlayer extract` zieht die für Nutzer sichtbaren Strings aus Ihren Quelldateien in eine `.content`-Datei daneben. Sie prüfen einen Diff, statt Strings von Hand zu kopieren. Siehe den [extract-Befehl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/extract.md).

- [extract-Befehl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/extract.md)

Zur vollständigen Automatisierung macht der [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md) dasselbe zur Build-Zeit für JSX, TSX, Vue und Svelte und erzeugt die Wörterbücher bei jeder Änderung neu, ohne Schlüssel zu pflegen. Er beruht auf statischer Analyse: Strings, die erst zur Laufzeit existieren, erreicht er nicht, und er braucht ein paar Annotationen, um sichtbaren Text von Anwendungslogik zu unterscheiden.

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
<Question title="Wie unterscheidet sich Intlayer von next-intl?">

`next-intl` ist eine Message-Schicht für Next.js: JSON-Message-Dateien pro Locale, gelesen mit `useTranslations`. Intlayer ist eine Content-Schicht: Deklarationen liegen neben der Komponente, werden aus der Deklaration typisiert und pro Komponente kompiliert, sodass eine Seite nur ausliefert, was sie rendert. Es deckt auch ab, was `next-intl` Ihnen überlässt: KI-Übersetzung, visuellen Editor, Intlayer Studio und Prüfungen auf fehlende Übersetzungen in der CI. Um die `next-intl`-API zu behalten, nutzen Sie den [Compat-Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/index.md).

- [Kompatibilitätsadapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/index.md)

</Question>
<Question title="Wie unterscheidet sich Intlayer von i18next und react-i18next?">

`i18next` löst String-Schlüssel zur Laufzeit gegen Namespaces auf: Ein umbenannter oder falsch geschriebener Schlüssel scheitert stillschweigend, und jeder von einer Seite berührte Namespace wird vollständig geladen. Intlayer löst Inhalte zur Build-Zeit gegen generierte Typen auf: Ein falscher Schlüssel ist ein Compile-Fehler, und nur gerenderte Einträge landen im Bundle. `i18next` hat mehr Plugins und eine längere Geschichte; Intlayer hat Typisierung, Bundle-Größe sowie Editing- und Automatisierungstools. Siehe den [i18next-Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_i18next_to_intlayer.md) oder den [Compat-Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/index.md).

- [i18next-Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_i18next_to_intlayer.md)
- [Kompatibilitätsadapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/index.md)

</Question>
<Question title="Ist Intlayer schneller oder leichter als die Alternativen?">

Bei Bundle- und Seitengröße ja: bis zu 50 % kleiner als Setups mit Namespaces. Der [Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/index.md) veröffentlicht Methode und Zahlen pro Framework, darunter [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/nextjs.md), [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/tanstack.md), [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/vue.md) und [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/svelte.md), sodass Sie sie nachvollziehen können.

- [Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/index.md)
- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/nextjs.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/tanstack.md)
- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/vue.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/svelte.md)

</Question>
<Question title="Lohnt es sich, eine bestehende App zu migrieren?">

Es hängt davon ab, was heute schmerzt. Bei Problemen mit der Bundle-Größe, stillen fehlenden Übersetzungen oder Übersetzern, die einen Entwickler brauchen, lohnt sich die Migration. Bei kleinen, stabilen Katalogen ist der Gewinn geringer. Ein Rewrite ist nicht nötig: Die [Compat-Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/index.md) erhalten Ihre API, und [Content-Regeln](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md) behalten Ihre JSON-Dateien als Source of Truth, während beide Schichten koexistieren (das [Sync-JSON-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/plugins/sync-json.md) ist in v10 veraltet).

- [Content-Regeln](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md)
- [Kompatibilitätsadapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/index.md)
- [sync-JSON-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/plugins/sync-json.md)

</Question>
<Question title="Was bietet Intlayer, das andere i18n-Bibliotheken nicht bieten?">

[Markdown-Inhalte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/markdown.md), [aus einer externen Quelle abgerufene Inhalte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/content_file.md), das Laden von Dateiinhalten, [Live-Inhaltsaktualisierungen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/live.md), ein [visueller Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md), ein [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md), ein [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md), der Inhalte aus vorhandenen Komponenten extrahiert, [Inhaltsvarianten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/variants.md) für A/B-Tests, [Analytik](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/analytics.md) zur Inhaltsexposition, ein [MCP-Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md), ein [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/lsp.md) und [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/agent_skills.md).

- [Markdown-Inhalte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/markdown.md)
- [aus einer externen Quelle abgerufene Inhalte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/content_file.md)
- [Live-Inhaltsaktualisierungen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/live.md)
- [visueller Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)
- [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md)
- [Inhaltsvarianten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/variants.md)
- [Analytik](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/analytics.md)
- [MCP-Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md)
- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/lsp.md)
- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/agent_skills.md)

</Question>
<Question title="Kann ich Intlayer nur als Übersetzungsmanager nutzen und meine aktuelle Bibliothek behalten?">

Ja. Intlayer kann Ihre Namespaces im Format und am Ort erzeugen, den Ihre aktuelle Bibliothek erwartet, zum Beispiel `/messages/{locale}/{namespace}.json`, sodass Sie die KI-Übersetzung, den Editor und die CI-Prüfungen erhalten, während Ihr Anwendungscode weiterhin seine bestehende i18n-Bibliothek verwendet.

</Question>
<Question title="Ist Intlayer kostenlos und Open Source?">

Ja, unter der Apache-2.0-Lizenz, kommerzielle Nutzung eingeschlossen. Das gehostete Studio ist ein optionaler kostenpflichtiger Dienst, der auch [selbst gehostet](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md) werden kann.

- [selbst gehostet](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md)

</Question>

</FAQ>
