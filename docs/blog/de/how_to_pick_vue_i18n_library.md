---
createdAt: 2026-09-16
updatedAt: 2026-12-20
priority: 8
title: "Vue i18n und Nuxt i18n: Die beste Bibliothek 2027"
description: "vue-i18n, @nuxtjs/i18n, fluent-vue, Tolgee, Paraglide und Intlayer im Vergleich für Vue 3 und Nuxt: Bundle-Größe, Schlüsseltypen und SSR, mit Benchmark-Daten."
keywords:
  - beste i18n bibliothek für vue
  - vue i18n
  - nuxt i18n
  - vue 3 i18n
  - vue internationalisierung
  - vue-i18n
  - "@nuxtjs/i18n"
  - fluent-vue
  - Tolgee
  - Paraglide
  - Intlayer
  - vue i18n bibliotheken vergleich
slugs:
  - blog
  - how-to-pick-vue-i18n-library
author: aymericzip
---

# Beste Bibliothek für Vue i18n und Nuxt i18n: So wählst du 2027

„Vue i18n“ ist sowohl ein generischer Begriff als auch der Name der Bibliothek, die fast jeder installiert. `vue-i18n` ist ein solider Standard, aber nicht die einzige Option, und die Fragen, die die Wahl leiten sollten (SSR oder nicht, wie viele Seiten, wer die Übersetzungen schreibt), werden vor dem `npm install` selten gestellt.

Dieser Leitfaden behandelt Vite + Vue 3 und Nuxt. Die Zahlen stammen aus dem [Vue-Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/vue.md) vom 5. Dezember 2026: dieselbe Vite + Vue App mit 10 Seiten, gebaut mit jeder Bibliothek.

- [Vue-Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/vue.md)

## Kurze Antwort

Diese Standardempfehlungen decken die meisten Vue- und Nuxt-Projekte ab.

- **Vite + Vue 3 App mit wenigen Locales**: `vue-i18n` im Composition-API-Modus, mit `@intlify/unplugin-vue-i18n` für den Runtime-only-Build. Es hat das größte Ökosystem, und jede Locale per `import()` lazy zu laden reicht in dieser Größenordnung aus.
- **Nuxt-App, die lokalisierte Routes, `hreflang` und SEO-Tags braucht**: `@nuxtjs/i18n`. Es kapselt `vue-i18n` und übernimmt Routing, Spracherkennung und Head-Tags ohne eigenen Code.
- **Deine Übersetzungen kommen als ICU aus einem TMS oder von einer Agentur**: Tolgee liest ICU nativ. `vue-i18n` verwendet eine eigene Plural-Syntax und braucht für ICU einen eigenen Message-Compiler.
- **Du willst typisierte Schlüssel, ohne ein Schema zu pflegen**: Paraglide oder Intlayer. Beide generieren die Typen aus dem Content.
- **Dein Content geht über UI-Labels hinaus (Markdown, Links mitten im Satz) oder wird von KI übersetzt**: Intlayer. Seine Content-Nodes akzeptieren Markdown und HTML, und `intlayer fill` übersetzt fehlende Locales mit deinem eigenen API-Schlüssel.

## Inhaltsverzeichnis

<TOC/>

## Sechs Fragen vor dem Vergleich von Bibliotheken

