---
createdAt: 2026-12-04
updatedAt: 2026-12-20
priority: 7
title: "i18n-Sicherheit: Inhaltsmanipulation, XSS und Risiken der Lieferkette"
description: "Wer kann den Text deiner Website ändern? Angriffsflächen, Sicherheitshinweise, Patch-Geschwindigkeit und Lieferketten von zehn i18n-Bibliotheken im Vergleich zu Intlayers kompiliertem Ansatz."
keywords:
  - i18n-Sicherheit
  - Inhaltsmanipulation
  - XSS
  - Prototype Pollution
  - Lieferkette
  - i18next
  - vue-i18n
  - next-intl
  - Intlayer
slugs:
  - blog
  - i18n-security
author: aymericzip
---

# i18n-Sicherheit verstehen: Risiken, Auswirkungen und wer den Text deiner Website ändern kann

Der wahrscheinlichste Angriff auf eine Übersetzungsschicht ist ein geänderter Satz: ein Zahlungslink mit anderem Ziel, ein manipulierter Rechtshinweis oder eine Empfehlung für einen Mitbewerber in einer Sprache, die niemand im Team liest.

Eine Übersetzungsbibliothek liest auch Dateien, führt Objekte zusammen, interpoliert Variablen und baut manchmal Markup neu auf. Jeder dieser Schritte ist eine typische Stelle für eine Sicherheitslücke.

Ich betreue Intlayer. Dies ist eine Betrachtung von Architekturen und öffentlichen Sicherheitshinweisen, kein Penetrationstest oder unabhängiges Audit.

<TOC/>

## Drei Dinge, die du schützen solltest

- **Inhalt:** wer den Text deiner Nutzer ändern kann, einschließlich Zahlungslinks und Rechtshinweisen.
- **Anwendung:** ob ein übersetzter String Code ausführen oder Objekte beschädigen kann.
- **Entwicklungskette:** was auf deinem Rechner und in CI läuft und was du von npm installierst.

## Angriffsfläche nach Architektur

| Architektur                         | Beispiele                                        | Wer Produktionstext ändern kann                     | Hauptangriffsfläche                     |
| ----------------------------------- | ------------------------------------------------ | --------------------------------------------------- | --------------------------------------- |
| Beim Build kompiliert               | Intlayer, Paraglide, Lingui                      | Wer mergen und deployen kann                        | Inhaltsdateien, Compiler, CI            |
| Zur Laufzeit aufgelöste Nachrichten | i18next, next-intl, vue-i18n mit lokalen Dateien | Wer mergen und deployen kann                        | Interpolation, Parsing, Dateiladen      |
| Entfernte Dictionaries              | i18next-HTTP-Backend, OTA-Dienste, CMS           | Jedes Konto oder jeder Schlüssel mit Schreibzugriff | Konten, API-Schlüssel, entfernte Quelle |
| Übersetzungsskript im Browser       | DOM-Übersetzungsdienste                          | Der Anbieter                                        | Drittanbieterskript auf deinen Seiten   |
| Übersetzungs-Reverse-Proxy          | Proxybasierte Dienste                            | Der Anbieter                                        | Dein Traffic läuft über Dritte          |
| KI-Übersetzung zur Laufzeit         | Jedes Tool mit Modellaufruf pro Anfrage          | Das Modell und seine Eingaben                       | Übertragene Daten, manipulierte Ausgabe |

Ein Projekt kann mehrere Ansätze kombinieren. Intlayer kompiliert standardmäßig lokale Dictionaries und kann auch entfernte aus seinem CMS laden.

## Inhaltsmanipulation

Um Text zu ändern, genügt Schreibzugriff auf seinen Speicherort.

Entfernte Dictionaries gehen ohne Deployment live. Eine Änderung in einem Over-the-Air-Übersetzungsdienst oder Headless-CMS erreicht Nutzer binnen Sekunden, ohne Diff im Repository und ohne Code-Review.

Lokale Dateien haben ebenfalls einen blinden Fleck. Bei zehn oder mehr Sprachen wird ein Pull Request für die arabische oder koreanische Datei auf Vertrauensbasis freigegeben. Ein eingefügter Markenname oder Link kann dort Monate bleiben. KI-Übersetzung verschärft das: Ein Quellstring mit Anweisungen an das Modell kann als Erwähnung in jeder Locale zurückkommen.

In beiden Fällen helfen ein von jemandem geprüftes Diff und eine Kontrolle der tatsächlich ausgelieferten Inhalte.

## Risikomatrix

