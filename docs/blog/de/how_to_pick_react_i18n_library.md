---
createdAt: 2026-09-16
updatedAt: 2026-12-20
priority: 8
title: "Beste i18n-Bibliothek für React 2027: So treffen Sie die Wahl"
description: "react-i18next, react-intl, use-intl, Lingui, Paraglide, Tolgee und Intlayer im Vergleich: Bundle-Größe, Content-Leakage, Typsicherheit und RSC, mit Benchmark-Daten."
keywords:
  - beste i18n bibliothek für react
  - react i18n
  - react internationalisierung
  - react-i18next
  - react-intl
  - Lingui
  - use-intl
  - Paraglide
  - Intlayer
  - react i18n bibliotheken vergleich
slugs:
  - blog
  - how-to-pick-react-i18n-library
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=2081s
---

# Beste i18n-Bibliothek für React: So wählen Sie 2027

React liefert keine native i18n-Primitive mit. Die Bibliothek, für die Sie sich an Tag eins entscheiden, bestimmt, wie Übersetzungen gespeichert werden, wie sie in das Bundle gelangen und wie viel Arbeit in den nächsten Jahren bei Ihnen verbleibt. Die meisten Teams wählen nach Popularität und entdecken die Kompromisse erst bei 2.000 Schlüsseln.

Dieser Leitfaden konzentriert sich auf reines React (Vite, React Router, TanStack Start). Next.js hat eigene Einschränkungen, die im [Next.js-Vergleich](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/next-i18next_vs_next-intl_vs_intlayer.md) behandelt werden. Die Zahlen stammen aus dem [TanStack-Start-Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/tanstack.md) vom 5. Dezember 2026: dieselbe App mit 10 Seiten und 10 Locales, gebaut mit jeder Bibliothek.

- [Next.js-Vergleich](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/next-i18next_vs_next-intl_vs_intlayer.md)
- [TanStack-Start-Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/tanstack.md)

## Kurze Antwort

Die richtige Bibliothek hängt von Ihrem Projekt ab. Diese Standardwahl deckt die meisten Fälle ab.

- **Sie nutzen bereits `react-i18next` und es funktioniert**: Bleiben Sie dabei. Es hat das größte Ökosystem und die meisten Antworten im Netz. Planen Sie Namespaces, Lazy Loading und Key-Typen selbst ein, denn nichts davon ist standardmäßig aktiv.
- **Ihre Übersetzungen kommen als ICU aus einem TMS oder von einer Agentur**: `react-intl` oder `use-intl`. Beide lesen ICU nativ.
- **Sie wollen möglichst wenig JavaScript pro Seite und akzeptieren einen `extract`- / `compile`-Schritt**: Lingui. Es fügte gegenüber der App ohne i18n 4,5 KB pro Seite hinzu, der niedrigste Wert im Feld.
- **Sie wollen typisierte Keys und keine überflüssigen Inhalte, ohne Namespaces von Hand aufzuteilen**: Intlayer. Mit `importMode: "dynamic"` war es die einzige Bibliothek mit 0 % Inhalt anderer Seiten und 0 % anderer Locales, ganz ohne Arbeit an Namespaces.

## Inhaltsverzeichnis

<TOC/>

## Sechs Fragen vor dem Vergleich von Bibliotheken

Eine Feature-Tabelle ist nutzlos, wenn man nicht weiß, welche Zeilen für einen relevant sind. Gehen Sie diese Punkte zuerst durch.

1. **Wie wird die App gerendert?** Reine SPA, SSR mit Hydration oder React Server Components. Kontextbasierte Hooks funktionieren überall in einer SPA. Bei RSC erzwingt ein Hook `"use client"` für jede Komponente, die Text rendert, sodass Sie auch eine serverseitige API benötigen.
2. **Wer schreibt die Übersetzungen?** Entwickler, ein internes Team mit einem TMS, eine Agentur, die ICU-Dateien liefert, oder eine KI-Pipeline. Dies bestimmt das Katalogformat weit mehr als jedes API-Detail.
3. **Wie viele Sprachen und Seiten?** Zwei Sprachen und fünf Seiten können es sich leisten, alles auf einmal auszuliefern. Zehn Sprachen und fünfzig Routen können das nicht, und die Ladestrategie wird zum Hauptkostenfaktor.
4. **Benötigen Sie Typisierung für Schlüssel?** Ein Tippfehler in `t("checkout.totl")` kompiliert in jeder schlüsselbasierten Bibliothek, es sei denn, Sie richten die Typen selbst ein. Entscheiden Sie, ob das akzeptabel ist.
5. **Was enthält der String?** Reinen Text, Pluralformen oder Sätze mit einem `<Link>` in der Mitte. Bei Rich Content werden die meisten APIs unhandlich.
6. **Wie lange wird das Projekt leben?** Ein Drei-Monats-Prototyp und ein Fünf-Jahres-Produkt benötigen nicht denselben Umfang an Build-Tooling.

