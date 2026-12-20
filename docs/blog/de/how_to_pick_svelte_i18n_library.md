---
createdAt: 2026-09-16
updatedAt: 2026-12-10
priority: 8
title: "Svelte und SvelteKit i18n: Die beste Bibliothek 2027"
description: "svelte-i18n, Paraglide, Tolgee, wuchale und Intlayer im Vergleich für Svelte 5 und SvelteKit: Bundle-Größe, Leakage, Schlüsseltypen und SSR, mit Benchmark-Daten."
keywords:
  - beste svelte i18n bibliothek
  - svelte i18n
  - sveltekit i18n
  - svelte internationalisierung
  - svelte lokalisierung
  - svelte-i18n
  - Paraglide
  - Tolgee
  - typesafe-i18n
  - wuchale
  - Intlayer
  - svelte i18n bibliotheken vergleich
slugs:
  - blog
  - how-to-pick-svelte-i18n-library
author: aymericzip
---

# Die beste Svelte-i18n-Bibliothek für SvelteKit und Vite: So wählen Sie 2027

Svelte liefert nichts für i18n mit. Kein `$t`, keine Locale-Primitive, kein Nachrichtenformat. Jede Option ist eine Drittanbieter-Lösung, und im Svelte-Ökosystem ist Compile-Time-i18n am weitesten fortgeschritten. Daher unterscheiden sich die Kandidaten stärker voneinander als bei React oder Vue.

Dieser Leitfaden behandelt Vite + Svelte und SvelteKit. Die Zahlen stammen aus dem [Svelte-Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/svelte.md) vom 5. Dezember 2026: dieselbe Vite + Svelte App mit 10 Seiten und 10 Locales, gebaut mit jeder Bibliothek.

- [Svelte-Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/svelte.md)

## Kurze Antwort

Diese Standardempfehlungen decken die meisten Projekte ab.

- **Sie betreiben eine Vite SPA mit `svelte-i18n`, und sie funktioniert**: Behalten Sie sie. Es ist die am besten dokumentierte Option und liest ICU. Allerdings wird jeder Locale-Katalog komplett ausgeliefert: Im Benchmark gehörten 90 % der übersetzten Texte einer Seite zu anderen Seiten.
- **Sie nutzen SvelteKit**: Wählen Sie eine Bibliothek, die die Locale pro Request hält und nicht in einem Store auf Modulebene. Paraglide und Intlayer erledigen das. Mit `svelte-i18n` verdrahten Sie es selbst (siehe den Abschnitt zu SvelteKit unten).
- **Ihre Übersetzungen kommen als ICU aus einem TMS oder von einer Agentur**: `svelte-i18n`, oder Tolgee, wenn Sie In-Context-Editing möchten. Beide lesen ICU nativ.
- **Sie möchten die kleinste Runtime und akzeptieren generierte Dateien im Repo**: Paraglide. Die Bibliothek wiegt 1,8 KB, aber jede Locale einer Nachricht wird mit der Seite ausgeliefert.
- **Sie möchten typisierte Schlüssel und möglichst wenig JavaScript pro Seite, ohne generierte Dateien im Repo**: Intlayer. Im dynamischen Modus fügte es gegenüber der App ohne i18n 11,2 KB pro Seite hinzu, der niedrigste Wert im Feld.

## Inhaltsverzeichnis

<TOC/>

## Sechs Fragen vor dem Vergleich von Bibliotheken

1. **Vite SPA oder SvelteKit?** In einer SPA ist ein Store auf Modulebene in Ordnung. Unter SvelteKit wird er zwischen Server-Requests geteilt, und das verändert die Auswahl (siehe den Abschnitt zu SvelteKit).
2. **Wer schreibt die Übersetzungen?** Entwickler, ein TMS, eine Agentur, die ICU-Strings liefert, oder eine KI-Pipeline. `svelte-i18n` und Tolgee sprechen ICU. Paraglide und `typesafe-i18n` verwenden eine eigene Syntax. Richten Sie sich nach dem Lieferanten.
3. **Wie viele Locales und Seiten?** Zwei Locales und fünf Seiten können alles ausliefern. Zehn Locales und vierzig Routen können das nicht, und der Unterschied zwischen Runtime-Katalogen und kompilierten Nachrichten wird zum Hauptkostenfaktor.
4. **Brauchen Sie Typen für Schlüssel?** `$_("cart.totl")` ist in `svelte-i18n` ein Laufzeitfehler. Compile-Time-Bibliotheken machen daraus konstruktionsbedingt einen Typfehler.
5. **Svelte-4-Stores oder Svelte-5-Runes?** Runes ändern die Syntax des Locale-State, nicht das Problem des geteilten Zustands. Aber `$state` in einer `.ts`-Datei kompiliert zu einer einfachen Variable, daher muss die Runtime der Bibliothek Runes unterstützen, wenn Sie Svelte 5 verwenden.
6. **Können Sie mit generierten Dateien im Repo leben?** Paraglide und `typesafe-i18n` generieren beide JavaScript oder TypeScript in Ihren Quellbaum. Manche Teams stört das nicht, andere bekommen bei jedem parallelen Branch Merge-Konflikte.