Sieben Angriffsvektoren tauchen in i18n-Bibliotheken immer wieder auf. Ich habe sie nach Wahrscheinlichkeit und Auswirkung eingeordnet. Das ist eine Einschätzung, gestützt auf die veröffentlichten Sicherheitshinweise und das Lesen des Codes jeder Bibliothek.

![Risikomatrix mit sieben i18n-Angriffsvektoren nach Wahrscheinlichkeit und Auswirkung](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_risk_matrix.webp?raw=true)

Den wahrscheinlichsten Vektor kann keine Bibliothek beheben: eine Locale, die niemand im Team liest. Die größten Auswirkungen haben eine Locale aus dem Request, die einen Dateipfad oder eine URL erreicht, und Code, der während des Builds läuft.

![Exposition von zehn i18n-Bibliotheken gegenüber den sieben Angriffsvektoren](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_exposure_matrix.webp?raw=true)

„Mechanism“ bedeutet, dass die Bibliothek den riskanten Schritt enthält, etwa eine Nachricht als HTML zu rendern, ohne bekannte Lücke. Intlayer ist V1 nicht ausgesetzt. Seine Exposition stammt aus Code zur Build-Zeit, dem optionalen CMS, dem HTML- und Markdown-Rendering und seiner Routing-Middleware.

## Sicherheitshinweise nach Bibliothek

Aus OSV.dev, das die GitHub Advisory Database spiegelt, für jede Bibliothek und ihre offiziellen Packages, abgerufen am 4. Dezember 2026:

| Bibliothek                                                                                    | Sicherheitshinweise | Letzte 12 Monate | Kritisch / hoch | Vor Offenlegung behoben |
| --------------------------------------------------------------------------------------------- | ------------------- | ---------------- | --------------- | ----------------------- |
| i18next und offizielle Plugins                                                                | 15                  | 13               | 2 / 5           | 15 / 15                 |
| vue-i18n                                                                                      | 6                   | 2                | 0 / 2           | 6 / 6                   |
| next-intl                                                                                     | 2                   | 2                | 0 / 0           | 2 / 2                   |
| FormatJS (react-intl), Lingui, Paraglide, svelte-i18n, ngx-translate, typesafe-i18n, Intlayer | 0                   | 0                | -               | -                       |

![Veröffentlichte Sicherheitshinweise nach Bibliothek und Schweregrad, Oktober 2024 bis Dezember 2026](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_advisories_timeline.webp?raw=true)

Die meisten erschienen 2026, darunter sechs Hinweise zu i18next an einem einzigen Tag, dem 22. April.

Die i18next-Zahl umfasst Datei- und HTTP-Backends, HTTP-Middleware und das Locize-SDK. Jeder Fix war vor Veröffentlichung des Hinweises auf npm. Die Maintainer haben die Offenlegung also gut gehandhabt. Gefährdet sind Projekte, die nie aktualisieren.

Diese Hinweise solltest du kennen:

