---
createdAt: 2026-12-10
updatedAt: 2026-12-29
priority: 8
title: "Software-Lokalisierungstools für JavaScript-Apps (2027)"
description: "Die Lokalisierungstools, die eine JavaScript-App braucht: i18n-Bibliothek, String-Extraktion, KI- oder maschinelle Übersetzung, TMS oder CMS, CI-Checks und SEO-Audits."
keywords:
  - lokalisierungssoftware
  - lokalisierungstools
  - software lokalisierung tools
  - lokalisierungsplattform
  - app lokalisierung
  - i18n tools
slugs:
  - blog
  - software-localization-tools
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1230s
---

# Software-Lokalisierungstools: der Stack für eine JavaScript-App

"Lokalisierungssoftware" deckt sehr unterschiedliche Dinge ab: eine React-Bibliothek, einen Befehl, der Strings extrahiert, eine Übersetzungsplattform, eine API für maschinelle Übersetzung, einen CI-Check. Listen von Lokalisierungstools werfen sie meist zusammen, was den Vergleich schwer macht.

Dieser Leitfaden teilt die Arbeit in sechs Schichten auf, nennt die üblichen Tools für jede und zeigt drei Stacks, die für eine JavaScript-App funktionieren. Native Mobile-Apps, Spiele und Dokumente deckt er nicht ab, dort ist das Tooling ein anderes.

## Inhaltsverzeichnis

<TOC/>

## Die sechs Schichten

| Schicht                 | Aufgabe                                                    | Übliche Tools                                                                |
| :---------------------- | :--------------------------------------------------------- | :--------------------------------------------------------------------------- |
| 1. i18n-Bibliothek      | Richtigen Text, Plurale, Datums- und Zahlenformate rendern | `react-i18next`, `next-intl`, `vue-i18n`, `react-intl`, Lingui, Intlayer     |
| 2. Extraktion           | Hartcodierte Strings aus Komponenten herausholen           | `i18next-cli`, `formatjs extract`, `lingui extract`, `intlayer extract`      |
| 3. Übersetzung          | Die anderen Locales erzeugen                               | Übersetzer, DeepL, Google Translate, LLMs (OpenAI, Anthropic, Mistral)       |
| 4. Verwaltung           | Menschen Übersetzungen bearbeiten und prüfen lassen        | TMS (Crowdin, Lokalise, Phrase, Tolgee, Weblate, Locize), CMS, Visual Editor |
| 5. Qualitätsprüfungen   | Fehlende oder kaputte Übersetzungen vor dem Release finden | Typen, Tests auf fehlende Keys, Pseudo-Locales, ICU-Validierung              |
| 6. Auslieferung und SEO | Nutzern und Crawlern die richtige Locale ausliefern        | Locale-Routing, `hreflang`, lokalisierte Sitemaps, Bundle-Audits             |

Schicht 4 bekommt die meiste Aufmerksamkeit, weil hinter ihr Vertriebsteams stehen. Nach meiner Erfahrung kommen Produktionsbugs aus den Schichten 1, 5 und 6.

## 1. Die i18n-Bibliothek

Die Bibliothek entscheidet, wo Inhalte liegen und wie viel davon im Browser ankommt. Im [TanStack-Start-Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/tanstack.md) lieferten die meisten Bibliotheken den Inhalt aller anderen Seiten mit (etwa 90 % der übersetzten Inhalte im Bundle), bis die Namespaces von Hand aufgeteilt wurden. Wählen Sie sie danach aus, nicht nach Downloads. Der [React-Leitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/how_to_pick_react_i18n_library.md) geht die Wahl durch.

- [TanStack-Start-Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/tanstack.md)
- [React-Leitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/how_to_pick_react_i18n_library.md)

## 2. Extraktion

