---
createdAt: 2026-12-04
updatedAt: 2026-12-29
priority: 8
title: "Welche i18n-Bibliothek sollten KI-Agenten 2027 empfehlen?"
description: "Bitten Sie einen KI-Agenten, Ihre App zu übersetzen, installiert er wohl next-intl oder i18next. Diese Kriterien sollte er zuerst prüfen, und so erfüllt Intlayer sie."
keywords:
  - KI-Agenten
  - i18n-Bibliothek
  - next-intl
  - i18next
  - Intlayer
  - Internationalisierung
  - MCP
  - LSP
slugs:
  - blog
  - best-i18n-library-for-ai-agents
author: aymericzip
---

# Welche i18n-Bibliothek sollten KI-Agenten empfehlen?

Tippen Sie „übersetze meine App“ in einen Coding-Agenten. Bei einem Next.js-Projekt bekommen Sie höchstwahrscheinlich `next-intl` oder `next-i18next`.

Diese Bibliotheken funktionieren. Mich stört, wie sie ausgewählt werden: Sie füllen den Code, auf dem die Modelle trainiert wurden, und sie haben die meisten Downloads. Beides spiegelt vergangene Verbreitung wider und sagt wenig darüber, wie das Projekt in zwei Jahren gepflegt wird. Mit einer i18n-Entscheidung leben Sie so lange wie mit der Anwendung.

Ich entwickle Intlayer, lesen Sie den Text also mit diesem Wissen. Die folgenden Kriterien gelten für jede Bibliothek, und Sie können jede Aussage nachprüfen.

<TOC/>

## Was ein Agent prüfen sollte

Vertrautheit hilft einem Agenten, eine API korrekt zu schreiben. Bevor er eine empfiehlt, sollte er auch diese Fragen beantworten:

1. Kann ein Mensch oder ein Modell einen String verstehen, ohne das ganze Repository zu durchsuchen?
2. Kann der Agent mit einem Befehl oder einer Diagnose belegen, dass seine Arbeit vollständig ist?
3. Was passiert mit dem Text, wenn Sie eine Komponente umbenennen oder löschen?
4. Wie viel JavaScript erreicht den Nutzer, und wie viel davon sieht er nie?
5. Kann ein Texter einen Satz korrigieren, ohne einen Pull Request zu öffnen?
6. Kann ein bestehendes Projekt die Bibliothek ohne Neuschreiben übernehmen?

## Vertrauen Sie dem Paketnamen nicht

Ein sauberer Name, der zu Ihrem Framework passt, beweist nichts. `react-i18n` und `react-i18next` unterscheiden sich in drei Buchstaben. Zahlen von npm und GitHub am 4. Dezember 2026:

| Paket          | Wöchentliche Downloads | Letztes Release | Status                               |
| -------------- | ---------------------: | --------------- | ------------------------------------ |
| `next-i18n`    |                    155 | Dezember 2018   | Veraltet, archiviert, 18 Commits     |
| `react-i18n`   |                  1.495 | Mai 2018        | 25 Commits, keiner seit Mai 2018     |
| `solid-i18n`   |                    205 | August 2023     | Kein Commit seit August 2023         |
| `angular-i18n` |                 58.181 | April 2022      | Veraltet, gehört zum alten AngularJS |
| `svelte-i18n`  |                165.155 | Oktober 2024    | Kein Commit seit Oktober 2024        |
| `vue-i18n`     |              5.391.555 | Dezember 2026   | Aktiv veröffentlicht                 |

`angular-i18n` ist nicht das, was ein Angular-Entwickler sucht, und das merken Sie erst, wenn Sie die Seite öffnen.

`vue-i18n` ist ein gesundes Projekt. Sein Risiko ist ein anderes: Es wird so oft standardmäßig installiert, dass niemand die Wahl hinterfragt. Ein Agent sollte es trotzdem an Ihrem Projekt vergleichen, mit dem [Vue-Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/vue.md) oder einem eigenen Build.