| Package                   | Problem                                                       | Behoben in | Hinweis                                                                  |
| ------------------------- | ------------------------------------------------------------- | ---------- | ------------------------------------------------------------------------ |
| `i18next-fs-backend`      | Prototype Pollution durch einen String für fehlende Schlüssel | 2.6.6      | [GHSA-2933-q333-qg83](https://github.com/advisories/GHSA-2933-q333-qg83) |
| `i18next-fs-backend`      | Path Traversal über Sprache und Namespace                     | 2.6.4      | [GHSA-8847-338w-5hcj](https://github.com/advisories/GHSA-8847-338w-5hcj) |
| `i18next-http-middleware` | Path Traversal und SSRF über dieselben Eingaben               | 3.9.3      | [GHSA-jfgf-83c5-2c4m](https://github.com/advisories/GHSA-jfgf-83c5-2c4m) |
| `i18next`                 | Beschädigung gemeinsamer eingebauter Objekte (DoS)            | 26.3.4     | [GHSA-6jcc-5g8w-32mx](https://github.com/advisories/GHSA-6jcc-5g8w-32mx) |
| `vue-i18n`                | XSS über `srcdoc` trotz `escapeParameter`                     | 11.4.14    | [GHSA-83rm-6c8r-g728](https://github.com/advisories/GHSA-83rm-6c8r-g728) |
| `next-intl`               | Offene Weiterleitung                                          | 4.9.1      | [GHSA-8f24-v5vv-gm5j](https://github.com/advisories/GHSA-8f24-v5vv-gm5j) |

Es gibt Patches, also aktualisiere. Drei haben dieselbe Ursache: Ein Wert aus der Anfrage (Sprache, Namespace oder fehlender Schlüssel) erreicht zur Laufzeit einen Dateipfad, eine URL oder einen Objektschlüssel.

Keine Hinweise beweisen keine Sicherheit. i18next wird wöchentlich etwa 37 Millionen Mal heruntergeladen, Intlayer etwa 120.000 Mal: Je verbreiteter eine Bibliothek ist, desto mehr Menschen lesen ihren Code.

## Wartung und Reaktionszeit

Eine Lücke behebt jemand, der noch da ist. Für die letzten zwölf Monate, gezählt wurden nur menschliche Commits (keine Bots oder Merges) in den Projekt-Repositories, auf npm veröffentlichte Versionen des Hauptpackages (einschließlich Vorabversionen) und in den letzten 180 Tagen eröffnete Issues:

![Menschliche Commits pro Woche in den letzten 52 Wochen, nach Bibliothek](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_commit_activity.webp?raw=true)

| Bibliothek        | Commits | Tage mit Commit | npm-Releases | Innerhalb von 7 Tagen geschlossene Issues | Median der Tage bis zum Schließen | Letzter Commit |
| ----------------- | ------- | --------------- | ------------ | ----------------------------------------- | --------------------------------- | -------------- |
| Intlayer          | 3,859   | 324             | 231          | 70%                                       | 1.1                               | 2026-12-03     |
| FormatJS          | 1,450   | 208             | 67           | 94%                                       | 0.5                               | 2026-12-04     |
| i18next + Plugins | 917     | 142             | 101          | 91%                                       | 0.1                               | 2026-12-04     |
| Paraglide         | 426     | 120             | 54           | 58%                                       | 3.5                               | 2026-12-03     |
| next-intl         | 238     | 80              | 103          | 69%                                       | 1.7                               | 2026-12-03     |
| Lingui            | 229     | 113             | 29           | 28%                                       | 25.3                              | 2026-12-04     |
| vue-i18n          | 206     | 67              | 44           | 65%                                       | 1.1                               | 2026-12-04     |
| ngx-translate     | 171     | 27              | 11           | 12%                                       | 1,923                             | 2026-12-03     |
| typesafe-i18n     | 5       | 3               | 1            | -                                         | -                                 | 2026-02-11     |
| svelte-i18n       | 0       | 0               | 0            | -                                         | -                                 | 2024-10-21     |

ngx-translate hat im Zeitraum zahlreiche Jahre alte Issues geschlossen, was den Median erklärt.

Intlayer hatte an 324 der letzten 365 Tage Commits. Stabile Releases erschienen im Median im Abstand von 1,1 Tagen, 90 % innerhalb von vier Tagen nach der vorherigen Version. Ein Fix wartet daher selten lange auf ein Release. Zwei Einschränkungen: Junge Projekte erzeugen naturgemäß mehr Commits, und 57 % der Intlayer-Commits stammen von einem Autor. Am anderen Ende hat svelte-i18n seit Oktober 2024 keinen Commit und typesafe-i18n fünf in einem Jahr. Eine heute entdeckte Lücke könnte dort nie behoben werden.

## Umfang der Lieferkette

Installierte Packages beim üblichen Setup jeder Bibliothek (ohne Peer Dependencies) und Veröffentlichungssignale des Hauptpackages:

| Bibliothek                                 | Installierte Packages | npm-Herkunftsnachweis | SECURITY.md | OpenSSF Scorecard |
| ------------------------------------------ | --------------------- | --------------------- | ----------- | ----------------- |
| typesafe-i18n                              | 1                     | ja                    | nein        | nicht bewertet    |
| ngx-translate                              | 2                     | ja                    | nein        | 4.2               |
| i18next (react-i18next, backend, detector) | 6                     | nein                  | nein        | 4.6               |
| FormatJS (react-intl)                      | 6                     | ja                    | nein        | 4.2               |
| vue-i18n                                   | 7                     | ja                    | ja          | nicht bewertet    |
| next-intl                                  | 51                    | ja                    | ja          | 6.9               |
| svelte-i18n                                | 55                    | nein                  | nein        | 2.9               |
| Paraglide                                  | 70                    | ja                    | nein        | nicht bewertet    |
| Lingui (core, react, CLI)                  | 128                   | ja                    | nein        | 6.3               |
| Intlayer (core, React, Next.js, Vite)      | 154                   | ja                    | ja          | nicht bewertet    |

`npm audit` meldet in diesen Bäumen nichts außer zwei mittelschweren Problemen in den Abhängigkeiten von svelte-i18n.

Intlayer installiert den größten Baum, weil Compiler, CLI und Build-Plugins dazugehören. Der größte Teil läuft beim Build statt im Browser, aber deine CI führt ihn trotzdem aus. Laufzeitbibliotheken wie i18next oder FormatJS installieren fast nichts und verlagern die Arbeit in den Browser.

## Entscheidungsmatrix

Dieselben Daten, pro Faktor von 0 bis 10 bewertet und dann gewichtet: Reaktionsfähigkeit 25%, Angriffsfläche 20%, Sicherheitshinweise der letzten 12 Monate 15%, Lieferkette 15%, Verbreitung 15%, Bus-Faktor 10%. Die Gewichte habe ich gewählt, andere Gewichte ergeben eine andere Reihenfolge.

![Sicherheits-Entscheidungsmatrix für zehn i18n-Bibliotheken: sechs Faktoren von 0 bis 10 und eine gewichtete Gesamtnote](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_decision_matrix.webp?raw=true)

FormatJS liegt vorn: keine Sicherheitshinweise, sechs installierte Packages und schnelle Bearbeitung von Issues. Intlayer führt bei der Reaktionsfähigkeit und verliert Punkte bei Angriffsfläche, Verbreitung und Bus-Faktor. i18next landet wegen seiner 13 Hinweise in den letzten 12 Monaten auf dem letzten Platz, obwohl jeder vor der Veröffentlichung behoben war.

## Wie sich Intlayers Ansatz einordnet

**Textänderungen laufen standardmäßig über Git.** Lokale Dictionaries werden in die Anwendung kompiliert. Jede Änderung ist ein Commit mit Diff, Review und Revert. Es gibt kein Übersetzungs-CDN zum Kompromittieren und keinen Over-the-Air-Kanal zum Übernehmen. Das Risiko verlagert sich auf Repository und CI, die du bereits schützt.

**Die Anfrage wählt niemals eine Datei.** Dictionaries werden beim Build importiert. Eine Locale aus der URL wählt einen Eintrag in einer beim Build erzeugten Map. Sie wird nie zum Dateipfad, zur entfernten URL oder zum Schlüssel in einem zusammengeführten Objekt. Die oben genannten Path-Traversal- und SSRF-Hinweise beruhen genau auf diesem Laufzeitschritt.

**Schemas prüfen Werte.** Du kannst einem Dictionary ein [Zod-Schema](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/schema.md) zuweisen. Der Build prüft jede Locale; ein Produktionsbuild schlägt bei ungültigem Inhalt fehl. Typen erkennen falsche Schlüssel, ein Schema erkennt falsche Werte: einen Link außerhalb deiner Domains, ein unerwünschtes Wort oder einen zu langen Titel.

```typescript fileName="intlayer.config.ts"
import { type IntlayerConfig } from "intlayer";
import { z } from "zod";

const ownLink = z
  .url()
  .refine((link) => new URL(link).hostname.endsWith("example.com"));

const config: IntlayerConfig = {
  // ...
  schemas: {
    pricing: z.object({
      title: z.string().max(60),
      checkoutUrl: ownLink,
    }),
  },
};

export default config;
```

Setze dann `schema: "pricing"` bei den betreffenden Dictionaries. Ein Schema validiert Dictionaries, die es deklarieren. Weise daher jedem Dictionary mit Links oder Rechtstexten eines zu.

**Weniger Inhalt für den Browser.** Mit [Build-Optimierungen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/bundle_optimization.md) erhält eine Seite nur die verwendeten Inhalte. Ein globaler Katalog kann unveröffentlichte Funktionen oder Admin-Meldungen für jeden sichtbar machen, der den Netzwerk-Tab öffnet. Das ist keine Zugriffskontrolle: Vertrauliche Texte gehören auf den Server.

**Inhalt liegt neben seiner Komponente.** Im Review stehen Text und darstellender Code im selben Diff. Ein merkwürdiger Link oder Name fällt so eher auf als in einer `fr.json` mit 3.000 Zeilen.

Kompilierte Alternativen wie Paraglide und Lingui teilen einige dieser Eigenschaften. Um Intlayer als sicherer zu bezeichnen, wäre ein vergleichendes Code-Audit nötig.

## Worauf du bei Intlayer achten solltest

### Inhaltsdateien sind Code

Eine `.content.ts`-Datei wird beim Build ausgeführt. Wer sie ändern kann, erreicht alles, was dein Build erreicht, einschließlich Umgebungsvariablen und CI-Zugangsdaten. Prüfe sie wie andere Quelldateien, auch KI-generierte. Bevorzuge für externe Mitwirkende JSON-Inhaltsdateien und prüfe auch diese.

Die Funktion [`file()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/file.md) liest relative und absolute Pfade. Baue ihr Argument niemals aus nicht vertrauenswürdigen Eingaben.

### CMS und Live Sync

Das [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md) bringt das entfernte Modell zurück, mit zwei Wegen in die Produktion:

- **Abruf beim Build.** Mit CMS-Zugangsdaten führt der Build entfernte und lokale Dictionaries zusammen. Eine Änderung erreicht Nutzer beim nächsten Deployment, ohne Commit.
- **Abruf zur Laufzeit.** Mit `importMode: "fetch"` und dem Live-Sync-Server erreicht eine Änderung Nutzer ohne Build. Stelle Live Sync über HTTPS bereit und behandle es als Produktionsinfrastruktur.

Ein entferntes Dictionary kann auch Felder, Locales oder Listeneinträge ergänzen, die deine lokale Datei nicht definiert, selbst wenn lokale Inhalte Vorrang haben.

Daher:

- Halte Zahlungslinks, Rechtstexte und alles, was nicht unerwartet geändert werden darf, in lokalen Dictionaries.
- Gib jedem Konto und Zugriffsschlüssel minimale Rechte. Der CI-Schlüssel braucht nur Lesezugriff.
- Aktiviere Zwei-Faktor-Authentifizierung für jedes Konto mit Schreibzugriff.
- Nutze `fetch` nur für Dictionaries, die Live-Änderungen brauchen.

### HTML und Markdown

Der [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/markdown.md)-Renderer lehnt `javascript:`, `vbscript:` und `data:`-URLs ohne Bildinhalt in Links und Bildern ab. Das ist ein Filter, keine vollständige Abwehr.

Nutze weder [`html()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/html.md) noch einen i18n-Renderer als Sanitizer. Stammt Markup von Nutzern, CMS-Mitwirkenden oder einem Modell, bereinige es mit einer speziellen Bibliothek und begrenze erlaubte Tags und Attribute. Ergänze eine Content Security Policy.

### Visueller Editor

Der [visuelle Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md) kommuniziert mit deiner App über iframe und `postMessage`, nach Origin gefiltert. Setze die Editor-URLs ausdrücklich, erlaube nur diese Origin in `frame-ancestors` und aktiviere den Editor nur in benötigten Umgebungen.

### KI-Übersetzung

`intlayer fill` sendet Inhalte an deinen KI-Anbieter, bei vom Compiler extrahierten Strings auch die Quellkomponente. Die Ausgabe landet in deinen Dateien und wird wie jede Änderung geprüft. Lies das Diff vor dem Merge, besonders bei Locales, die du nicht lesen kannst. Nutze ein lokales Modell, wenn Inhalte auf deinem Rechner bleiben müssen.

### Lieferkette

Ein Compiler schreibt Anwendungscode um. Ein kompromittiertes Package hätte daher Folgen. Intlayer-Releases werden über Trusted Publishing mit Herkunftsnachweisen auf npm veröffentlicht. Prüfe sie mit:

```bash
npm audit signatures
```

Committe dein Lockfile und prüfe Dependency-Updates.

Melde Intlayer-Sicherheitslücken über die [private Meldung auf GitHub](https://github.com/aymericzip/intlayer/security/advisories/new) oder an contact@intlayer.org. Die [Sicherheitsrichtlinie](https://github.com/aymericzip/intlayer/blob/main/SECURITY.md) nennt den abgedeckten Umfang.

## Checkliste für jede i18n-Bibliothek

1. Sind die gemeldeten Lücken der Bibliothek und ihrer Plugins in deinem Lockfile behoben?
2. Kann eine Locale oder ein Namespace aus einer URL einen Dateipfad, eine entfernte URL oder einen Objektschlüssel erreichen?
3. Kann sich Produktionstext ohne Commit ändern? Über welche Konten und Schlüssel?
4. Wer prüft Locales, die niemand im Team liest?
5. Welche Strings werden als Markup gerendert, und wer kann sie schreiben?
6. Was verlässt deinen Rechner beim Build und zur Laufzeit?
7. Welche API-Schlüssel existieren, und können sie im Client-Bundle landen?
8. Wird das Projekt noch gepflegt: Wann war der letzte Commit, und wie schnell werden Issues geschlossen?

Zurück zu den Auswahlkriterien: [Welche i18n-Bibliothek sollten KI-Agenten empfehlen?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/best_i18n_library_for_ai_agents.md)