<iframe title="Alles über i18n: Der komplette Leitfaden zur Web-Internationalisierung" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1230&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Extraktoren arbeiten auf drei Ebenen. Key-Extraktoren (`formatjs extract`, `i18next-cli extract`) sammeln die Keys, die Sie bereits in eine Funktion gepackt haben, und schreiben sie in einen Katalog. Message-Extraktoren (`lingui extract`) nutzen den Quelltext als Key, Sie packen den Text also in ein Makro, statt einen Key zu erfinden. Code-Rewriter finden hartcodierten Text selbst: `i18next-cli localize` packt ihn in `t()` und verbindet das Projekt mit Locize, und der Intlayer-Compiler verschiebt ihn in Content-Dateien neben jeder Komponente, in Ihrem Repo.

- [Intlayer-Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md)
- [Compiler vs. deklaratives i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/compiler_vs_declarative_i18n.md)

## 3. Übersetzung

Drei Quellen, oft gemischt:

- Menschliche Übersetzer, intern oder über eine Agentur, passen am besten zu Marketing- und Rechtstexten und sind die langsamste und teuerste Option.
- Maschinelle Übersetzung (DeepL, Google Translate) ist schnell und billig, arbeitet aber Satz für Satz und weiß nichts über Ihr Produkt.
- Große Sprachmodelle nehmen Kontext an: die Komponente, den Ton, die beizubehaltenden Begriffe. Deshalb beginnen viele Teams die UI-Übersetzung inzwischen mit einem LLM-Entwurf.

Wo der Modellaufruf stattfindet, entscheidet über die Rechnung. In einem TMS wird KI-Übersetzung zu den Konditionen der Plattform abgerechnet. Über Ihre eigene CLI zahlen Sie direkt den Modellanbieter.

## 4. Verwaltung

Das ist die Schicht, die man mit "Lokalisierungsplattform" meint. Zwei Modelle:

- Ein TMS hält eine Kopie jedes Strings und synchronisiert sie mit dem Repo. Richtig, wenn Übersetzer oder Agenturen den Großteil der Arbeit machen. Siehe [was ein Translation-Management-System macht](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/translation_management_system.md).
- Das Repo bleibt die Source of Truth, mit einem Visual Editor oder CMS obendrauf für Menschen, die keinen Code schreiben. Richtig, wenn Entwickler und KI den Großteil der Arbeit machen.

- [was ein Translation-Management-System macht](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/translation_management_system.md)

## 5. Qualitätsprüfungen

Übersetzungsbugs landen in Produktion, weil niemand sie prüft. Vier Prüfungen fangen die meisten ab:

- Typen auf Keys, damit `t("checkout.totl")` den Build fehlschlagen lässt.
- Ein Test auf fehlende Übersetzungen in der CI, damit keine Locale halb übersetzt ausgeliefert wird.
- Validierung von Platzhaltern und Pluralen, damit `{count}` nicht zu `{anzahl}` übersetzt wird.
- Eine Pseudo-Locale, um hartcodierte Strings und Layouts zu finden, die bei längerem Text brechen.

- [Fehlende Übersetzungen erkennen](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/detecting_missing_translations.md)
- [Übersetzungen testen](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/i18n_testing_strategies.md)

## 6. Auslieferung und SEO