Schreiben Sie die Antworten auf. Alles Weitere bezieht sich darauf.

## Die Landschaft auf einen Blick

Svelte-i18n kam später als bei React oder Vue und sprang direkt zu den Compile-Time-Wellen.

![Geschichte der JavaScript-i18n-Bibliotheken](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="Runtime-Dictionaries (2019 bis 2020): svelte-i18n, sveltekit-i18n">

JSON-Kataloge, ICU wird im Browser über `intl-messageformat` geparst, die Locale liegt in Stores auf Modulebene (`$locale`, `$_`). Am weitesten verbreitet, gut dokumentiert, die SSR-Anbindung ist Ihre Sache.

</Accordion>
<Accordion header="Generierte Typen (2020 bis 2022): typesafe-i18n">

Ein Generator beobachtet Ihre Kataloge und erzeugt typisierte Accessoren (`$LL.cart.total()`). Solides Modell, generierte Dateien im Repo, und im Repository hat sich zuletzt wenig bewegt.

</Accordion>
<Accordion header="Compiler und kolokalisierte Inhalte (2022 bis 2026): Paraglide, wuchale, Intlayer">

Paraglide kompiliert jede Nachricht zu einer exportierten Funktion, sodass der Bundler per Tree-Shaking entfernt, was eine Route nie aufruft. `wuchale` extrahiert Strings beim Build aus dem Markup. Intlayer deklariert Inhalte pro Komponente und generiert Typen und Dictionaries pro Komponente.

</Accordion>
</AccordionGroup>

Die [Geschichte von i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/history_of_i18n.md) behandelt jede Welle im Detail.

- [Geschichte von i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/history_of_i18n.md)

## Die wichtigste Entscheidung: Wo Inhalte liegen und wann sie laden

Zwei strukturelle Entscheidungen erklären den größten Teil des Bundle-Unterschieds zwischen den Setups:

- **Zentralisierte oder gescopte Inhalte.** Eine `locales/en.json` für die ganze App oder eine Deklaration pro Komponente.
- **Statischer oder dynamischer Import.** Alles beim Start oder die aktive Locale (und idealerweise die aktive Route) bei Bedarf nachgeladen.

Die Grafik schätzt die Payload für eine theoretische App mit 1 bis 10 Seiten, übersetzt in 1 bis 10 Locales, mit etwa 30 KB Text pro Seite.

![Theoretisches Content-Leakage je nach Architektur](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.webp?raw=true)

`svelte-i18n` liegt standardmäßig oben links: `register("fr", () => import("./fr.json"))` liefert dynamisches Laden pro Locale, aber ein Locale-Katalog ist ein einziges Objekt, und wer ihn lädt, lädt die Texte aller Seiten. Paraglide geht den umgekehrten Weg: Jede Nachricht ist ein eigener Export, daher entfernt Tree-Shaking die Seitenachse, aber es gibt kein Laden pro Locale. Intlayer behandelt die Seitenachse über Deklarationen pro Komponente und die Locale-Achse über dynamische Imports.

Wenn Ihre Antwort auf Frage 3 „viele Seiten“ lautete, gewichten Sie diesen Abschnitt stärker als jede API-Vorliebe. Der Beitrag [i18n pro Komponente vs. zentralisiert](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/per-component_vs_centralized_i18n.md) behandelt die Wartungsseite desselben Kompromisses.

- [i18n pro Komponente vs. zentralisiert](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/per-component_vs_centralized_i18n.md)

## Die Kandidaten

![Ökosystem der Svelte-i18n-Bibliotheken](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| Bibliothek        | Content-Modell                       | Schlüsseltypen                 | Nachrichtenformat             | Bibliotheksgröße (gzip) |
| :---------------- | :----------------------------------- | :----------------------------- | :---------------------------- | :---------------------- |
| `svelte-i18n`     | JSON-Kataloge pro Locale             | Nein (handgeschriebene Union)  | ICU                           | 16,6 KB                 |
| `@tolgee/svelte`  | Zentral, In-Context-Editing          | Nein                           | ICU                           | 13,0 KB                 |
| `svelte-intlayer` | `.content.ts` neben der Komponente   | Generiert, standardmäßig aktiv | Intlayer (+ ICU über Adapter) | 3,8 KB                  |
| Paraglide         | Generierte Nachrichtenfunktionen     | Generiert                      | Eigenes                       | 1,8 KB                  |
| `wuchale`         | Beim Build aus dem Markup extrahiert | Nicht nötig (keine Schlüssel)  | Eigenes                       | Nicht gemessen          |
| `typesafe-i18n`   | Generierte TS-Module                 | Generiert                      | Eigenes                       | Nicht im Benchmark      |

Die Bibliotheksgröße umfasst den Store plus den Accessor in einer leeren Komponente, nach Bundling und Minifizierung. Für sich allein sagt sie wenig aus: Die Runtime von Paraglide ist klein, weil der Code in Ihr Repo generiert wird. Was Nutzer herunterladen, ist die Bibliothek plus die Inhalte der Seite, und genau das misst die nächste Tabelle.

### Was eine Seite tatsächlich ausliefert

Dieselbe App, pro Seite gemessen. Die App ohne i18n wiegt 31,5 KB JavaScript (gzip). „Zusätzliches JS“ ist das beste Ergebnis, das jede Bibliothek über vier Ladestrategien erreicht hat. Die Leakage-Spalten verwenden dynamisches Laden ohne Namespaces oder den einzigen Modus, den eine Bibliothek unterstützt.

| Bibliothek       | Zusätzliches JS pro Seite (beste Strategie) | Inhalte anderer Seiten | Inhalte anderer Locales         |
| :--------------- | :------------------------------------------ | :--------------------- | :------------------------------ |
| Intlayer         | +11,2 KB                                    | 58,7 %                 | 19,3 %                          |
| `@tolgee/svelte` | +17,5 KB                                    | 90,0 %                 | 0 %                             |
| `svelte-i18n`    | +24,4 KB                                    | 90,0 %                 | 23,1 %                          |
| Paraglide        | +29,4 KB                                    | 63,1 %                 | 50,0 % (kein dynamischer Modus) |
| `wuchale`        | +46,8 KB                                    | 89,8 %                 | Nicht gemessen                  |

Versionen: `svelte-i18n` 4.0.1, `@tolgee/svelte` 7.4.0, Paraglide 3.5.0, `wuchale` 0.26.7, `svelte-intlayer` 9.10.0. Tolgee, `svelte-i18n` und `wuchale` haben in einigen Modi nur Teilergebnisse. Die [Rohdaten](https://github.com/intlayer-org/benchmark-i18n/tree/main) enthalten jede Seite und jede Locale.

- [Rohdaten](https://github.com/intlayer-org/benchmark-i18n/tree/main)

Lesen Sie die Spalte zu anderen Seiten im Verhältnis zu einem Sockelwert: Die App ohne i18n kommt bereits auf 61,6 %, weil diese Vite SPA das Markup aller Seiten zusammen bundelt. Intlayer und Paraglide bleiben auf diesem Sockel und fügen also fast nichts von anderen Seiten hinzu. Katalogbasierte Bibliotheken gehen auf 90 %. Auf der Locale-Achse lag nur Tolgee bei 0 %, und Paraglide liefert jede Locale jeder Nachricht aus.

Die Tabellen lassen Workflow-Kosten außen vor. Paraglide generiert Code in Ihr Repo, das heißt ein Regenerierungsschritt vor jedem Commit und Merge-Konflikte bei generierten Dateien. Intlayer erfordert ein Bundler-Plugin (`vite-intlayer`) und kann daher nicht in einem Setup ohne Build laufen.

## SvelteKit-i18n: eine Locale pro Request

In einer Vite SPA ist ein Store auf Modulebene korrekt: ein Tab, ein Nutzer, eine Locale. Unter SvelteKit läuft dasselbe Modul auf dem Server für jeden Besucher, sodass eine während eines Requests gesetzte Locale vom nächsten gelesen wird, und Request B rendert in der Sprache von Request A. Der Bug zeigt sich nur bei gleichzeitigem Traffic, deshalb gelangt er meist bis in die Produktion.

Was jeder Kandidat dagegen tut:

- **`svelte-i18n`**: Der Store liegt auf Modulebene. Sie lesen die Locale in `hooks.server.ts`, reichen sie über `locals` und `load` weiter und setzen sie dann selbst mit `setContext`.
- **Paraglide**: bringt eine SvelteKit-Integration mit, die das Routing übernimmt, und liest die Locale bei jedem Nachrichtenaufruf statt aus einem geteilten Store.
- **Intlayer**: ein optionales Routensegment `[[locale=locale]]`, Locale-Erkennung aus Headern und Cookies in `hooks.server.ts` und `setupIntlayer(data.locale)` im Root-Layout, das die Locale in den Context legt. Der [SvelteKit-Leitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_svelte_kit.md) geht jede Datei durch.

- [SvelteKit-Leitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_svelte_kit.md)

Klären Sie zwei Routing-Fragen, bevor Sie die Bibliothek wählen: ob die Standard-Locale ein Präfix bekommt (`/en/about` oder `/about`) und woher der erste Request die Locale liest (URL, Cookie oder `Accept-Language`). Beides zählt für SEO mehr als die Bibliothek selbst.

## Commit-Aktivität

Commits zeigen, wie viel Arbeit in jedes Projekt fließt. Monorepos zählen jedes Package, das sie ausliefern. Lesen Sie die Zahl also als Zeichen von Aktivität, nicht von Qualität.

<GithubCommits repositories="kaisermann/svelte-i18n,tolgee/tolgee-js,codingcommons/typesafe-i18n,opral/paraglide-js,wuchalejs/wuchale,aymericzip/intlayer" />

## npm-Downloads

<NpmDownloads packages="svelte-i18n,@tolgee/svelte,typesafe-i18n,@inlang/paraglide-js,wuchale,svelte-intlayer" period="last-6-months" />

Downloads messen Trägheit. Eine Bibliothek, die vor Jahren erschienen ist, wird weiterhin von jedem Projekt installiert, das sie damals gewählt hat, und zwar bei jedem CI-Lauf. Außerdem schlagen KI-Assistenten die Bibliotheken vor, die sie im Training am häufigsten gesehen haben, was weitere Downloads bringt.

## Ordnen Sie Ihre Antworten einer Bibliothek zu

<AccordionGroup>
<Accordion header="Vite SPA, kleines Team, wenige Sprachen">

`svelte-i18n`. Es ist die am besten dokumentierte Option, `$_` liest sich im Markup natürlich, und `register` plus `waitLocale()` decken Lazy Loading pro Locale ab. Blockieren Sie den ersten Paint mit `isLoading`, sonst blitzen rohe Schlüssel auf. Falls die App später einen Server bekommen könnte, legen Sie die Locale von Anfang an in den Svelte-Context, statt sich auf den Modul-Store zu verlassen. Das kostet jetzt nichts und erspart später einen Bug, der nur in Produktion auftritt.

</Accordion>
<Accordion header="Übersetzungen stammen von einem TMS oder einer Agentur, die ICU liefert">

`svelte-i18n` ist über `intl-messageformat` ICU-nativ und lässt sich daher direkt an die meisten Anbieter anbinden. Tolgee liest ebenfalls ICU. Paraglide und `typesafe-i18n` verwenden eine eigene Syntax und brauchen eine Konvertierung. Intlayer liest ICU über seinen `svelte-i18n`-Adapter, der Ihre Kataloge unverändert lässt. Sein eigenes `.content.ts`-Format nutzt eine eigene Plural-Syntax, eine ICU-Pipeline sollte also über den Adapter laufen.

</Accordion>
<Accordion header="Typsicherheit ist nicht verhandelbar">

Alles außer einem reinen `svelte-i18n`-Setup, bei dem die einzige Typisierung eine handgeschriebene Union ist, die sofort vom JSON abweicht. `typesafe-i18n`, Paraglide und Intlayer generieren alle Typen aus den Inhalten. Prüfen Sie die Repository-Aktivität von `typesafe-i18n`, bevor Sie eine Codebase darauf festlegen. Der Beitrag [Fehlende Übersetzungen erkennen](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/detecting_missing_translations.md) vergleicht, was jede Bibliothek zur Build-Zeit abfängt.

- [Fehlende Übersetzungen erkennen](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/detecting_missing_translations.md)

</Accordion>
<Accordion header="Sie möchten keine generierten Dateien im Repo">

Damit fallen Paraglide und `typesafe-i18n` weg. `svelte-i18n` und Intlayer halten ihre Ausgabe in `node_modules` oder einem Build-Verzeichnis. Bei Intlayer sind die `.content.ts`-Dateien handgeschriebener Quellcode, die kompilierten Dictionaries und Typen liegen in `.intlayer/` und werden ignoriert.

</Accordion>
<Accordion header="Übersetzungen werden durch KI erstellt">

Dann rechtfertigt kein Abnehmer mehr das zentrale JSON. Kolokalisierte Inhalte plus eine CLI, die fehlende Locales auffüllt, sind der kürzere Weg. Der Befehl `fill` von Intlayer läuft mit Ihrem eigenen API-Schlüssel (OpenAI, Anthropic, Mistral, Gemini) oder einem lokalen Modell und übersetzt nur, was sich geändert hat. Tolgee verkauft gehostete KI-Übersetzung, und das README von Paraglide verweist für dieselbe Aufgabe inzwischen auf General Translation.

</Accordion>
</AccordionGroup>

## Wo jede Bibliothek Schwächen hat

- **`svelte-i18n`**: schwerste Runtime im Feld, keine Schlüsseltypen, keine Aufteilung pro Seite und ein Store auf Modulebene, der unter SvelteKit zwischen Requests leakt, sofern Sie den Context nicht selbst verdrahten.
- **Tolgee**: keine Schlüsseltypen, keine Aufteilung pro Seite (90 % Inhalte anderer Seiten), In-Context-Editing ist das Verkaufsargument.
- **`typesafe-i18n`**: ein Watcher-Prozess, generierte Dateien im Repo und ein Repository, in dem sich zuletzt wenig bewegt hat.
- **Paraglide**: generierte Dateien, die ins Repo committet und vor jedem Push neu generiert werden, Merge-Konflikte bei parallelen Branches, jede Locale einer Nachricht wird mit ausgeliefert, und die Locale wird bei jedem Aufruf aufgelöst statt aus einem Store gelesen. Seit November 2026 gehört das Projekt zu General Translation.
- **`wuchale`**: interessante Extraktionsidee, noch in einem frühen Stadium. Nur Teilergebnisse im Svelte-Benchmark, Reaktivitätsprobleme im React-Benchmark und dünne Dokumentation.
- **Intlayer**: verpflichtendes Build-Plugin, kleineres Ökosystem, ICU nur über den Adapter und Inhalte, die konzeptbedingt über die Codebase verteilt sind, sodass der Export eines einzelnen JSON für einen Übersetzer Tooling braucht. Im dynamischen Modus fand der Benchmark trotzdem 19,3 % Inhalte aus anderen Locales auf einer Seite.

## Wie jede Option im Code aussieht

Dieselbe Komponente, eine Warenkorb-Zusammenfassung mit einem Titel und einem Plural, mit jedem Kandidaten geschrieben. Vergleichen Sie, wo die Inhalte liegen, wie die Locale gespeichert wird und was der Type-Checker weiß.

<Tabs defaultTab="svelte-i18n">
  <Tab label="svelte-i18n" value="svelte-i18n">

  <Tabs group="locale">
  <Tab value="en" label="Englisch">

```json fileName="src/locales/en.json"
{
  "cart": {
    "title": "Your cart",
    "items": "{count, plural, one {# item} other {# items}}"
  }
}
```

  </Tab>
  <Tab value="fr" label="Französisch">

```json fileName="src/locales/fr.json"
{
  "cart": {
    "title": "Votre panier",
    "items": "{count, plural, one {# article} other {# articles}}"
  }
}
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { _ } from "svelte-i18n";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{$_("cart.title")}</h2>
  <p>{$_("cart.items", { values: { count } })}</p>
</section>
```

ICU über `intl-messageformat`, Locale in einem Store auf Modulebene. `$_` akzeptiert jeden beliebigen String, die einzige Typisierung ist eine Union, die Sie von Hand schreiben.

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
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { m } from "$lib/paraglide/messages.js";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{m.cart_title()}</h2>
  <p>{m.cart_items({ count })}</p>
</section>
```

Jede Nachricht ist eine generierte, typisierte Funktion, die per Tree-Shaking entfernt wird, wenn sie nie aufgerufen wird. Der Ordner `paraglide/` wird in Ihr Repo generiert, und die Locale wird pro Aufruf gelesen statt aus einem Store.

  </Tab>
  <Tab label="typesafe-i18n" value="typesafe-i18n">

  <Tabs group="locale">
  <Tab value="en" label="Englisch">

```ts fileName="src/i18n/en/index.ts"
import type { BaseTranslation } from "../i18n-types";

const en = {
  cart: {
    title: "Your cart",
    items: "{count} item{{s}}",
  },
} satisfies BaseTranslation;

export default en;
```

  </Tab>
  <Tab value="fr" label="Französisch">

```ts fileName="src/i18n/fr/index.ts"
import type { Translation } from "../i18n-types";

const fr = {
  cart: {
    title: "Votre panier",
    items: "{count} article{{s}}",
  },
} satisfies Translation;

export default fr;
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import LL from "$i18n/i18n-svelte";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{$LL.cart.title()}</h2>
  <p>{$LL.cart.items({ count })}</p>
</section>
```

Typisierte Accessoren, die ein Watcher-Prozess generiert. Das Modell ist solide, die generierten Dateien liegen im Repo, und um das Projekt ist es zuletzt still geworden.

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/lib/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({ de: "Ihr Warenkorb", en: "Your cart", fr: "Votre panier" }),
    items: t({
      de: plural({ one: "{{count}} Artikel", other: "{{count}} Artikel" }),
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  let { count }: { count: number } = $props();
  const content = useIntlayer("cart-summary");
</script>

<section>
  <h2>{$content.title}</h2>
  <p>{$content.items(count)}</p>
</section>
```

Alle Locales in einer Datei neben der Komponente. `useIntlayer` gibt einen Readable Store zurück, sodass `$content` die bekannte Auto-Subscription ist, und die Locale wird im Context gehalten (SSR-sicher) statt in einem Modul-Singleton.

  </Tab>
</Tabs>

Sie nutzen bereits `svelte-i18n`? Der [Compat-Adapter `@intlayer/svelte-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/svelte-i18n.md) setzt auf Bundler-Ebene einen Alias für das Package, sodass `$_`, `$date`, `$number` und Ihre flachen Schlüssel weiter funktionieren, während Intlayer die Inhalte liefert.

- [Compat-Adapter `@intlayer/svelte-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/svelte-i18n.md)

## Bevor Sie sich festlegen

**Prüfen Sie die Aktivität im Repository.**

Commits, Reaktionszeit bei Issues und ob das letzte Minor-Release in diesem Jahr erschienen ist. Ein solides Design ohne Maintainer ist eine vorprogrammierte Migration.

**Wählen Sie nicht nach npm-Downloads.**

Die am häufigsten installierte Bibliothek ist die, die zuerst erschienen ist, nicht die, die zu einer Svelte-Codebase im Jahr 2027 passt. Downloads messen Historie, nicht Eignung.

![Tier-Liste der JavaScript-i18n-Bibliotheken](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**Fragen Sie, wer den Maintainer bezahlt und was verkauft wird.**

Zwei der Svelte-Kandidaten führen zu einem Unternehmen, das Übersetzungen verkauft:

- Paraglide: ist am 16. November 2026 zu General Translation gewechselt, und sein README empfiehlt inzwischen GT für die Übersetzung von Nachrichtendateien.
- Tolgee: Die Bibliothek ist der Einstieg in Tolgees eigene Plattform.

Maintainer brauchen Finanzierung, und die meiste Open Source überlebt durch Sponsoring. Trotzdem prägt es die Roadmap: Ein Unternehmen, das pro gehostetem oder pro verarbeitetem Wort abrechnet, hat wenig Grund, Übersetzung innerhalb Ihrer Toolchain kostenlos zu machen. Intlayer rechnet nicht pro Wort ab. `intlayer fill` ruft das Modell mit Ihrem eigenen Schlüssel auf, und das [selbst gehostete CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md) hat kein Limit für Seats, Wörter oder Projekte.

- [Selbst gehostetes CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md)

**Ist es bereit für KI-Agenten?**

Agenten tun sich mit i18n weiterhin schwer: Sie vergessen Locales, erfinden Schlüssel und mischen Nachrichtensyntaxen. Liefert die Bibliothek [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/agent_skills.md) oder einen [MCP-Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md) mit, damit der Agent Inhalte auflisten, auffüllen und testen kann? Und ist das Laden von Inhalten standardmäßig optimiert, oder muss jemand jedes Quartal Namespaces und Lazy Imports überprüfen?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/agent_skills.md)
- [MCP-Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md)

**Erkennung ungenutzter Inhalte.**

Kataloge wachsen nur. Der Build von Intlayer entfernt ungenutzte Felder und protokolliert sie (`build.purge`). Paraglide erreicht das durch seine Architektur, da eine nie aufgerufene Nachrichtenfunktion per Tree-Shaking entfernt wird. Bei allen anderen bleibt das Aufräumen an Ihnen hängen.

**Developer Experience.**

Zeit bis zum ersten übersetzten String, Editor-Unterstützung ([VS-Code-Erweiterung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md) mit Hover und Go-to-Definition), ein [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md), der fest kodierte Strings aus Ihren Komponenten zieht, und eine Möglichkeit für Nicht-Entwickler, Inhalte ohne Pull Request zu bearbeiten ([visueller Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)).

- [VS-Code-Erweiterung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md)
- [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md)
- [Visueller Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)

## Häufig gestellte Fragen

<FAQ>

<Question title="Ist svelte-i18n 2027 noch die richtige Standardwahl?">

Für eine Vite SPA mit kleinem Katalog: ja. Es ist die am besten dokumentierte Option, und ICU-Kompatibilität ist vielen Teams wichtig. Unter SvelteKit oder ab einigen Dutzend Seiten summieren sich die Kosten (keine Typen, kein Scoping, geteilter Store).

</Question>

<Question title="Welche Svelte-i18n-Bibliothek ist sicher für SSR mit SvelteKit?">

Eine, die die Locale pro Request hält: Paraglide löst sie bei jedem Aufruf auf, Intlayer hält sie im Svelte-Context. `svelte-i18n` funktioniert auch, sobald Sie die Locale selbst über `locals`, `load` und `setContext` weiterreichen.

</Question>

<Question title="Funktioniert das Tree-Shaking von Paraglide wirklich?">

Für Seiten ja: Im Benchmark fügte Paraglide fast nichts von anderen Seiten hinzu. Nach Locale teilt es nicht auf, daher wird jede Locale einer Nachricht mit der Seite ausgeliefert. Prüfen Sie beides in Ihrem eigenen Stack.

</Question>

<Question title="Beeinflusst die Wahl der Bibliothek das SEO?">

Indirekt. Für Crawler zählen Routing, `hreflang`, `<html lang>` und ob der Text im serverseitig gerenderten HTML steht. Siehe den [hreflang-Leitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/hreflang_guide_multilingual_seo.md).

- [hreflang-Leitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## Weiterführende Links

- [Svelte-i18n-Benchmark: Bundle-Größe, Leakage und Timings beim Sprachwechsel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/svelte.md)
- [Drop-in-Compat-Adapter für `svelte-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/svelte-i18n.md)
- [Die Geschichte von i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/history_of_i18n.md)
- [Compiler vs. deklaratives i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/compiler_vs_declarative_i18n.md)
- [i18n pro Komponente vs. zentralisiert](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/per-component_vs_centralized_i18n.md)
- [Wie die Bundle-Optimierung zur Build-Zeit funktioniert](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/bundle_optimization.md)
- [i18n in einer Vite + Svelte App einrichten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_vite+svelte.md)
- [SvelteKit-App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_svelte_kit.md)

Derselbe Leitfaden für

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/how_to_pick_react_i18n_library.md)
- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/how_to_pick_vue_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/how_to_pick_solid_i18n_library.md)
