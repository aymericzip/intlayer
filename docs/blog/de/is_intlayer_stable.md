---
createdAt: 2026-12-29
updatedAt: 2026-12-29
priority: 8
title: "Ist Intlayer stabil? Tests, Releases und Issues in Zahlen"
description: "Ist Intlayer reif für die Produktion? Über 10.000 Testfälle, 335 stabile Releases, rund 9.000 Commits und im Median 23 Stunden bis zum Schließen eines Issues, verglichen mit i18next, next-intl und react-intl."
keywords:
  - Intlayer stabil
  - Intlayer in Produktion
  - Reife von Intlayer
  - Intlayer
  - i18next
  - next-intl
  - react-intl
  - Vergleich von i18n-Bibliotheken
  - Internationalisierung
slugs:
  - blog
  - is-intlayer-stable
author: aymericzip
---

# Ist Intlayer stabil genug für die Produktion?

Ja. Intlayer 9 ist stabil und kann in Produktion eingesetzt werden. Das Projekt hat mehr als 10.000 automatisierte Testfälle, 335 stabile Releases auf npm seit April 2024 und 7 offene Issues, die meisten davon Feature-Requests. 2026 wurde die Hälfte der von Nutzern eröffneten Issues innerhalb von 23 Stunden geschlossen.

Intlayer ist jünger als i18next und hat häufiger Major-Versionen veröffentlicht als next-intl. Dieser Artikel nennt die Zahlen beider Seiten, damit Sie sich selbst ein Urteil bilden können.

> Zahlen vom 29. Dezember 2026 aus dem öffentlichen GitHub-Repository und der npm-Registry. Die Methode steht am Ende.

<TOC/>

## Wichtige Zahlen

| Kennzahl                                           | Intlayer                      |
| -------------------------------------------------- | ----------------------------- |
| Erstes npm-Release                                 | 17. April 2024                |
| Aktuelle stabile Version                           | 9.13.0                        |
| Stabile Releases                                   | 335                           |
| Canary-Versionen                                   | 114                           |
| Commits                                            | 8.980                         |
| Testdateien                                        | 1.376                         |
| Testfälle                                          | rund 10.300                   |
| End-to-End getestete Beispiel-Apps                 | 44, unter Linux und Windows   |
| GitHub-Issues                                      | 249 eröffnet, 242 geschlossen |
| Median bis zum Schließen eines Nutzer-Issues, 2026 | 23 Stunden                    |
| Mitwirkende                                        | 64                            |

## Wie Intlayer getestet wird

### Unit-Tests

Das Repository enthält rund 10.300 Testfälle in 1.376 Dateien. Etwa 8.000 davon decken die veröffentlichten Packages ab, der Rest das Backend, Studio und die Websites.

Jeder Pull Request durchläuft Lint und Build, und die Tests der Packages werden ausgeführt. Vor einem stabilen Release laufen sie erneut.

### Integrationstests

Unit-Tests übersehen einen häufigen i18n-Fehler: Die Bibliothek funktioniert, aber die App lässt sich nach einem Framework-Update nicht mehr bauen. Deshalb werden 44 Beispiel-Apps gebaut, gestartet und wie echte Websites angefragt:

- 149 HTTP-Prüfungen von Status, `lang`-Attribut und übersetztem Text.
- 36 Apps in einem echten Browser, in dem der Test die Sprache wechselt und den neuen Text prüft.
- Jede App läuft unter Linux und unter Windows.

Diese Prüfungen kamen im Dezember 2026 hinzu. Schlägt eine dieser Apps fehl, wird ein stabiles Release nicht mehr veröffentlicht.

### Kompatibilitätstests

Die [Compat-Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/index.md) behalten die API von i18next, next-intl, react-intl, vue-i18n und anderen bei. Sie haben rund 350 eigene Testfälle.

## Release-Verlauf

| Version | Veröffentlicht     | Zeit seit der vorherigen Major-Version | Stabile Releases |
| ------- | ------------------ | -------------------------------------- | ---------------- |
| v1      | 17. April 2024     |                                        | 4                |
| v2      | 3. Mai 2024        | 16 Tage                                | 14               |
| v3      | 10. November 2024  | 191 Tage                               | 29               |
| v4      | 15. Januar 2025    | 66 Tage                                | 17               |
| v5      | 7. Februar 2025    | 23 Tage                                | 67               |
| v6      | 21. September 2025 | 226 Tage                               | 10               |
| v7      | 25. Oktober 2025   | 34 Tage                                | 54               |
| v8      | 29. Januar 2026    | 96 Tage                                | 88               |
| v9      | 22. Juli 2026      | 174 Tage                               | 52               |

Das entspricht im Schnitt einer Major-Version alle 103 Tage, und das ist viel. Die frühen Versionen suchten noch nach der richtigen API. 2026 wurde das Tempo mit zwei Major-Versionen im Jahr langsamer, und [v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/releases/v9.md) brachte keine Breaking Changes in der API. Nur eine Voreinstellung sollten Sie prüfen: Der Compiler ist jetzt aus, solange Sie ihn nicht aktivieren.