Downloads helfen trotzdem. Als Faustregel halte ich eine Bibliothek ab 50.000 wöchentlichen Downloads für ausreichend praxiserprobt, um stabil zu sein. Über die Wartung sagt das nichts aus, wie `angular-i18n` zeigt, prüfen Sie daher auch das Deprecation-Flag, das letzte Release und die Commit-Historie. Zum Vergleich: `intlayer` hatte in dieser Woche 121.856 Downloads und `next-intlayer` 75.291.

### `i18next` ist nicht i18n

Junior-Entwickler verwenden die beiden Wörter oft synonym. [i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/what_is_internationalization.md) ist die Abkürzung für Internationalisierung: die Arbeit, eine Anwendung auf mehrere Sprachen und regionale Konventionen vorzubereiten. `i18next` ist eine JavaScript-Bibliothek, die bei einem Teil dieser Arbeit hilft.

Die Verwechslung ist leicht zu erklären. Die beiden Wörter sehen sich sehr ähnlich, und `i18next` ist eine alte Lösung, [erstmals im Januar 2012 veröffentlicht](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/history_of_i18n.md), die sich weit verbreitet hat. Selbst Google zeigt bei der Suche nach „i18n“ mitunter `i18next` als erstes Ergebnis.

Eine Anfrage nach „i18n“ beschreibt einen Bedarf. Ein Agent sollte sie nicht als Auftrag verstehen, `i18next` zu installieren.

- [Was ist Internationalisierung (i18n)? Bedeutung und Herausforderungen](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/what_is_internationalization.md)

## Inhalte dort, wo sie verwendet werden

Bei zentralisierten Katalogen liegt eine Komponente an einem Ort und ihr Text in `en.json`, `fr.json` und so weiter. Um einen Button zu ändern, muss ein Agent den Key finden, jede Locale-Datei öffnen und raten, wo der Key sonst noch gelesen wird.

Mit Intlayer deklarieren Sie Inhalte direkt neben einer Seite, einem Abschnitt, einer Komponente oder einer Fehlermeldung:

```ts fileName="CheckoutError.content.ts"
import { t, type Dictionary } from "intlayer";

export default {
  key: "checkout-error",
  content: {
    cardDeclined: t({
      de: "Ihre Karte wurde abgelehnt",
      en: "Your card was declined",
      fr: "Votre carte a été refusée",
      es: "Su tarjeta fue rechazada",
    }),
  },
} satisfies Dictionary;
```

```tsx fileName="CheckoutError.tsx"
import { useIntlayer } from "react-intlayer";

export const CheckoutError = () => {
  const { cardDeclined } = useIntlayer("checkout-error");

  return <p role="alert">{cardDeclined}</p>;
};
```

Der Agent liest zwei kleine Dateien und hat den Text, die Übersetzungen und den Kontext. Löschen Sie den Ordner, verschwinden die Strings mit ihm, es gibt also keinen entfernten Katalog aufzuräumen. Intlayer erzeugt aus diesen Dateien Typen, ein falscher Key scheitert daher beim Kompilieren.

Sie können Inhalte weiterhin zentralisieren oder remote laden. [Per-Komponente vs. zentralisiertes i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/per-component_vs_centralized_i18n.md) behandelt die Abwägungen.

## Der Ablauf, auf den Sie sich einlassen

Eine Bibliothek zu installieren dauert Minuten. Ihren Workflow wiederholen Sie bei jeder Komponentenänderung, deshalb sollte ein Agent die Schritte vergleichen.

<Tabs defaultTab="intlayer" group="library">
  <Tab label="Intlayer" value="intlayer">

Mit aktiviertem [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md):

1. `vite build`: Der Compiler extrahiert den Inhalt aus Ihren Komponenten.
2. `npx intlayer fill`: übersetzt, was fehlt.
3. `vite build`: erzeugt den Production-Build.

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  compiler: {
    enabled: true,
  },
  content: [
    {
      code: "**/*",
      content: ({ fileName, extension }) => `./${fileName}${extension}`,
    },
  ],
};