Schreiben Sie die Antworten auf. Alles Folgende bezieht sich darauf.

## Die Landschaft auf einen Blick

Fünfzehn Jahre JavaScript-i18n lassen sich in vier architektonische Wellen unterteilen, und die React-Bibliotheken, die Sie vergleichen werden, stammen aus unterschiedlichen Epochen.

![Geschichte der JavaScript i18n-Bibliotheken](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="Laufzeit-Wörterbücher (2011 bis 2017): i18next, react-intl">

JSON-Kataloge werden in den Speicher geladen, `t("a.b")` wird zur Laufzeit nachgeschlagen, ICU oder eine eigene Syntax wird im Browser geparst. Größte Ökosysteme, schwerste Laufzeiten, Typen sind rein optional.

</Accordion>
<Accordion header="Compile-Time-Makros (2018 bis 2021): Lingui, typesafe-i18n">

Nachrichten werden beim Build extrahiert, zu kompakten Katalogen kompiliert, mit typisierten Argumenten. Ein zusätzlicher Build-Schritt (`extract`, `compile`) im Tausch gegen kleinere Bundles.

</Accordion>
<Accordion header="Server-first (2022 bis 2024): use-intl / next-intl">

Entwickelt rund um SSR und Server Components. Rendern auf dem Server, Hydration nur für das, was der Client benötigt. Weiterhin schlüsselbasiert und zentralisiert.

</Accordion>
<Accordion header="Compiler und kolokalisierter Inhalt (2024 bis 2026): Paraglide, Intlayer, wuchale">

Inhalte werden in Tree-shakable-Funktionen oder Pro-Komponenten-Wörterbücher kompiliert. Typen werden automatisch generiert, fehlende Übersetzungen führen zu Build-Fehlern, und KI-Übersetzungen laufen direkt über die CLI.

</Accordion>
</AccordionGroup>

Die [Geschichte von JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/history_of_i18n.md) beschreibt detailliert, wie jede Welle auf die Probleme der vorherigen reagierte.

- [Geschichte von JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/history_of_i18n.md)

## Die wichtigste Entscheidung: Wo Inhalte liegen und wann sie laden

Jede React i18n-Bibliothek besitzt die gleiche Grundstruktur: ein Store, ein Provider, ein Hook. Was immer der Provider empfängt, landet im Client-Bundle oder im Hydration-Payload. Die beiden strukturellen Entscheidungen lauten daher:

- **Zentralisierter oder abgegrenzter (scoped) Inhalt.** Eine `en.json` für die gesamte App oder eine Deklaration pro Komponente (bzw. pro Namespace).
- **Statischer oder dynamischer Import.** Alles beim Start gebündelt oder die aktive Sprache und Route bei Bedarf nachgeladen.

Die folgende Grafik schätzt den Payload für eine theoretische App mit 1 bis 10 Seiten, übersetzt in 1 bis 10 Sprachen, mit etwa 30 KB Text pro Seite.

![Theoretischer Content-Leakage nach Architektur](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.webp?raw=true)

Zentralisierter Inhalt mit statischen Importen wächst entlang beider Achsen: 10 Seiten mal 10 Sprachen ergeben 300 KB Text auf jeder einzelnen Seite. Dynamische Importe eliminieren die Sprachachse. Scoping eliminiert die Seitenachse. Nur die Kombination aus beidem bleibt konstant flach.

Dies ist keine reine Eigenschaft der Bibliothek, sondern eine Frage der Disziplin. `react-i18next` kann mit Namespaces und Lazy-Backends aufgeteilt werden. `use-intl` lässt sich pro Route splitten. Aber nichts erzwingt es, und ein geteilter `<Button>`, der auf `t("common:cta")` zugreift, macht `common` unbemerkt zu einer Abhängigkeit jeder Route. Der [Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/index.md) misst dies als "Leakage von anderen Routen" und "Leakage von anderen Sprachen", und genau hier entsteht der größte Unterschied zwischen den Bibliotheken.

- [Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/index.md)

Wenn Ihre Antwort auf Frage 3 "viele Sprachen, viele Seiten" war, gewichten Sie diesen Abschnitt höher als jede API-Präferenz. Der Beitrag [Per-Komponente vs. Zentralisiertes i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/per-component_vs_centralized_i18n.md) geht tiefer auf die Wartungsseite derselben Entscheidung ein.

- [Per-Komponente vs. Zentralisiertes i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/per-component_vs_centralized_i18n.md)

## Die Kandidaten

<iframe title="Alles über i18n: Der komplette Leitfaden zur Web-Internationalisierung" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=2081&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

![React i18n-Bibliotheken-Ökosystem](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| Bibliothek              | Content-Modell                          | Key-Typen                      | Nachrichtenformat             | Bibliotheksgröße (gzip) |
| :---------------------- | :-------------------------------------- | :----------------------------- | :---------------------------- | :---------------------- |
| `react-i18next`         | Zentrales JSON, Namespaces              | Opt-in (`CustomTypeOptions`)   | i18next (Suffix-Plurale)      | 20,0 KB                 |
| `react-intl` (FormatJS) | Zentrales JSON, ICU                     | Opt-in (Extraktion + Union)    | ICU                           | 15,8 KB                 |
| `@tolgee/react`         | Zentral, In-Context-Editing             | Nein                           | ICU                           | 13,8 KB                 |
| `use-intl`              | Zentrales JSON, ICU                     | Opt-in (Declaration Merging)   | ICU                           | 13,0 KB                 |
| `react-intlayer`        | `.content.ts` pro Komponente            | Generiert, standardmäßig aktiv | Intlayer (+ ICU über Adapter) | 4,8 KB                  |
| Lingui                  | Quelltext im Code, kompilierte Kataloge | Über den Compiler              | ICU über Makros               | 3,7 KB                  |
| Paraglide               | Generierte Message-Funktionen           | Generiert                      | Eigenes                       | 1,7 KB                  |

Die Bibliotheksgröße umfasst Provider und Hook in einer leeren Komponente, nach Bundling und Minifizierung. Für sich genommen sagt sie wenig: Die Runtime von Paraglide ist klein, weil der Code in Ihr Repo generiert wird. Was Nutzer herunterladen, ist die Bibliothek plus der Inhalt der Seite, und genau das misst die nächste Tabelle.

### Was eine Seite tatsächlich ausliefert

Dieselbe App, pro Seite gemessen. Die App ohne i18n wiegt 117,3 KB JavaScript (gzip). "Zusätzliches JS" ist das beste Ergebnis, das jede Bibliothek über vier Ladestrategien erreicht hat. Die beiden Leakage-Spalten nutzen dynamisches Laden ohne Namespaces, so wie die meisten Apps starten.

| Bibliothek      | Zusätzliches JS pro Seite (beste Strategie) | Inhalt anderer Seiten (ohne Namespaces) | Inhalt anderer Locales (ohne Namespaces) |
| :-------------- | :------------------------------------------ | :-------------------------------------- | :--------------------------------------- |
| Lingui          | +4,5 KB                                     | 0 %                                     | 9,3 %                                    |
| Intlayer        | +10,5 KB                                    | 0 %                                     | 0 %                                      |
| `use-intl`      | +13,2 KB                                    | 89,8 %                                  | 0 %                                      |
| Paraglide       | +13,6 KB                                    | 0 %                                     | 49,7 % (kein dynamischer Modus)          |
| `react-intl`    | +15,6 KB                                    | 89,7 %                                  | 0 %                                      |
| `@tolgee/react` | +17,8 KB                                    | 90,0 %                                  | 0 %                                      |
| `react-i18next` | +19,7 KB                                    | 89,7 %                                  | 23,0 %                                   |

Versionen: `react-i18next` 18.0.3, `react-intl` 12.2.3, `use-intl` 4.15.1, `@tolgee/react` 7.4.0, Lingui 6.12.0, Paraglide 3.5.0, `react-intlayer` 9.10.0. Die [Rohdaten](https://github.com/intlayer-org/benchmark-i18n/tree/main) enthalten jede Seite und jede Locale.

- [Rohdaten](https://github.com/intlayer-org/benchmark-i18n/tree/main)

`react-i18next`, `react-intl`, `use-intl` und Tolgee erreichen alle 0 % Leakage, aber erst, nachdem Sie die Nachrichten pro Route in Namespaces aufgeteilt und per Lazy Loading geladen haben. Lingui liefert am wenigsten Code aus. Intlayer erreicht auf beiden Achsen 0 %, weil die Inhalte bereits pro Komponente deklariert sind. Paraglide lädt nicht pro Locale, daher wird bei 2 Locales die Hälfte des übersetzten Texts einer Seite nie angezeigt.

Zwei Dinge, die die Tabellen nicht zeigen. Paraglide generiert Code in Ihr Repo, was einen Regenerierungsschritt vor jedem Commit und Merge-Konflikte in generierten Dateien bedeutet. Und Intlayer benötigt ein Bundler-Plugin (`vite-intlayer` oder ein Äquivalent), kann also nicht ohne Build-Schritt laufen.

## Commit-Aktivität

Commits zeigen, wie viel Arbeit in ein Projekt fließt. Ein Monorepo zählt jedes Paket, das es veröffentlicht. Lies die Zahl daher als Signal für Aktivität, nicht für Qualität.

<GithubCommits repositories="i18next/react-i18next,formatjs/formatjs,amannn/next-intl,tolgee/tolgee-js,lingui/js-lingui,opral/paraglide-js,aymericzip/intlayer" />

## npm-Downloads

<NpmDownloads packages="react-i18next,react-intl,use-intl,@tolgee/react,@lingui/react,@inlang/paraglide-js,react-intlayer" period="last-6-months" />

Downloads belohnen die ältesten Lösungen, nicht die besten. Eine vor Jahren veröffentlichte Bibliothek wird weiterhin von jedem Projekt installiert, das sie damals gewählt hat, von jedem CI-Lauf und von jedem Paket, das davon abhängt. Die Zahl misst Trägheit mehr als eine bewusste Wahl.

KI-Assistenten verstärken diesen Effekt. `next-intl`, `i18next` und `vue-i18n` sind im Code, mit dem sie trainiert wurden, allgegenwärtig, also schlagen sie diese standardmäßig vor, ohne Alternativen zu vergleichen. Jeder Vorschlag erzeugt Downloads, die den nächsten Vorschlag verstärken. Vergleichen Sie anhand des Benchmarks, nicht anhand der Downloadzahlen.

## Ordnen Sie Ihre Antworten einer Bibliothek zu

<AccordionGroup>
<Accordion header="Prototyp, kleines Team, wenige Sprachen">

Wählen Sie die einfachste Lösung, die funktioniert, und investieren Sie nicht zu viel im Voraus. `react-i18next` mit einer einzelnen JSON-Datei pro Sprache reicht völlig aus, und die über ein Jahrzehnt gewachsenen Antworten auf Stack Overflow sparen viel Zeit. Verzichten Sie auf Namespaces, bis Sie sie wirklich benötigen. Wenn aus dem Prototyp ein Produkt wird, planen Sie eine Migration zu Scoped Content ein; der [react-i18next Compat-Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/react-i18next.md) ermöglicht dies schrittweise.

- [react-i18next Compat-Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/react-i18next.md)

</Accordion>
<Accordion header="Übersetzungen stammen von einer Agentur oder einem TMS mit ICU-Unterstützung">

Ihr Katalogformat ist vorgegeben. `react-intl` ist ICU-nativ, und das Extraktions-Tooling von FormatJS ist für diese Pipeline gebaut. `use-intl` liest ebenfalls ICU. `react-i18next` braucht das ICU-Plugin, sonst seine eigenen Plural-Keys. Intlayer liest ICU über seine `react-intl`- und `next-intl`-Adapter, die Ihre Kataloge unverändert lassen. Sein eigenes `.content.ts`-Format nutzt eine eigene Plural-Syntax, eine ICU-Pipeline sollte also über einen Adapter laufen.

</Accordion>
<Accordion header="Große App, viele Routen, Bundle-Budget ist kritisch">

Setzen Sie auf gescopte Inhalte und dynamisches Laden als Standard, nicht als Konvention. `Lingui` erreicht das durch Kompilierung. Paraglide teilt nach Seite auf, aber nicht nach Locale. Intlayer erreicht es durch Deklarationen pro Komponente: Eine Route importiert nur die Dictionaries, die ihre Komponenten nutzen. Mit `react-i18next` oder `use-intl` sollten Sie die Namespace- und Lazy-Loading-Strategie ab dem ersten Tag planen und im Review durchsetzen, denn das Tooling tut es nicht.

</Accordion>
<Accordion header="Typsicherheit ist nicht verhandelbar">

Jede schlüsselbasierte Bibliothek lässt sich typisieren, aber fast keine ist es von Haus aus. Wenn Sie kein Declaration Merging pflegen möchten, das auch über nachgeladene Namespaces hinweg stabil bleiben muss, wählen Sie eine Bibliothek, bei der Typen direkt aus dem Inhalt generiert werden: `Lingui`, `Paraglide` oder Intlayer. Der Beitrag zur [Erkennung fehlender Übersetzungen](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/detecting_missing_translations.md) vergleicht, was die jeweiligen Bibliotheken zur Build-Zeit abfangen.

- [Erkennung fehlender Übersetzungen](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/detecting_missing_translations.md)

</Accordion>
<Accordion header="Viel Rich Content: Markdown, Links innerhalb von Sätzen, sprachspezifische Komponenten">

Rich-Text-Knoten sind der Punkt, an dem `t()`, das nur einen String zurückgibt, an seine Grenzen stößt. `react-i18next` und `Lingui` bieten `<Trans>`, `react-intl` nutzt Rich-Text-Tags, was in allen Fällen umständlicher ist als einfache Strings. Die Inhaltsknoten von Intlayer akzeptieren JSX, Markdown und verschachtelte Objekte direkt, was deutlich besser passt, wenn Inhalte über einfache UI-Labels hinausgehen.

</Accordion>
<Accordion header="Übersetzungen werden durch KI erstellt und von Entwicklern geprüft">

Dann ist ein zentrales JSON keine Voraussetzung mehr, da es kein TMS gibt, in das importiert werden muss. Kolokalisierte Inhalte plus eine CLI, die fehlende Locales ergänzt, sind der kürzere Weg. Der `fill`-Befehl von Intlayer läuft mit Ihrem eigenen API-Key (OpenAI, Anthropic, Mistral, Gemini) oder einem lokalen Modell und übersetzt nur, was sich geändert hat. Tolgee und Locize verkaufen gehostete KI-Übersetzung, und die README von Paraglide verweist für dieselbe Aufgabe inzwischen auf General Translation.

</Accordion>
<Accordion header="Möglicher Wechsel zum Next.js App Router in der Zukunft">

React Context überschreitet die Server/Client-Grenze nicht. Bibliotheken, die ausschließlich auf einem Client-Hook basieren (`react-i18next`, `react-intl`), benötigen eine parallele Server-API, sobald Sie RSC einführen. `use-intl` (als `next-intl`) und Intlayer (als `next-intlayer`) bringen diese Trennung bereits mit. Lesen Sie den [Next.js i18n-Beitrag](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/next-i18next_vs_next-intl_vs_intlayer.md), bevor Sie ein einheitliches Muster festlegen.

- [Next.js i18n-Beitrag](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/next-i18next_vs_next-intl_vs_intlayer.md)

</Accordion>
</AccordionGroup>

## Wo die Schwachstellen der einzelnen Bibliotheken liegen

Ehrliche Einschränkungen, denn jede Option hat Kompromisse.

- **`react-i18next`**: schwerstes Paket der Auswahl, eigenes Pluralformat, Typen müssen manuell konfiguriert und gepflegt werden, verwaiste Schlüssel sammeln sich unbemerkt an.
- **`react-intl`**: ausführliche Developer Experience (`useIntl()`, dann `formatMessage({ id })`), globale Instanz ist an viele Knoten gekoppelt.
- **`use-intl`**: einfacher Einstieg, mühsam zu optimieren. Namespaces, dynamisches Laden und Typen verlangsamen in Kombination die Entwicklung spürbar.
- **`Lingui`**: zusätzlicher `extract` / `compile` Build-Schritt, mehrere überlappende Syntaxen (`t()`, Tagged Templates, `i18n.t()`, `<Trans>`), die sowohl Menschen als auch KI-Assistenten verwirren können.
- **`Paraglide`**: generierte Dateien im Repo, jede Nachricht wird mit allen ihren Locales ausgeliefert, und die Locale wird bei jedem Aufruf aufgelöst statt aus einem Store gelesen. Seit November 2026 gehört das Projekt zu General Translation.
- **`Tolgee`**: keine Schlüssel-Typen, steilere Einarbeitung, In-Context-Bearbeitung ist das Hauptargument.
- **`Intlayer`**: verpflichtendes Build-Plugin, kleineres Ökosystem, ICU nur über die Compat-Adapter, Inhalte sind konzeptbedingt über die Codebase verteilt, sodass der Export eines einzelnen JSON für einen Übersetzer Tooling erfordert.
- **`gt-react`, `lingo.dev`**: im Benchmark nicht empfohlen: Quota-Fehler beim Build, Vendor-Lock-in und Reaktivitätsprobleme, die erzwungene Provider-Re-Renders erforderten.

## Wie die Optionen im Code aussehen

Die gleiche Komponente, eine Warenkorb-Zusammenfassung mit Titel und Pluralform, umgesetzt mit jedem Kandidaten. Der interessante Teil ist nicht die Komponente selbst, sondern wo der Inhalt liegt und was die Typprüfung darüber weiß.

<Tabs defaultTab="react-i18next">
  <Tab label="react-i18next" value="react-i18next">

  <Tabs group="locale">
  <Tab value="en" label="Englisch">

```json fileName="public/locales/en/cart.json"
{
  "title": "Your cart",
  "items_one": "{{count}} item",
  "items_other": "{{count}} items"
}
```

  </Tab>
  <Tab value="fr" label="Französisch">

```json fileName="public/locales/fr/cart.json"
{
  "title": "Votre panier",
  "items_one": "{{count}} article",
  "items_other": "{{count}} articles"
}
```

  </Tab>
  <Tab value="es" label="Spanisch">

```json fileName="public/locales/es/cart.json"
{
  "title": "Tu carrito",
  "items_one": "{{count}} artículo",
  "items_other": "{{count}} artículos"
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { useTranslation } from "react-i18next";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const { t } = useTranslation("cart");

  return (
    <section>
      <h2>{t("title")}</h2>
      <p>{t("items", { count })}</p>
    </section>
  );
};
```

Pluralformen sind Suffix-Schlüssel, die über `Intl.PluralRules` aufgelöst werden. `t` ist `(key: string) => string`, sofern Sie keine `CustomTypeOptions` deklarieren, sodass `t("titel")` fehlerfrei kompiliert.

  </Tab>
  <Tab label="react-intl" value="react-intl">

  <Tabs group="locale">
  <Tab value="en" label="Englisch">

```json fileName="src/locales/en.json"
{
  "cart.title": "Your cart",
  "cart.items": "{count, plural, one {# item} other {# items}}"
}
```

  </Tab>
  <Tab value="fr" label="Französisch">

```json fileName="src/locales/fr.json"
{
  "cart.title": "Votre panier",
  "cart.items": "{count, plural, one {# article} other {# articles}}"
}
```

  </Tab>
  <Tab value="es" label="Spanisch">

```json fileName="src/locales/es.json"
{
  "cart.title": "Tu carrito",
  "cart.items": "{count, plural, one {# artículo} other {# artículos}}"
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { FormattedMessage, useIntl } from "react-intl";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const intl = useIntl();

  return (
    <section>
      <h2>
        <FormattedMessage id="cart.title" />
      </h2>
      <p>{intl.formatMessage({ id: "cart.items" }, { count })}</p>
    </section>
  );
};
```

Durchgängig ICU, was dem Standardexport der meisten TMS-Plattformen entspricht. Typen für `id` entstehen erst über den Extraktionsschritt von `formatjs` plus eine generierte Union, nicht out of the box.

  </Tab>
  <Tab label="use-intl" value="use-intl">

  <Tabs group="locale">
  <Tab value="en" label="Englisch">

```json fileName="messages/en.json"
{
  "Cart": {
    "title": "Your cart",
    "items": "{count, plural, one {# item} other {# items}}"
  }
}
```

  </Tab>
  <Tab value="fr" label="Französisch">

```json fileName="messages/fr.json"
{
  "Cart": {
    "title": "Votre panier",
    "items": "{count, plural, one {# article} other {# articles}}"
  }
}
```

  </Tab>
  <Tab value="es" label="Spanisch">

```json fileName="messages/es.json"
{
  "Cart": {
    "title": "Tu carrito",
    "items": "{count, plural, one {# artículo} other {# artículos}}"
  }
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { useTranslations } from "use-intl";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const t = useTranslations("Cart");

  return (
    <section>
      <h2>{t("title")}</h2>
      <p>{t("items", { count })}</p>
    </section>
  );
};
```

Gleiche Struktur wie `next-intl`, jedoch ohne Next.js-Bindings. Schlüssel sind typisiert, sobald Sie `AppConfig` mit dem Typ der Nachrichten erweitern; das Aufteilen der Namespaces liegt bei Ihnen.

  </Tab>
  <Tab label="Lingui" value="lingui">

  <Tabs group="locale">
  <Tab value="en" label="Englisch">

```po fileName="src/locales/en/messages.po"
msgid "Your cart"
msgstr "Your cart"

msgid "{count, plural, one {# item} other {# items}}"
msgstr "{count, plural, one {# item} other {# items}}"
```

  </Tab>
  <Tab value="fr" label="Französisch">

```po fileName="src/locales/fr/messages.po"
msgid "Your cart"
msgstr "Votre panier"

msgid "{count, plural, one {# item} other {# items}}"
msgstr "{count, plural, one {# article} other {# articles}}"
```

  </Tab>
  <Tab value="es" label="Spanisch">

```po fileName="src/locales/es/messages.po"
msgid "Your cart"
msgstr "Tu carrito"

msgid "{count, plural, one {# item} other {# items}}"
msgstr "{count, plural, one {# artículo} other {# artículos}}"
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { Plural, Trans } from "@lingui/react/macro";

export const CartSummary: FC<{ count: number }> = ({ count }) => (
  <section>
    <h2>
      <Trans>Your cart</Trans>
    </h2>
    <p>
      <Plural value={count} one="# item" other="# items" />
    </p>
  </section>
);
```

Die Ausgangssprache verbleibt in der Komponente; andere Sprachen liegen nach `lingui extract` in `.po`-Dateien unter gehashten IDs. Wird `extract` oder `compile` vergessen, fällt die Anzeige stillschweigend auf Englisch zurück.

  </Tab>
  <Tab label="Paraglide" value="paraglide">

  <Tabs group="locale">
  <Tab value="en" label="Englisch">

```json fileName="messages/en.json"
{
  "cart_title": "Your cart",
  "cart_items": "{count} items"
}
```

  </Tab>
  <Tab value="fr" label="Französisch">

```json fileName="messages/fr.json"
{
  "cart_title": "Votre panier",
  "cart_items": "{count} articles"
}
```

  </Tab>
  <Tab value="es" label="Spanisch">

```json fileName="messages/es.json"
{
  "cart_title": "Tu carrito",
  "cart_items": "{count} artículos"
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { m } from "../paraglide/messages.js";

export const CartSummary: FC<{ count: number }> = ({ count }) => (
  <section>
    <h2>{m.cart_title()}</h2>
    <p>{m.cart_items({ count })}</p>
  </section>
);
```

Jede Nachricht ist eine generierte, typisierte Funktion, sodass ein fehlender Schlüssel einen Import-Fehler auslöst. Der Ordner `paraglide/` wird direkt im Repository generiert und bei jeder Änderung aktualisiert.

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/components/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({
      de: "Ihr Warenkorb",
      en: "Your cart",
      fr: "Votre panier",
      es: "Tu carrito",
    }),
    items: t({
      de: plural({ one: "{{count}} Artikel", other: "{{count}} Artikel" }),
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
      es: plural({ one: "{{count}} artículo", other: "{{count}} artículos" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const { title, items } = useIntlayer("cart-summary");

  return (
    <section>
      <h2>{title}</h2>
      <p>{items(count)}</p>
    </section>
  );
};
```

Alle Sprachen in einer Datei direkt neben der Komponente. Typen werden beim Build generiert, sodass `title` automatisch vervollständigt wird und ein Tippfehler `tsc` ohne Declaration Merging fehlschlagen lässt. Das Löschen des Ordners löscht auch die zugehörigen Texte.

  </Tab>
</Tabs>

Nutzen Sie bereits `react-i18next`, `react-intl` oder `Lingui`? Die Compat-Adapter ([react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/react-i18next.md), [react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/react-intl.md), [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/lingui.md)) vergeben Alias-Namen für Importe auf Bundler-Ebene, sodass die bestehende API weiterfunktioniert, während Sie Komponente für Komponente migrieren. Der [Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_react-i18next_to_intlayer.md) deckt die weiteren Schritte ab.

- [react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/react-i18next.md)
- [react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/react-intl.md)
- [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/lingui.md)
- [Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_react-i18next_to_intlayer.md)

## Vor Ihrer endgültigen Entscheidung

Eine Feature-Tabelle zeigt, was eine Bibliothek heute leistet. Die folgenden Punkte zeigen, wie sich der Alltag damit anfühlt.

**Überprüfen Sie die Aktivität im Repository.**

Commits, Antwortzeiten bei Issues und ob das letzte Minor-Release in diesem Jahr stattfand. Ein solides Konzept ohne aktiven Maintainer ist eine vorprogrammierte Migration.

**Wählen Sie nicht rein nach npm-Downloadzahlen.**

Die am häufigsten installierte Bibliothek ist diejenige, die zuerst veröffentlicht wurde, nicht zwingend diejenige, die zu einer React-Codebase im Jahr 2027 passt. Downloadzahlen spiegeln Historie wider, nicht Passgenauigkeit.

![Tier-Liste der JavaScript i18n-Bibliotheken](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**Hinterfragen Sie, wer die Maintainer finanziert und was verkauft wird.**

Die meisten populären i18n-Bibliotheken werden von einem Unternehmen finanziert, das Übersetzungsmanagement verkauft:

- `i18next`: Die README stellt Locize als "the official service by i18next's creators" vor, und `i18next-cli localize` verbindet neue Projekte damit.
- Lingui: Die README zeigt ein Crowdin-Partnerlogo, und der zweitaktivste Committer ist Engineering Lead bei Crowdin.
- `next-intl` / `use-intl`: Die README führte Crowdin bis Version 4.15 als Partner.
- Paraglide: ist am 16. November 2026 zu General Translation gewechselt, und die README empfiehlt nun GT zum Übersetzen der Message-Dateien.
- Tolgee: Die Bibliothek ist der Einstieg in Tolgees eigene Plattform.

Maintainer brauchen Finanzierung, und Sponsoring ist das, wovon die meiste Open-Source-Software lebt. Es prägt trotzdem die Roadmap: Ein Unternehmen, das pro Hosted Word oder Processed Word abrechnet, hat wenig Grund, Übersetzung in Ihrer Toolchain kostenlos zu machen. Intlayer rechnet nicht pro Wort ab. `intlayer fill` ruft das Modell mit Ihrem eigenen Key auf, und das [selbst gehostete CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md) hat kein Limit bei Seats, Wörtern oder Projekten.

- [selbst gehostetes CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md)

**Ist die Lösung bereit für KI-Agenten?**

Agenten haben nach wie vor Schwierigkeiten mit i18n: Sie vergessen Sprachen, erfinden Schlüssel und vermischen Nachrichtensyntaxen. Bietet die Bibliothek [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/agent_skills.md) oder einen [MCP-Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md), damit der Agent Inhalte auflisten, auffüllen und testen kann? Und ist das Laden von Inhalten standardmäßig optimiert, oder muss vierteljährlich jemand Namespaces und Lazy-Imports manuell überprüfen?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/agent_skills.md)
- [MCP-Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md)

**Typsicherheit out of the box.**

Nicht "kann mit zusätzlichem Konfigurationsaufwand typisiert werden", sondern "ein falscher Schlüssel lässt `tsc` bei einer Neuinstallation fehlschlagen". Prüfen Sie das Verhalten bei einem Schlüssel, der nicht existiert, sowie bei einer Sprache, in der eine Übersetzung fehlt.

**Erkennung ungenutzter Inhalte.**

Kataloge wachsen meist nur an. Der Build von Intlayer bereinigt ungenutzte Felder und protokolliert diese (`build.purge`). Paraglide erreicht dies durch seine Architektur, da eine nicht aufgerufene Nachrichtenfunktion dem Tree-Shaking zum Opfer fällt. Alle anderen Optionen überlassen das Aufräumen Ihnen.

**Developer Experience.**

Einrichtungszeit bis zum ersten übersetzten String, ein [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/lsp.md) oder eine [VS Code-Erweiterung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md), die Übersetzungen beim Hovern anzeigt und zur Deklaration springt, eine [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md) zum Befüllen, Testen und Pushen, ein [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md) oder Extraktor, der hartkodierte Strings aus Ihren Komponenten zieht, damit Sie nicht jeden String Schlüssel für Schlüssel verwalten müssen, sowie eine Möglichkeit für Nicht-Entwickler, Inhalte über einen [visuellen Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md) oder ein [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md) ohne Pull Request zu bearbeiten.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/lsp.md)
- [VS Code-Erweiterung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md)
- [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md)
- [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md)
- [visuellen Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)
- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)

## Häufig gestellte Fragen (FAQ)

<FAQ>

<Question title="Ist react-i18next 2027 immer noch ein guter Standard?">

Ja, für die meisten Teams. Es bietet das größte Ökosystem und die meisten Lösungen im Netz. Die Nachteile sind real, aber kalkulierbar: die schwerste Laufzeit, ein eigenes Pluralformat sowie Typsicherheit und Scoping, die Sie selbst einrichten und pflegen müssen.

</Question>

<Question title="Welche React-i18n-Bibliothek hat das kleinste Bundle?">

Im TanStack-Start-Benchmark vom Dezember 2026 fügte Lingui am wenigsten JavaScript pro Seite hinzu (+4,5 KB gegenüber der App ohne i18n), gefolgt von Intlayer (+10,5 KB), `use-intl` (+13,2 KB) und Paraglide (+13,6 KB). `react-i18next` fügte am meisten hinzu (+19,7 KB). Das sind Best-Case-Werte: Ohne Namespaces liefern die meisten Bibliotheken zusätzlich den Inhalt aller anderen Seiten aus.

</Question>

<Question title="Welche React-i18n-Bibliothek wird am meisten genutzt?">

`react-i18next`, mit großem Abstand bei den npm-Downloads. Downloads spiegeln wider, was vor Jahren gewählt wurde und was KI-Assistenten standardmäßig vorschlagen. Über die Eignung für ein neues Projekt sagen sie wenig aus.

</Question>

<Question title="Benötige ich eine compilerbasierte Bibliothek?">

Nur wenn Bundle-Größe, generierte Typen oder Prüfungen auf fehlende Schlüssel zur Build-Zeit zu Ihren Anforderungen gehören. Für eine kleine App mit zwei Sprachen ist eine Laufzeit-Bibliothek unkomplizierter. Der Beitrag [Compiler vs. deklarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/compiler_vs_declarative_i18n.md) erläutert die Vor- und Nachteile von Compilern.

- [Compiler vs. deklarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/compiler_vs_declarative_i18n.md)

</Question>

<Question title="Kann ich die Bibliothek später wechseln, ohne jede Komponente neu zu schreiben?">

Teilweise. Schlüsselbasierte Bibliotheken ähneln sich strukturell so stark, dass ein Compat-Adapter eine API auf eine andere abbilden kann, so wie es die Intlayer-Adapter tun. Nachrichtenformate (ICU vs. i18next vs. Helfer) konvertieren sich jedoch nicht automatisch, sodass Pluralformen und Variablen-Interpolation manuell angepasst werden müssen.

</Question>

<Question title="Beeinflusst die Wahl der Bibliothek das SEO?">

Indirekt. Was Crawler sehen, hängt von Routing, `hreflang`, `<html lang>` und davon ab, ob Texte im serverseitig gerenderten HTML vorhanden sind. Einige Bibliotheken liefern dafür Helfer mit, die meisten überlassen dies Ihnen. Siehe den [hreflang-Leitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/hreflang_guide_multilingual_seo.md).

- [hreflang-Leitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## Weiterführende Links

<iframe title="Die beste i18n-Lösung für Vite und React? Entdecken Sie Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/dS9L7uJeak4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

- [i18n-Bibliotheken-Benchmark: Bundle-Größe, Leakage und Sprachwechsel-Timings](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/index.md)
- [TanStack Start-Bericht](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/tanstack.md)
- [react-i18next vs. react-intl vs. Intlayer, Feature für Feature](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/react-i18next_vs_react-intl_vs_intlayer.md)
- [next-i18next vs. next-intl vs. Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/next-i18next_vs_next-intl_vs_intlayer.md)
- [Die Geschichte von JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/history_of_i18n.md)
- [Compiler vs. deklarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/compiler_vs_declarative_i18n.md)
- [Per-Komponente vs. Zentralisiertes i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/per-component_vs_centralized_i18n.md)
- [Wie Bundle-Optimierung zur Build-Zeit funktioniert](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/bundle_optimization.md)
- [i18n in einer Vite + React-App einrichten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_vite+react.md)
- [Paraglide ist zu General Translation gewechselt, sollten Sie migrieren?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/migrate_from_paraglide_to_intlayer.md)
- [Open-Source-Alternative zu Crowdin](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/l10n_platform_alternative/crowdin.md)

Der gleiche Leitfaden für

- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/how_to_pick_vue_i18n_library.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/how_to_pick_solid_i18n_library.md)