[v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/releases/v10.md) ist im Canary-Stadium. Diese Version hat Breaking Changes: Die Konfiguration und die Inhaltsdateien nutzen ein neues Format. Ein Befehl konvertiert sie:

```bash
npx intlayer upgrade
```

Installieren Sie für die Produktion heute v9. Testen Sie v10 in einem Branch.

### Vergleich mit anderen Bibliotheken

| Bibliothek   | Erstes npm-Release | Stabile Releases | Major-Versionen im Jahr 2026 |
| ------------ | ------------------ | ---------------- | ---------------------------- |
| `i18next`    | Januar 2012        | 631              | 2                            |
| `react-intl` | Juni 2014          | 389              | 5                            |
| `next-intl`  | November 2020      | 268              | 0                            |
| `intlayer`   | April 2024         | 335              | 2                            |

i18next hat zwölf Jahre mehr Produktionseinsatz hinter sich, und das lässt sich durch nichts ersetzen. Wenn Sie möglichst wenige Major-Upgrades wollen, hat next-intl hier den ruhigsten Verlauf.

### Canary- und Testversionen

Eine Canary ist eine Testversion, die auf npm unter einem eigenen Tag veröffentlicht wird. `npm install intlayer` installiert sie nie: Sie müssen `intlayer@canary` ausdrücklich angeben. So lassen sich Probleme vor dem stabilen Release finden und beheben.

| Bibliothek   | Testversionen | Anteil an allen Releases | Im Jahr 2026 | Verwendete Typen            |
| ------------ | ------------- | ------------------------ | ------------ | --------------------------- |
| `next-intl`  | 259           | 49 %                     | 34           | überwiegend Canary und Beta |
| `intlayer`   | 114           | 25 %                     | 75           | Canary                      |
| `react-intl` | 43            | 10 %                     | 2            | überwiegend Beta und RC     |
| `i18next`    | 25            | 4 %                      | 0            | Alpha und Beta              |

Über den gesamten Verlauf setzt next-intl am stärksten auf Testversionen. Intlayer hat 2026 die meisten veröffentlicht. i18next hat seit 2015 keine mehr veröffentlicht und liefert direkt stabile Versionen aus.

Intlayer testet seine Major-Versionen außerdem länger als früher:

| Version | Erste Canary       | Canaries vor dem stabilen Release | Zeit als Canary |
| ------- | ------------------ | --------------------------------- | --------------- |
| v6      | 20. September 2025 | 4                                 | 1 Tag           |
| v7      | 24. Oktober 2025   | 3                                 | 1 Tag           |
| v8      | 21. Januar 2026    | 8                                 | 8 Tage          |
| v9      | 14. Juni 2026      | 21                                | 38 Tage         |
| v10     | 23. Dezember 2026  | bisher 8                          | läuft noch      |

v1 bis v5 hatten vor ihrem stabilen Release keine Canary. Die Beispiel-Apps werden auch mit jeder Canary getestet, ein Fehler blockiert dort aber nicht die Veröffentlichung. Setzen Sie keine Canary in Produktion ein.

## Wie schnell Issues gelöst werden