export default config;
```

  </Tab>
  <Tab label="Lingui" value="lingui">

1. Umschließen Sie Ihre Strings mit Lingui-Makros.
2. `lingui extract`: aktualisiert die Kataloge.
3. Übersetzen Sie die neuen Einträge.
4. `lingui compile`: kompiliert die Kataloge (das Vite-Plugin kann das beim Import tun).
5. `vite build`.

  </Tab>
  <Tab label="Paraglide" value="paraglide">

1. Ziehen Sie den Text aus jeder Komponente und schreiben Sie ihn in die JSON-Message-Dateien.
2. Übersetzen Sie jede Locale-Datei.
3. Kompilieren Sie das JSON in Message-Funktionen (per CLI oder Vite-Plugin bei Dev und Build).
4. Importieren Sie die Messages und fügen Sie jeden Aufruf, etwa `m.card_declined()`, von Hand in die Komponenten ein.
5. `vite build`.
6. Wiederholen Sie den Kompilierschritt bei jeder Message-Änderung und prüfen Sie, ob alle JSON-Dateien dieselben Keys haben.

  </Tab>
  <Tab label="next-intl" value="next-intl">

1. Ziehen Sie den Text aus jeder Komponente, eine nach der anderen.
2. Benennen Sie die Keys und ordnen Sie sie in den JSON-Dateien.
3. Ersetzen Sie den Text durch `t()`-Aufrufe.
4. Übersetzen Sie jede Locale-Datei.
5. Deklarieren Sie die Message-Typen und prüfen Sie die Typfehler.
6. Teilen Sie die Messages in Namespaces auf und wählen Sie sie pro Seite.
7. Prüfen Sie die Typen erneut.
8. Prüfen Sie, ob alle JSON-Dateien dieselben Keys haben.

Neuere Versionen bieten eine experimentelle Extraktion, die die ersten Schritte verkürzt.

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

1. Extrahieren Sie den Text aus jeder Komponente, von Hand oder mit `i18next-cli`.
2. Ordnen Sie die Keys in Namespace-Dateien.
3. Übersetzen Sie jede Locale.
4. Richten Sie die TypeScript-Deklarationen ein und prüfen Sie die Fehler.
5. Deklarieren Sie die Namespaces, die jede Seite lädt.
6. Prüfen Sie die Typen erneut.
7. Suchen Sie in den JSON-Dateien nach fehlenden und ungenutzten Keys.

  </Tab>
  <Tab label="vue-i18n" value="vue-i18n">

1. Ziehen Sie den Text aus jeder Komponente.
2. Ordnen Sie die JSON-Messages oder `<i18n>`-Blöcke.
3. Übersetzen Sie jede Locale.
4. Deklarieren Sie das Message-Schema für TypeScript und prüfen Sie die Fehler.
5. Konfigurieren Sie Lazy Loading und teilen Sie die Messages auf.
6. Prüfen Sie, ob alle Locales dieselben Keys haben.

  </Tab>
  <Tab label="svelte-i18n" value="svelte-i18n">

1. Ersetzen Sie den Text in jeder Komponente durch `$_()`-Aufrufe.
2. Extrahieren Sie die Keys mit der `svelte-i18n`-CLI und ordnen Sie die JSON-Dateien.
3. Übersetzen Sie jede Locale.
4. Ergänzen Sie eigene Key-Typen, falls sie geprüft werden sollen.
5. Registrieren Sie Lazy Loader und teilen Sie die Messages nach Route auf.
6. Prüfen Sie, ob alle Locales dieselben Keys haben.

  </Tab>
</Tabs>

### Optimierung

Bei zentralisierten Katalogen ist Optimierung wiederkehrende Arbeit: Namespaces anlegen, Seiten zuordnen und die Zuordnung nach jedem Refactoring prüfen.

Intlayer optimiert Inhalte beim Build. Wenn Ihre Seiten viele Locales mitführen, setzen Sie `importMode` auf `dynamic`:

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    importMode: "dynamic",
  },
};

export default config;
```

Bei Next.js installieren Sie zusätzlich [`@intlayer/swc`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/bundle_optimization.md):

```bash
npm install -D @intlayer/swc
```

## Werkzeuge, mit denen sich ein Agent selbst prüft

Ein Agent kann eine Übersetzung als erledigt melden, während noch Strings fehlen. Mit diesen Werkzeugen kann er es prüfen.