1. **Vite + Vue 3 SPA oder Nuxt?** In einer SPA sind die Katalogkosten ein JS-Bundle-Problem. In Nuxt sind sie zusätzlich ein Problem des HTML-Payloads, weil die Nachrichten in den SSR-State serialisiert und hydriert werden. Die meisten Berichte, dass „vue-i18n langsam ist“, stammen aus diesem Grund aus Nuxt-Apps.
2. **Wer schreibt die Übersetzungen?** Entwickler, ein TMS, eine Agentur, die ICU-Strings liefert, oder eine KI-Pipeline. `vue-i18n` verwendet eine eigene, durch Pipes getrennte Plural-Syntax, kein ICU. Das ist wichtig, wenn Strings von außen kommen.
3. **Wie viele Locales und Seiten?** Zwei Locales und fünf Seiten können alles ausliefern. Zehn Locales und vierzig Routes können das nicht, und die Ladestrategie wird zum Hauptkostenfaktor.
4. **Brauchst du Typen für Schlüssel?** `t("cart.totl")` kompiliert in `vue-i18n`, es sei denn, du übergibst ein Message-Schema als Generic, und dieses Schema verträgt sich nicht mit lazy geladenen Katalogen.
5. **Was enthält der Content?** Nur UI-Labels oder auch Markdown, Links mitten im Satz und Blöcke pro Locale? Bei Rich Content wird ein `t()`, das einen String zurückgibt, umständlich.
6. **Ist CSP eine Einschränkung?** Der Standard-Build von `vue-i18n` kompiliert Nachrichten im Browser mit `new Function`. Runtime-only-Builds brauchen `@intlify/unplugin-vue-i18n`, um zur Build-Zeit vorzukompilieren.

Schreib die Antworten auf. Alles Weitere bezieht sich darauf.

## Die Landschaft auf einen Blick

Das Vue-Ökosystem hat weniger i18n-Bibliotheken als React, und sie stammen aus unterschiedlichen architektonischen Wellen.