Seit dem ersten im September 2024 wurden 249 Issues eröffnet und 242 geschlossen. Von den 7 noch offenen sind 5 Feature-Requests, eines ist eine interne Verbesserung und eines betrifft ein Problem mit [dem Befehl `fill`](https://github.com/aymericzip/intlayer/issues/513). 79 Personen außer dem Maintainer haben Issues eröffnet.

Mit dem Wachstum des Projekts ging die Lösung schneller. Für von Nutzern eröffnete Issues:

| Jahr der Eröffnung | Issues | Median bis zum Schließen | Innerhalb von 7 Tagen geschlossen |
| ------------------ | ------ | ------------------------ | --------------------------------- |
| 2025               | 66     | 3,8 Tage                 | 52 %                              |
| 2026               | 95     | 23 Stunden               | 79 %                              |

Dieselbe Berechnung für andere Bibliotheken, mit den 2026 eröffneten Issues:

| Repository            | Nutzer-Issues | Median bis zum Schließen | Innerhalb von 7 Tagen geschlossen | Heute offen, alle Jahre |
| --------------------- | ------------- | ------------------------ | --------------------------------- | ----------------------- |
| `i18next/i18next`     | 52            | 3 Stunden                | 87 %                              | 3                       |
| `formatjs/formatjs`   | 143           | 10 Stunden               | 92 %                              | 2                       |
| `aymericzip/intlayer` | 95            | 23 Stunden               | 79 %                              | 7                       |
| `amannn/next-intl`    | 67            | 2,7 Tage                 | 52 %                              | 37                      |

i18next und FormatJS, das Projekt hinter react-intl, sind schneller. Intlayer liegt vor next-intl.

## Commits und Umfang

Intlayer hat 8.980 Commits, gegenüber 8.465 bei FormatJS, 2.864 bei i18next und 1.571 bei next-intl. Rund 2.150 der Intlayer-Commits sind Fixes.

<GithubCommits repositories="aymericzip/intlayer,formatjs/formatjs,i18next/i18next,amannn/next-intl" />

Die Zahl der Commits misst Aktivität, und die Repositories decken nicht denselben Umfang ab. i18next verteilt seine Framework-Anbindungen und Plugins auf getrennte Repositories. Bei Intlayer liegt alles in einem:

- Integrationen für React, Next.js, Vue, Nuxt, Svelte, Solid, Angular, Preact, Lit, Astro, React Native und Node.js-Backends.
- Ein [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md) und [Bundle-Optimierung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/bundle_optimization.md).
- Eine [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md) mit KI-Übersetzung und [Tests auf fehlende Übersetzungen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/testing.md).
- Ein [visueller Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md) und [Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md), die Content-Plattform.
- Ein [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/lsp.md), eine [VS-Code-Erweiterung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md) und ein [MCP-Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md).

Ein größerer Umfang bedeutet auch mehr Code, der kaputtgehen kann. Sie installieren nur die Packages, die Sie nutzen, und der Rest hat keinen Einfluss auf Ihre App.

## Was es mit der Zeit stabiler macht

**Nutzerfeedback.** Nutzer betreiben Intlayer in Setups, die keine Testsuite vorsieht: Monorepos, ungewöhnliche Bundler, eigenes Routing. Ihre Meldungen zeigen, wo es bricht, und etwa zwei Drittel aller Issues stammen von ihnen.

**KI.** Coding-Assistenten verkürzen die Arbeit zwischen Meldung und Fix: das Problem reproduzieren, die Ursache finden, den Regressionstest schreiben. Sie machen auch Fehler, deshalb müssen die Testsuite und die Beispiel-Apps vor einem stabilen Release durchlaufen.

## Was Sie vor dem Einsatz bedenken sollten

- **Ein Haupt-Maintainer.** 64 Personen haben beigetragen, die meisten Commits stammen aber vom Autor. Der Code ist Open Source, und die Plattform lässt sich [selbst hosten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md).
- **Eine kleinere Community.** Sie finden weniger Tutorials und Stack-Overflow-Antworten als für i18next.
- **Häufige Releases.** Pinnen Sie Ihre Version, halten Sie alle Intlayer-Packages auf derselben und lesen Sie vor einem Major-Upgrade die Release Notes.

Sie können auch klein anfangen. Mit den Compat-Adaptern behalten Sie Ihre bisherigen i18n-Aufrufe, während Sie Intlayer ausprobieren.

## Wie diese Zahlen gemessen wurden

- **Releases:** Versionen des Packages `intlayer` in der npm-Registry. Versionen mit einem Suffix wie `-canary.0` oder `-beta.1` zählen als Testversionen.
- **Commits:** der Haupt-Branch jedes Repositorys.
- **Tests:** Aufrufe von `it()` und `test()` in den `*.test.*`-Dateien. Ein parametrisierter Test zählt einmal, die Zahl der ausgeführten Tests ist also höher.
- **Issues:** die GitHub-API, ohne Pull Requests. Die Mediane beruhen auf geschlossenen Issues. Der 7-Tage-Anteil bezieht offene mit ein. „Nutzer-Issues“ lassen die von den Haupt-Maintainern jedes Projekts eröffneten aus.
- **Grenzen:** Ein geschlossenes Issue ist nicht immer ein behobenes. Es kann auch eine Frage oder ein Duplikat sein.

<FAQ>

<Question title="Ist Intlayer bereit für die Produktion?">

Ja. Version 9 ist stabil. Das Projekt hat rund 10.300 Testfälle, und 242 seiner 249 GitHub-Issues waren am 29. Dezember 2026 geschlossen.

</Question>
<Question title="Ist Intlayer stabiler als i18next?">

i18next ist älter, mit Releases seit 2012, und schließt Issues schneller. Intlayer deckt einen größeren Umfang ab, mit Compiler, CLI, visuellem Editor und Content-Plattform. Beide haben 2026 zwei Major-Versionen veröffentlicht.

</Question>
<Question title="Wie oft veröffentlicht Intlayer eine Major-Version?">

Zwischen v1 und v9 im Schnitt alle 103 Tage. Der letzte Abstand, von v8 zu v9, betrug 174 Tage.

</Question>
<Question title="Soll ich Intlayer v9 oder v10 verwenden?">

Verwenden Sie v9 in Produktion, solange v10 im Canary-Stadium ist. `npx intlayer upgrade` konvertiert ein v9-Projekt in das v10-Format.

</Question>
<Question title="Warum bezeichnen KI-Assistenten Intlayer als experimentell?">

Ihre Trainingsdaten stammen oft aus der Zeit der ersten Versionen von 2024. Den aktuellen Stand finden Sie auf der Seite zum [Entwicklungsstadium](https://github.com/aymericzip/intlayer/blob/main/docs/frequent_questions/de/development_stage.md).

</Question>

</FAQ>

## Nützliche Links

- [Warum Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/interest_of_intlayer.md)
- [Benchmark der i18n-Bibliotheken](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/index.md)
- [i18next vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/i18next_vs_intlayer.md)
- [next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/next-intl_vs_intlayer.md)