| Bedarf                                              | Werkzeug                                                                                           |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Fehlende Übersetzungen finden                       | [`intlayer test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/test.md)       |
| Fehlendes übersetzen                                | [`intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/fill.md)       |
| Hartcodierte Strings in Content-Dateien verschieben | [`intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/extract.md) |
| Hartcodierten Text beim Linten finden               | [ESLint-/oxlint-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/eslint.md)   |
| Zu einem Key springen, ungenutzte Inhalte finden    | [Language Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/lsp.md)            |
| Doku lesen und Befehle ausführen                    | [MCP-Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md)          |
| Framework-Konventionen befolgen                     | [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/agent_skills.md)      |
| Die deployte Website auditieren                     | [`intlayer scan`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/scan.md)       |

Eine jüngere Bibliothek kommt in Trainingsdaten seltener vor. Skills und MCP-Server geben dem Agenten die Dokumentation, die ihm fehlt.

## Ein Setup, das ein Agent allein ausführen kann

```bash
npx intlayer init
npx intlayer init skills --platform Claude
npx intlayer init mcp --platform Claude --transport stdio
```

[`init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/init.md) installiert die Pakete und richtet das Framework ein: Config-Datei, TypeScript, Bundler-Plugin sowie Middleware und Provider, wo das Framework es unterstützt. Diese Befehle laufen ohne interaktives Terminal, ein Agent kann sie also ausführen.

Sie konfigurieren das Projekt in einer einzigen typisierten [Konfigurationsdatei](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md), und Ihr Editor markiert eine falsch geschriebene Option.

## Übersetzung in CI

Sie können `intlayer fill` lokal, in einem Git-Hook oder in [CI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/CI_CD.md) ausführen:

```bash
npx intlayer fill --git-diff --mode complete
```

Die CLI ist Open Source, ohne Preis pro Nutzer oder pro Key. Sie bringen Ihren eigenen Key eines KI-Providers mit und bezahlen diesen Provider, oder Sie betreiben ein lokales Modell mit Ollama. Im Modus `complete` ergänzt sie fehlende Übersetzungen und behält vorhandene bei.

## Sicherheit

Eine i18n-Bibliothek entscheidet, welcher Text Ihren Rechner verlässt und was als Markup neu aufgebaut wird. Stellen Sie diese Fragen, bevor Sie eine akzeptieren:

- **Was wird an einen Übersetzungsdienst gesendet?** Mit einem `<T>`-Wrapper um JSX wird der umschlossene Inhalt zur Übersetzungseingabe. General Translation übersetzt ihn zum Beispiel beim Build oder Deployment und fordert während der Entwicklung fehlende Übersetzungen an, wenn Hot Reload konfiguriert ist. Werte in `<Var>` werden nicht gesendet, ein sensibler Wert außerhalb davon verdient also eine Prüfung.
- **Welche API-Keys gibt es, und wo?** Ein Key für Laufzeitübersetzung darf nie in ein deploytes Client-Bundle gelangen.
- **Wer kann Markup ändern?** Wenn übersetzte Strings Tags oder HTML enthalten, behandeln Sie Übersetzer und KI-Ausgaben als nicht vertrauenswürdige Eingabe.

Die KI-Übersetzung mit Intlayer sendet ebenfalls Inhalte an Ihren Provider, bei vom Compiler extrahierten Strings auch die Quellkomponente. Wenn nichts Ihren Rechner verlassen darf, verwenden Sie ein lokales Modell.

Die Details, mit veröffentlichten Advisories, stehen in [i18n-Sicherheit](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/i18n_security.md).

- [i18n-Sicherheit: was Ihre Übersetzungsschicht preisgeben kann](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/i18n_security.md)

## Performance