![Geschichte der JavaScript-i18n-Bibliotheken](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="Runtime-Dictionaries (2015 bis 2019): vue-i18n, @nuxt/i18n">

`vue-i18n` erschien 2015 und ist seitdem der Standard. `@nuxt/i18n` ergänzt es um Locale-Routing, SEO-Tags und Lazy Loading pro Locale. Nachrichten werden zu Render-Funktionen kompiliert: zur Build-Zeit, wenn du das Unplugin hinzufügst, sonst im Browser.

</Accordion>
<Accordion header="Alternative Formate (2020): fluent-vue">

Die `.ftl`-Dateien von Mozilla Fluent brachten eine freundlichere Nachrichtensyntax mit grammatikbewussten Varianten. Keine Schlüsseltypen, und das Vite-Plugin lädt jede Locale in jede Seite.

</Accordion>
<Accordion header="Compiler und kolokalisierter Content (2024 bis 2026): Paraglide, Intlayer">

Paraglide generiert eine Funktion pro Nachricht und überlässt den Rest dem Tree-Shaking des Bundlers. Intlayer deklariert Content pro Komponente in `.content.ts`-Dateien und generiert daraus Typen.

</Accordion>
</AccordionGroup>

Die [Geschichte von i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/history_of_i18n.md) behandelt jede Welle im Detail.

- [Geschichte von i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/history_of_i18n.md)

## Die wichtigste Entscheidung: Wo Content liegt und wann er lädt

Zwei strukturelle Entscheidungen erklären den größten Teil des Bundle-Unterschieds zwischen den Setups:

- **Zentralisierter oder gescopter Content.** Eine `locales/en.json` für die ganze App oder eine Deklaration pro Komponente.
- **Statischer oder dynamischer Import.** Alles beim Start oder die aktive Locale (und idealerweise die aktive Route) bei Bedarf nachgeladen.

Die Grafik schätzt den Payload für eine theoretische App mit 1 bis 10 Seiten, übersetzt in 1 bis 10 Locales, mit etwa 30 KB Text pro Seite.

![Theoretisches Content-Leakage je nach Architektur](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.webp?raw=true)

`vue-i18n` unterstützt die dynamische Achse: Mit `setLocaleMessage` nach einem `import()` lieferst du keine neun Locales mehr aus, die niemand liest. Was es dir nicht gibt, ist die Seitenachse. Ein Locale-Katalog ist ein einziges Objekt, und wer ihn lädt, lädt die Texte aller Seiten. In einer SPA merkt das niemand. In Nuxt, mit `@nuxtjs/i18n` und mehr als zehn Seiten, trägt jede Route die Strings aller anderen Routes mit, und zwar doppelt: im JS-Chunk und im SSR-Payload.

Der [Vue-Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/vue.md) misst das als „Leakage aus anderen Routes“ und „Leakage aus anderen Locales“. Wenn deine Antwort auf Frage 3 „viele Seiten“ lautete, wiegt dieser Abschnitt schwerer als jede API-Vorliebe. Der Beitrag [i18n pro Komponente vs. zentralisiert](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/per-component_vs_centralized_i18n.md) behandelt die Wartungsseite desselben Kompromisses.

- [Vue-Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/vue.md)
- [i18n pro Komponente vs. zentralisiert](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/per-component_vs_centralized_i18n.md)

## Die Kandidaten

![Ökosystem der Vue-i18n-Bibliotheken](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| Bibliothek     | Content-Modell                                              | Schlüsseltypen                 | Nachrichtenformat                        | Bibliotheksgröße (gzip)   |
| :------------- | :---------------------------------------------------------- | :----------------------------- | :--------------------------------------- | :------------------------ |
| Paraglide      | Generierte Nachrichtenfunktionen                            | Generiert                      | Eigenes                                  | 59,2 KB                   |
| `fluent-vue`   | `.ftl`-Dateien (Mozilla Fluent)                             | Nein                           | Fluent                                   | 29,5 KB                   |
| `vue-i18n`     | Zentrale Kataloge pro Locale, optionale SFC-Blöcke `<i18n>` | Opt-in (Schema als Generic)    | Eigenes (Pipe-Plurale)                   | 27,3 KB                   |
| `@nuxtjs/i18n` | Wie `vue-i18n`, plus Routing und SEO-Tags                   | Wie `vue-i18n`                 | Wie `vue-i18n`                           | `vue-i18n` plus das Modul |
| `@tolgee/vue`  | Zentral, In-Context-Editing                                 | Nein                           | ICU                                      | 13,7 KB                   |
| `vue-intlayer` | `.content.ts` pro Komponente                                | Generiert, standardmäßig aktiv | Intlayer (+ ICU, vue-i18n über `format`) | 5,3 KB                    |

Die Bibliotheksgröße umfasst das Plugin plus das Composable in einer leeren Komponente, nach Bundling und Minifizierung. Lies den Wert von Paraglide mit Vorsicht: Sein Code wird in dein Repo generiert, daher verläuft die Grenze zwischen Bibliothek und Content anders als bei den anderen.

Versionen: `vue-i18n` 11.4.25, `fluent-vue` 3.8.3, `@tolgee/vue` 7.4.0, Paraglide 3.5.0, `vue-intlayer` 9.10.0. `@nuxtjs/i18n` ist nicht im Benchmark enthalten.

### Was eine Seite tatsächlich ausliefert

Die Bibliotheksgröße allein sagt wenig aus. Was Nutzer herunterladen, ist die Bibliothek plus der Content der Seite. Im selben Durchlauf lädt die App ohne i18n 43,4 KB JavaScript pro Seite (gzip).

- **`vue-i18n`**: 65,3 KB pro Seite mit Namespaces pro Route und dynamischem Laden, und 0 % Content aus anderen Seiten oder anderen Locales. Ohne Namespaces gehören 90 % des übersetzten Contents im Bundle einer Seite zu anderen Seiten.
- **`@tolgee/vue`**: 60,8 KB mit dynamischem Laden. Andere Locales fallen auf 0 %, andere Seiten bleiben bei 90 %.
- **`fluent-vue`**: 174,0 KB mit dem Standard-Setup, jede Locale und jede Seite in jedem Bundle, die schwerste Seite im Durchlauf.
- **Intlayer**: Sein dynamischer Build maß genauso viel wie sein statischer, 141,4 KB mit allen Seiten und Locales im Bundle, und das in allen vier seit September getesteten Releases. Der Benchmark hat die Aufteilung pro Route unter Vue noch nicht bestätigt, miss es also in deiner eigenen App.
- **Paraglide**: unvollständiger Durchlauf, kein Wert auf Seitenebene.

Mehrere Vue-Apps liefen nur teilweise, was die [Rohdaten](https://github.com/intlayer-org/benchmark-i18n/tree/main) pro Metrik kennzeichnen.

- [Rohdaten](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## Commit-Aktivität

Commits zeigen, wie viel Arbeit in jedes Projekt fließt. Monorepos zählen jedes Package, das sie ausliefern. Lies die Zahl also als Zeichen von Aktivität, nicht von Qualität.

<GithubCommits repositories="intlify/vue-i18n,nuxt-modules/i18n,fluent-vue/fluent-vue,opral/paraglide-js,aymericzip/intlayer" />

## npm-Downloads

<NpmDownloads packages="vue-i18n,@nuxtjs/i18n,fluent-vue,@inlang/paraglide-js,vue-intlayer" period="last-6-months" />

Downloads belohnen die ältesten Lösungen, nicht die besten. Eine Bibliothek, die vor Jahren erschienen ist, wird weiterhin von jedem Projekt installiert, das sie damals gewählt hat, bei jedem CI-Lauf und von jedem Package, das von ihr abhängt. Die Zahl misst eher Trägheit als eine aktuelle Entscheidung. KI-Assistenten verstärken das: Sie schlagen standardmäßig `vue-i18n` vor, weil es den Code füllt, mit dem sie trainiert wurden.

## Ordne deine Antworten einer Bibliothek zu

<AccordionGroup>
<Accordion header="Vite SPA, kleines Team, wenige Locales">

`vue-i18n` im Composition-Modus (`legacy: false`), mit `@intlify/unplugin-vue-i18n` für den Runtime-only-Build und Locales, die per `import()` lazy geladen werden. SFC-Blöcke `<i18n>` legen Nachrichten neben die Komponente, aber das Tooling für Extraktion und TMS ist dafür dünner als für JSON-Kataloge. Entscheide also früh, was das Team verwendet.

</Accordion>
<Accordion header="Übersetzungen stammen von einem TMS oder einer Agentur, die ICU liefert">

Die Plural-Syntax von `vue-i18n` (`"no item | one item | {count} items"`) ist kein ICU und nicht portabel. Ein TMS-Export erzeugt sie nicht, und Übersetzer müssen eigens darauf hingewiesen werden. `vue-i18n` kann ICU über einen eigenen Message-Compiler lesen, Tolgee liest es nativ, und Intlayer liest ICU- oder `vue-i18n`-Strings über seine Option `format`. Einigt euch auf das Format, bevor der erste Katalog existiert.

</Accordion>
<Accordion header="Große App, viele Routes, Budget für Bundle oder SSR-Payload">

Plane gescopten Content und dynamisches Laden vom ersten Tag an. `vue-i18n` erreichte im Benchmark 0 % Leakage, aber nur mit Namespaces pro Route, die du von Hand einrichtest, und nichts erzwingt sie: Eine gemeinsam genutzte Komponente, die einen globalen Namespace importiert, macht die Aufteilung stillschweigend zunichte. Intlayer deklariert Content pro Komponente, damit eine Route nur die Dictionaries importiert, die sie verwendet, auch wenn der Vue-Benchmark das noch nicht bestätigt hat. Paraglide setzt auf Tree-Shaking generierter Funktionen und kennt kein Laden pro Locale.

</Accordion>
<Accordion header="Typsicherheit ist nicht verhandelbar">

`vue-i18n` lässt sich typisieren, indem du `createI18n` ein Schema als Generic übergibst. Das funktioniert und bricht in dem Moment, in dem Kataloge lazy geladen werden, weil das Schema Nachrichten beschreibt, die vielleicht noch nicht da sind. Wenn du das nicht pflegen willst, wähle eine Bibliothek, deren Typen aus dem Content generiert werden: Paraglide oder Intlayer. Der Beitrag [Fehlende Übersetzungen erkennen](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/detecting_missing_translations.md) vergleicht, was jede Bibliothek zur Build-Zeit abfängt.

- [Fehlende Übersetzungen erkennen](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/detecting_missing_translations.md)

</Accordion>
<Accordion header="Content umfasst mehr als UI-Labels">

Markdown-Seiten, Sätze mit einem `<RouterLink>` in der Mitte, Komponenten pro Locale. `vue-i18n` hat `<i18n-t>` für die Interpolation von Komponenten, was funktioniert, aber umständlich ist. Die Content-Nodes von Intlayer akzeptieren Markdown, HTML und verschachtelte Objekte direkt, was besser passt, wenn die App viel Content hat.

</Accordion>
<Accordion header="Übersetzungen werden durch KI erstellt">

Dann rechtfertigt kein Abnehmer mehr das zentrale JSON. Kolokalisierter Content plus eine CLI, die fehlende Locales auffüllt, ist der kürzere Weg. Der Befehl `fill` von Intlayer läuft mit deinem eigenen API-Schlüssel (OpenAI, Anthropic, Mistral, Gemini) und übersetzt nur neu, was sich geändert hat.

</Accordion>
</AccordionGroup>

## Nuxt i18n: was @nuxtjs/i18n ergänzt

`@nuxtjs/i18n` ist `vue-i18n` plus das, was eine Nuxt-Site drumherum braucht:

- Lokalisierte Routes: eine Routing-Strategie (`prefix`, `prefix_except_default`, `prefix_and_default` oder `no_prefix`) und Helfer wie `useLocalePath`, `useSwitchLocalePath` und `<NuxtLinkLocale>`.
- Spracherkennung aus dem Browser, gespeichert in einem Cookie.
- SEO-Tags: `useLocaleHead` gibt `hreflang`-Links, `og:locale` und `<html lang>` aus.
- Locale-Dateien, die pro Locale geladen werden statt alle beim Start.

Das allein rechtfertigt das Modul für eine Content-Site mit einer Handvoll Seiten. Es teilt die Grenze von `vue-i18n`: Ein Katalog deckt eine ganze Locale ab, ab etwa zehn Seiten trägt der SSR-Payload also die Texte jeder Route. Um ihn aufzuteilen, musst du Nachrichten pro Route von Hand verdrahten oder auf gescopten Content umsteigen.

Um die API von `@nuxtjs/i18n` zu behalten, während Intlayer den Content liefert, bildet der [Compat-Adapter `@intlayer/nuxt-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/nuxtjs-i18n.md) dessen Routing-Composables nach. Der [Nuxt-Leitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_nuxt.md) behandelt ein neues Setup.

- [Compat-Adapter `@intlayer/nuxt-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/nuxtjs-i18n.md)
- [Nuxt-Leitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_nuxt.md)

## Wo jede Bibliothek Schwächen hat

- **`vue-i18n`**: schwere Runtime, eigenes Plural-Format, Typen sind Opt-in und mit Lazy Loading fragil, standardmäßig kein Scoping pro Route, tote Schlüssel sammeln sich unbemerkt an. Wer in einer Vue-3-App `legacy: true` stehen lässt, behält die Kompatibilitätsschicht für Vue 2 und verliert die Typisierung von `useI18n()`.
- **`fluent-vue`**: schöne Nachrichtensyntax, keine Schlüsseltypen, und das Standard-Setup mit Vite bundelt jede Sprache in jede Seite.
- **`@tolgee/vue`**: keine Schlüsseltypen, und In-Context-Editing ist der Hauptgrund für die Wahl.
- **Paraglide**: generierte Dateien, die ins Repo committet werden, Regenerierung vor jedem Push, und die Locale wird bei jedem Nachrichtenaufruf aufgelöst statt aus einem reaktiven Store gelesen. Das Projekt ist im November 2026 zu General Translation gewechselt.
- **Intlayer**: verpflichtendes Build-Plugin, kleineres Ökosystem, die native Syntax ist kein ICU (ICU läuft über die Option `format` oder die Compat-Adapter), die Aufteilung pro Route ist vom Vue-Benchmark noch nicht bestätigt, und der Content ist konzeptbedingt über die Codebase verteilt, sodass der Export eines einzelnen JSON für einen Übersetzer Tooling braucht.

## Wie jede Option im Code aussieht

Dieselbe Komponente, eine Warenkorb-Zusammenfassung mit einem Titel und einem Plural, mit jedem Kandidaten geschrieben. Interessant ist nicht das Template, sondern wo der Content liegt und was `vue-tsc` darüber weiß.

<Tabs defaultTab="vue-i18n">
  <Tab label="vue-i18n" value="vue-i18n">

  <Tabs group="locale">
  <Tab value="en" label="Englisch">

```json fileName="src/locales/en.json"
{
  "cart": {
    "title": "Your cart",
    "items": "no item | one item | {count} items"
  }
}
```

  </Tab>
  <Tab value="fr" label="Französisch">

```json fileName="src/locales/fr.json"
{
  "cart": {
    "title": "Votre panier",
    "items": "aucun article | un article | {count} articles"
  }
}
```

  </Tab>
  <Tab value="es" label="Spanisch">

```json fileName="src/locales/es.json"
{
  "cart": {
    "title": "Tu carrito",
    "items": "ningún artículo | un artículo | {count} artículos"
  }
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useI18n } from "vue-i18n";

const props = defineProps<{ count: number }>();
const { t } = useI18n();
</script>

<template>
  <section>
    <h2>{{ t("cart.title") }}</h2>
    <p>{{ t("cart.items", { count: props.count }, props.count) }}</p>
  </section>
</template>
```

Durch Pipes getrennte Plurale sind das eigene Format von vue-i18n, kein ICU, und `{count}` ist eine benannte Interpolation. Templates können auch das globale `$t` aufrufen. `t` akzeptiert jeden String, es sei denn, du übergibst `createI18n` ein Message-Schema als Generic.

  </Tab>
  <Tab label="fluent-vue" value="fluent-vue">

  <Tabs group="locale">
  <Tab value="en" label="Englisch">

```ftl fileName="src/locales/en.ftl"
cart-title = Your cart
cart-items = { $count ->
    [one] { $count } item
   *[other] { $count } items
}
```

  </Tab>
  <Tab value="fr" label="Französisch">

```ftl fileName="src/locales/fr.ftl"
cart-title = Votre panier
cart-items = { $count ->
    [one] { $count } article
   *[other] { $count } articles
}
```

  </Tab>
  <Tab value="es" label="Spanisch">

```ftl fileName="src/locales/es.ftl"
cart-title = Tu carrito
cart-items = { $count ->
    [one] { $count } artículo
   *[other] { $count } artículos
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useFluent } from "fluent-vue";

const props = defineProps<{ count: number }>();
const { $t } = useFluent();
</script>

<template>
  <section>
    <h2>{{ $t("cart-title") }}</h2>
    <p>{{ $t("cart-items", { count: props.count }) }}</p>
  </section>
</template>
```

Die Syntax von Fluent kommt gut mit Pluralen und grammatischen Varianten zurecht. Message-IDs sind untypisierte Strings, und das Vite-Plugin bundelt jede Locale in jede Seite.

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

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { m } from "../paraglide/messages.js";

const props = defineProps<{ count: number }>();
</script>

<template>
  <section>
    <h2>{{ m.cart_title() }}</h2>
    <p>{{ m.cart_items({ count: props.count }) }}</p>
  </section>
</template>
```

Jede Nachricht ist eine generierte, typisierte Funktion, ein fehlender Schlüssel ist also ein Importfehler. Der Ordner `paraglide/` wird in dein Repo generiert und bei jeder Änderung neu erzeugt.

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

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const props = defineProps<{ count: number }>();
const { title, items } = useIntlayer("cart-summary");
</script>

<template>
  <section>
    <h2><title /></h2>
    <p>{{ items(props.count) }}</p>
  </section>
</template>
```

Alle Locales in einer Datei neben der Komponente. Die Typen werden beim Build generiert, sodass `title` automatisch vervollständigt wird und ein Tippfehler `vue-tsc` fehlschlagen lässt. `<title />` rendert einen Node, den der visuelle Editor ansteuern kann, `{{ items(props.count) }}` liefert den reinen String.

  </Tab>
</Tabs>

Du nutzt bereits `vue-i18n`? Der [Compat-Adapter `@intlayer/vue-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/vue-i18n.md) setzt auf Bundler-Ebene einen Alias für das Package, sodass `useI18n()`, `$t`, Pipe-Plurale und `v-t` weiter funktionieren, während Intlayer den Content liefert. Der [Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_vue-i18n_to_intlayer.md) beschreibt, wie du den Adapter danach ablöst, und es gibt einen [speziell für Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_nuxtjs_i18n_to_intlayer.md).

- [Compat-Adapter `@intlayer/vue-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/vue-i18n.md)
- [Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_vue-i18n_to_intlayer.md)
- [Migrationsleitfaden für Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_nuxtjs_i18n_to_intlayer.md)

## Bevor du dich festlegst

Eine Feature-Tabelle zeigt dir, was eine Bibliothek heute kann. Die folgenden Punkte zeigen dir, wie es sich mit ihr lebt.

**Prüfe die Aktivität im Repository.**

Commits, Reaktionszeit bei Issues und ob das letzte Minor-Release aus diesem Jahr stammt. Ein solides Design ohne Maintainer ist eine vorprogrammierte Migration.

![Tier-Liste der JavaScript-i18n-Bibliotheken](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**Frag, wer den Maintainer bezahlt und was verkauft wird.**

Mehrere Vue-i18n-Bibliotheken sind an ein Unternehmen gebunden, das Übersetzungsmanagement verkauft:

- `vue-i18n`: Crowdin ist GitHub-Sponsor seines Maintainers.
- `@tolgee/vue`: Die Bibliothek ist der Einstieg in Tolgees eigene Plattform.
- Paraglide: ist am 16. November 2026 zu General Translation gewechselt, und sein README empfiehlt inzwischen GT für die Übersetzung von Nachrichtendateien.

Maintainer brauchen Finanzierung, und die meiste Open Source überlebt durch Sponsoring. Trotzdem prägt es die Roadmap: Ein Unternehmen, das pro gehostetem oder verarbeitetem Wort abrechnet, hat wenig Grund, Übersetzung innerhalb deiner Toolchain kostenlos zu machen. Intlayer rechnet nicht pro Wort ab. `intlayer fill` ruft das Modell mit deinem eigenen Schlüssel auf, und das [selbst gehostete CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md) hat kein Limit für Seats, Wörter oder Projekte.

- [Selbst gehostetes CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md)

**Ist es bereit für KI-Agenten?**

Agenten tun sich mit i18n weiterhin schwer: Sie vergessen Locales, erfinden Schlüssel und mischen Nachrichtensyntaxen. Liefert die Bibliothek [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/agent_skills.md) oder einen [MCP-Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md) mit, damit der Agent Content auflisten, auffüllen und testen kann? Und ist das Laden von Content standardmäßig optimiert, oder muss jemand jedes Quartal Namespaces und Lazy Imports überprüfen?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/agent_skills.md)
- [MCP-Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md)

**Erkennung ungenutzten Contents.**

Kataloge wachsen nur. Der Build von Intlayer entfernt ungenutzte Felder und protokolliert sie (`build.purge`). Paraglide erreicht das durch seine Architektur, da eine nie aufgerufene Nachrichtenfunktion per Tree-Shaking entfernt wird. Bei allen anderen bleibt das Aufräumen an dir hängen.

**Developer Experience.**

Achte auf einen [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/lsp.md) oder eine [VS-Code-Erweiterung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md), die Übersetzungen beim Hovern anzeigt, eine [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md), um Content aufzufüllen und zu testen, einen [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md), der fest kodierte Strings extrahiert, und eine Möglichkeit für Nicht-Entwickler, Content ohne Pull Request zu bearbeiten ([visueller Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md) oder [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)).

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/lsp.md)
- [VS-Code-Erweiterung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md)
- [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md)
- [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md)
- [Visueller Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)
- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)

## Häufig gestellte Fragen

<FAQ>

<Question title="Ist vue-i18n 2027 noch die richtige Standardwahl?">

Für die meisten Vue-Apps ja. Das Ökosystem ist das größte, die Dokumentation ist gründlich, und die Kosten sind vorhersehbar: eine schwere Runtime, ein eigenes Plural-Format und Scoping pro Route, das du selbst aufbauen und verteidigen musst.

</Question>

<Question title="Welche vue-i18n-Version funktioniert mit Vue 3?">

Ab Version 9 wird Vue 3 unterstützt, Version 8 ist für Vue 2. Unter Vue 3 verwendest du die Composition API (`legacy: false`) und `useI18n()` in `<script setup>`.

</Question>

<Question title="Soll ich in Nuxt @nuxtjs/i18n verwenden oder vue-i18n von Hand anbinden?">

Verwende das Modul, es sei denn, dein Routing ist ungewöhnlich oder deine App hat nur wenige Seiten. Von Hand anbinden heißt, Locale-Routes, Middleware, `hreflang` und die Sitemap selbst nachzubauen, und das ist kniffliger, als es aussieht.

</Question>

<Question title="Brauche ich eine compilerbasierte Bibliothek?">

Nur wenn Bundle-Größe, SSR-Payload, generierte Typen oder die Prüfung fehlender Schlüssel zur Build-Zeit echte Anforderungen sind. Der Beitrag [Compiler vs. deklaratives i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/compiler_vs_declarative_i18n.md) erklärt, was Compiler dir bringen und wo sie danebenliegen können.

- [Compiler vs. deklaratives i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/compiler_vs_declarative_i18n.md)

</Question>

<Question title="Beeinflusst die Wahl der Bibliothek das SEO?">

Indirekt. Für Crawler zählen Routing, `hreflang`, `<html lang>` und ob der Text im serverseitig gerenderten HTML steht. Siehe den [hreflang-Leitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/hreflang_guide_multilingual_seo.md).

- [hreflang-Leitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## Weiterführende Links

- [Vue-i18n-Benchmark: Bundle-Größe, Leakage und Timings beim Sprachwechsel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/vue.md)
- [vue-i18n vs Intlayer, Feature für Feature](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/vue-i18n_vs_intlayer.md)
- [Ist vue-i18n veraltet?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/is_vue-i18n_outdated.md)
- [Die Geschichte von i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/history_of_i18n.md)
- [Compiler vs. deklaratives i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/compiler_vs_declarative_i18n.md)
- [i18n pro Komponente vs. zentralisiert](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/per-component_vs_centralized_i18n.md)
- [i18n in einer Vite + Vue App einrichten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_vite+vue.md)
- [Nuxt-App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_nuxt.md)

Derselbe Leitfaden für

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/how_to_pick_react_i18n_library.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/how_to_pick_solid_i18n_library.md)