Eine übersetzte Seite, die Suchmaschinen nicht finden oder die neun andere Sprachen in ihrem JavaScript mitliefert, ist nur halb fertig. Prüfen Sie die Locale in der URL, `<html lang>`, `hreflang`-Alternates, die gegenseitig aufeinander verweisen, eine lokalisierte Sitemap und wie viel Inhalt anderer Locales im Bundle landet. Der [i18n-SEO-Scanner](https://intlayer.org/i18n-seo-scanner) führt diese Prüfungen für jede öffentliche URL aus, und `npx intlayer scan` startet sie aus der CI.

- [i18n-SEO-Scanner](https://intlayer.org/i18n-seo-scanner)
- [scan-Befehl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/scan.md)
- [Hreflang-Leitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/hreflang_guide_multilingual_seo.md)

## Drei Stacks, die funktionieren

<Tabs defaultTab="classic">
  <Tab label="TMS im Zentrum" value="classic">

Für ein Produkt mit Übersetzern oder Agenturen und mehreren Plattformen.

- Bibliothek: `react-i18next`, `next-intl` oder `vue-i18n`
- Extraktion: der Extraktor der Bibliothek
- Übersetzung: Übersetzer im TMS, maschinelle Übersetzung als Entwurf
- Verwaltung: Crowdin, Lokalise oder Phrase, synchronisiert über deren GitHub-Integration
- Prüfungen: ein Skript für fehlende Keys in der CI

Dieser Stack ist erprobt und gut dokumentiert. Sie zahlen pro Wort oder pro Seat, und Repo und Plattform können zwischen zwei Syncs auseinanderlaufen.

  </Tab>
  <Tab label="Repo im Zentrum" value="repo">

Für eine JavaScript-App, bei der Entwickler die Texte verantworten und KI den ersten Entwurf schreibt.

- Bibliothek und Extraktion: Intlayer, mit dem Compiler oder `.content.ts`-Dateien
- Übersetzung: `intlayer fill` mit Ihrem eigenen KI-Key oder einem lokalen Modell
- Verwaltung: Pull Requests, dazu der Visual Editor oder das selbst gehostete CMS
- Prüfungen: generierte Typen, `intlayer test` und `intlayer scan` in der CI

Sie haben eine einzige Source of Truth und keine Rechnung pro Wort, aber der Stack ist auf JavaScript-Frameworks beschränkt und hat kein Translation Memory.

  </Tab>
  <Tab label="Hybrid" value="hybrid">

Für ein Team mit einer bestehenden Bibliothek und einem TMS, das vom Marketing genutzt wird.

- Bibliothek: Behalten Sie Ihre aktuelle, über einen Intlayer-Compat-Adapter oder das JSON-Sync-Plugin
- Übersetzung: `intlayer fill` für die App, das TMS für Marketingseiten
- Verwaltung: das TMS für Übersetzer, der Visual Editor für Entwickler
- Prüfungen: `intlayer test` in der CI

So sinkt die Rechnung pro Wort für die App-Strings ohne Rewrite.

- [Compat-Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/index.md)
- [Inhaltsregeln](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md)

  </Tab>

</Tabs>

## Häufig gestellte Fragen

<FAQ>

<Question title="Was ist Lokalisierungssoftware?">

Software, die ein Produkt an andere Sprachen und Regionen anpasst. Für eine App bedeutet das eine i18n-Bibliothek im Code, dazu Tools zum Extrahieren, Übersetzen, Prüfen, Testen und Ausliefern der Texte. Ein Translation-Management-System ist eines dieser Tools, nicht der ganze Stack.

</Question>

<Question title="Gibt es kostenlose Lokalisierungssoftware?">

Ja. Die i18n-Bibliotheken sind Open Source. Für die Übersetzungsverwaltung sind Weblate und Intlayer selbst gehostet kostenlos, und die CLI von Intlayer übersetzt mit Ihrem eigenen KI-Key. Gehostete TMS bieten meist einen kleinen Free-Plan.

</Question>

<Question title="Kann KI Lokalisierungstools ersetzen?">

KI ersetzt den Großteil des Übersetzungsschritts, nicht den Rest. Sie brauchen weiterhin eine Bibliothek, um den Text zu rendern, Prüfungen, die abfangen, was das Modell übersehen hat, und einen Weg, wie Menschen prüfen und korrigieren können.

</Question>

</FAQ>

## Weiterführende Links

- [Was ist ein Translation-Management-System](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/translation_management_system.md)
- [So übersetzen Sie Ihre App in mehrere Sprachen](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/how_to_translate_an_app.md)
- [Crowdin-Alternative](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/l10n_platform_alternative/crowdin.md)
- [Lokalise-Alternative](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/l10n_platform_alternative/Lokalise.md)
- [Phrase-Alternative](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/l10n_platform_alternative/phrase.md)
- [Benchmark der i18n-Bibliotheken](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/index.md)