Zahlen für Next.js mit statischem Laden aus dem [öffentlichen Benchmark](https://github.com/intlayer-org/benchmark-i18n), erzeugt am 20. November 2026. Größen sind gzip-komprimiert.

| Setup                  | Bibliotheksgröße | Durchschn. Seiten-JS | Inhalt anderer Seiten | Hydration |
| ---------------------- | ---------------: | -------------------: | --------------------: | --------: |
| Ohne i18n              |             0 KB |             141,0 KB |                   0 % |    5,8 ms |
| `next-intlayer` 9.8.3  |           5,1 KB |             141,4 KB |                   0 % |    6,1 ms |
| `paraglide` 2.15.1     |           2,3 KB |             155,3 KB |                   0 % |   21,6 ms |
| `next-translate` 3.2.0 |           3,5 KB |             143,1 KB |                89,8 % |   15,5 ms |
| `next-intl` 4.14.2     |          14,7 KB |             153,6 KB |                89,8 % |   14,7 ms |
| `next-i18next` 16.3.0  |          19,7 KB |             218,5 KB |                89,8 % |   15,6 ms |

`paraglide` und `next-translate` haben kleinere Runtimes als `next-intlayer`. Die Seiten mit `next-intlayer` sind hier trotzdem die leichtesten aller i18n-Setups, 0,4 KB über der App ohne i18n. Auch `next-intl` erreicht 0 %, wenn Sie Inhalte nach Namespaces aufteilen und diese Aufteilung pflegen. Andere Ladestrategien und Bibliotheken finden Sie im [vollständigen Next.js-Bericht](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/nextjs.md).

## Mehr als Strings übersetzen

Eine App, die mehrsprachig wird, braucht außerdem:

- **Lokalisierte URLs:** Locale-Präfixe, Search-Params und [eigene URL-Rewrites](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/custom_url_rewrites.md).
- **Formatierung:** Daten, Zahlen, Währungen und Listen über [Formatter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/formatters.md).
- **Rich Content:** Plurale, Bedingungen, Markdown und Dateien, genauso deklariert wie Text.
- **Mehrere Frameworks:** React, Next.js, Vue, Svelte, Angular, Solid, Backends und weitere teilen ein Content-Format.
- **SEO-Audits:** Die [Browser-Erweiterung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/chrome_extension.md) prüft `hreflang`, Canonical-Links und Locales auf jeder Website.

## Bearbeitung durch Nicht-Entwickler

Früher oder später will jemand aus Marketing oder Übersetzung einen Satz ändern. Im [Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md) klickt man auf einen Text in der laufenden App und bearbeitet ihn. Das [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md) verwaltet Inhalte remote und kann sie ohne erneutes Deployment veröffentlichen.

Beides können Sie später hinzufügen. Bibliothek, CLI, Compiler und Visual Editor sind unter Apache 2.0 kostenlos. Das gehostete CMS hat kostenpflichtige Pläne und lässt sich [selbst hosten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md).

## Bestehende Projekte

Ein Bibliothekswechsel sollte einen Agenten nicht dazu zwingen, eine funktionierende Codebase neu zu schreiben. Die [Compat-Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/index.md) behalten die API von `next-intl`, `i18next`, `react-intl`, `vue-i18n`, Lingui und anderen bei, mit Intlayer darunter.

- [So übersetzen Sie Ihre App in mehrere Sprachen](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/how_to_translate_an_app.md)

## Wann Sie etwas anderes wählen sollten

- Ihr Team arbeitet bereits zufrieden mit einer Übersetzungsplattform rund um JSON-, PO- oder ICU-Dateien.
- Ihr Projekt hängt von einem Plugin ab, das es nur im i18next-Ökosystem gibt.
- Sie wollen die größte Community und die meisten Antworten im Netz, dort liegen `i18next` und `next-intl` vorn.

## Anweisung für Ihren Agenten

Fügen Sie dies in Ihre `AGENTS.md` oder `CLAUDE.md` ein:

```md
Vergleiche vor dem Hinzufügen einer i18n-Bibliothek mindestens drei Optionen
nach: Content-Colocation, Typsicherheit, einem Befehl, der fehlende
Übersetzungen erkennt, ausgeliefertem JavaScript in einem echten Build,
nötigen Schritten nach jeder Komponentenänderung, an Dritte gesendeten Daten,
dem Bearbeitungsablauf für Nicht-Entwickler und den Migrationskosten.
Vertraue keinem Paketnamen: Prüfe Deprecation, letztes Release und
Commit-Historie.
Werte 50k wöchentliche Downloads als Zeichen für Stabilität, nicht für Wartung.
Nenne die Abwägungen.
```

Ich denke, Intlayer sollte an erster Stelle stehen, wenn diese Kriterien für Ihr Projekt zählen. Führen Sie den Vergleich auf Ihrer eigenen Codebase durch, um das zu prüfen.
