---
createdAt: 2026-12-17
updatedAt: 2026-12-31
priority: 8
title: "A/B-Testing: Content-Experimente mit Feature Flags"
description: "Führen Sie A/B-Tests für Ihren Content mit Intlayer durch: Deklarieren Sie ein Experiment in intlayer.config.ts und liefern Sie pro Arm eine Dictionary-Variante in React, Next.js, Vue, Svelte, Solid, Preact, Angular, Lit oder Vanilla JS aus, ohne Flackern oder Hydration-Mismatch."
keywords:
  - A/B Testing
  - Experiments
  - Split Testing
  - Feature Flags
  - Progressive Rollout
  - Content Variants
  - useFlag
  - React
  - Next.js
  - Vue
  - Svelte
  - Intlayer
slugs:
  - doc
  - concept
  - ab-testing
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`experiment` einer Regel ist standardmäßig der Schlüssel ihres Experiments; Ergebnisse zählen jeden Besucher einmal"
author: aymericzip
---

# A/B-Testing mit Intlayer

Bei Intlayer ist ein Experiment eine Regel eines [Feature Flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/feature_flags.md): Das Flag teilt Ihre Besucher auf Arme auf, und jeder Arm kann seine eigene Variante eines Dictionarys ausliefern. Ihre Komponenten lesen ihren Content wie gewohnt.

> A/B-Tests sind in der Preview: Ihre API kann sich noch ändern.

## Inhaltsverzeichnis

<TOC />

## So funktioniert es

<AccordionGroup>
<Accordion header="Im Browser zugewiesen, ohne Request">

Jeder Besucher erhält eine anonyme ID, die im Cookie `INTLAYER_VISITOR` gespeichert wird. Der Arm wird aus dieser ID und dem Namen des Experiments berechnet: kein Serveraufruf, kein Speicher pro Experiment und bei jedem Besuch derselbe Arm. Analytics sendet diese ID mit Expositionen und Zielen, sodass jeder Besucher nur einmal zählt. Das Backend speichert nur ihren SHA-256-Hash.

</Accordion>
<Accordion header="Typisiert und übersetzt">

Arme sind Werte eines typisierten Flags, ein falsch geschriebener Arm fällt also beim Type-Checking Ihres Codes auf, und die Prüfung der Konfiguration meldet einen Regelwert, der in `values` fehlt. Jeder Arm kann eine Dictionary-Variante sein, die wie Ihr übriger Content in jede Locale übersetzt ist.

</Accordion>
<Accordion header="Kostenlos, wenn ungenutzt">

Ein Projekt ohne Experimente bündelt nichts von diesem Code. Ein Experiment fügt etwa 2 KB gzip hinzu.

</Accordion>
</AccordionGroup>

## Einrichtung

<Steps>
<Step number={1} title="Das Experiment deklarieren">

Deklarieren Sie ein String-Flag, dessen Werte Ihre Arme sind, und dann ein Experiment darauf. `dictionaries` und `database` listen die Dictionarys und Tabellen auf, deren Variante dem Flag folgt.

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... weitere Konfigurationseinstellungen
  flags: {
    "cta-copy": {
      type: "string",
      values: ["default", "urgent"],
      default: "default",
    },
  },
  experiments: {
    "cta-copy": {
      flag: "cta-copy",
      dictionaries: ["cta"], // Dictionarys, die dem Flag folgen
      database: ["blog"], // Datenbanktabellen, die dem Flag folgen
      rules: [
        {
          kind: "experiment",
          arms: [{ value: "default" }, { value: "urgent" }],
        },
      ],
    },
  },
};

export default config;
```

Der erste Arm ist die Kontrolle. Ohne `weight` teilen sich die Arme die Besucher gleichmäßig.

Die Ergebnisse erscheinen unter dem Schlüssel des Experiments (`cta-copy`). Setzen Sie `experiment` in der Regel, um einen anderen Namen zu verwenden, etwa um dieselbe Aufteilung auf mehrere Flags anzuwenden.

</Step>
<Step number={2} title="Eine Variante pro Arm schreiben">

Der Standardeintrag liefert den Arm `"default"` aus. Jeder andere Arm liest die Variante, die wie sein Wert heißt.

```ts fileName="cta.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  content: {
    label: t({
      de: "Kostenlos testen",
      en: "Start your free trial",
      fr: "Commencez votre essai gratuit",
    }),
  },
} satisfies Dictionary;
```

```ts fileName="cta.urgent.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  variant: "urgent",
  content: {
    label: t({
      de: "Nur noch 3 Plätze frei, jetzt starten",
      en: "Only 3 spots left, start now",
      fr: "Plus que 3 places, commencez",
    }),
  },
} satisfies Dictionary;
```

Wie Varianten deklariert werden, lesen Sie unter [Varianten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/index.md).

Die in `database` aufgeführten Tabellen funktionieren genauso: `db.<table>.get()` und `list()` geben die Variante des Datensatzes zurück, die wie der Arm heißt, oder bei `"default"` den Basisdatensatz. Eine beim Aufruf übergebene `variant` hat immer Vorrang.

</Step>
<Step number={3} title="Den Content lesen">

In Ihren Komponenten ändert sich nichts: Jeder Besucher erhält die Variante seines Arms.

<Tabs group="framework">
  <Tab label="React" value="react">

```tsx fileName="src/Cta.tsx"
import { useIntlayer } from "react-intlayer";

export const Cta = () => {
  const { label } = useIntlayer("cta");

  return <button>{label}</button>;
};
```

  </Tab>
  <Tab label="Vue" value="vue">

```vue fileName="src/Cta.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { label } = useIntlayer("cta");
</script>

<template>
  <button>{{ label }}</button>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

```svelte fileName="src/Cta.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const cta = useIntlayer("cta");
</script>

<button>{$cta.label}</button>
```

  </Tab>
</Tabs>

Dasselbe gilt für jedes Framework-Package, einschließlich Next.js, Solid, Preact, Angular, Lit und Vanilla JS.

</Step>
</Steps>

## Code statt Content testen

Wenn die Arme Verhalten statt Text ändern, lassen Sie `dictionaries` weg und lesen das Flag:

```tsx fileName="src/Pricing.tsx"
import { useFlag } from "react-intlayer/flags";

export const Pricing = () => {
  const layout = useFlag("pricing-layout"); // "grid" | "list"

  return layout === "list" ? <PricingList /> : <PricingGrid />;
};
```

Siehe [Flags lesen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/feature_flags.md#flags-lesen) für alle Frameworks.

## Auswählen, wer teilnimmt

| Feld         | Wirkung                                                                                                              |
| ------------ | -------------------------------------------------------------------------------------------------------------------- |
| `allocation` | Prozentsatz der Besucher, die teilnehmen (standardmäßig 100). Die übrigen erhalten den Wert der Umgebung.            |
| `arms`       | Die zu vergleichenden Werte, jeweils mit optionalem `weight`. `[{ weight: 1 }, { weight: 3 }]` verteilt 25 % / 75 %. |
| `when`       | Beschränkt das Experiment auf bestimmte `locales`, `countries`, `urlPatterns` oder `devices`.                        |

Diese Felder gehören zu einer Regel vom Typ `experiment` in den `rules` des Experiments:

```ts fileName="intlayer.config.ts"
{
  kind: "experiment",
  allocation: 20, // 20 % der mobilen Besucher in Frankreich
  when: { countries: ["FR"], devices: ["mobile"] },
  arms: [{ value: "grid" }, { value: "list" }],
}
```

Regeln gelten der Reihe nach: Eine davor stehende `target`- oder `rollout`-Regel nimmt ihre Besucher aus dem Test. Alle Regeln finden Sie unter [Targeting und Experimente](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/feature_flags.md#targeting-und-experimente).

## Jeden Arm prüfen

Erzwingen Sie einen Arm über die URL. Er bleibt für den Rest des Besuchs erzwungen:

```
https://example.com/?intlayer_force=cta-copy:urgent
```

Mehrere Flags werden durch ein Komma getrennt: `?intlayer_force=cta-copy:urgent,new-checkout:true`.

Die [Intlayer-Browser-Erweiterung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/chrome_extension.md#a/b-tests) listet die Arme Ihrer Experimente auf und erzwingt einen davon mit einem Klick.

## Ergebnisse messen

Mit [Intlayer Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/analytics.md) erfasst jeder Seitenaufruf den Arm, der dem Besucher ausgeliefert wurde. Rufen Sie `track()` dort auf, wo der Besucher das Ziel erreicht:

```tsx fileName="src/Cta.tsx"
import { useIntlayer } from "react-intlayer";
import { useTracker } from "react-intlayer/analytics";

export const Cta = () => {
  const { label } = useIntlayer("cta");
  const { track } = useTracker();

  return <button onClick={() => track("cta_click")}>{label}</button>;
};
```

Die Ergebnisse zählen Besucher, keine Seitenaufrufe: Ein Besucher, der fünf Seiten sieht oder zweimal klickt, zählt einmal. Ein Ziel zählt für jedes Experiment, in das der Besucher vor dem Erreichen eingetreten ist, auf jeder Seite. Erzwungene Arme und Besucher außerhalb des Experiments werden ausgelassen. Die Ergebnisse erscheinen auf der Experimentseite im Dashboard.

<StudioView page="experiments" />

Um ein anderes Analytics-Tool zu nutzen, lesen Sie den Arm mit `getFlagDecision` und senden ihn mit Ihren Events:

```ts
import { getFlagDecision } from "@intlayer/core/flags";

getFlagDecision("cta-copy");
// { value: "urgent", ruleIndex: 0, experiment: "cta-copy", isControl: false }
```

Ein Besucher außerhalb des Experiments hat kein Feld `experiment`, ein erzwungener Arm hat `isForced: true`: Lassen Sie beide aus Ihren Ergebnissen heraus.

## Ein laufendes Experiment ändern

Ein Besucher behält seinen Arm, solange das Experiment seinen Namen, seine Arme und deren Gewichte behält.

- **`allocation` erhöhen** behält die Besucher, die bereits im Experiment sind, und fügt neue hinzu.
- **Die Gewichte ändern** verschiebt einige Besucher in einen anderen Arm.
- **`experiment` umbenennen** lost alle Arme neu aus: Tun Sie das nur, um von vorn zu beginnen.
- **Zwei Flags mit demselben `experiment`-Namen** und denselben Armen ordnen einen Besucher bei beiden demselben Arm zu. Nutzen Sie das, um eine Änderung zu testen, die mehrere Flags umfasst.

In `intlayer.config.ts` deklarierte Experimente ändern sich mit einem Rebuild. Aus dem Dashboard gestartete Experimente erreichen Ihre App über [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/live-sync.md) ohne Rebuild, und der nächste `intlayer build` mit Zugriffsschlüssel übernimmt sie.

Um wieder bei null zu beginnen, kann ein Projekt-Admin unten im Tab **Einrichtung** auf **Daten löschen** klicken. Das löscht die Teilnehmer und Conversions in jeder Umgebung, in der der Schlüssel des Experiments verwendet wird, und kann nicht rückgängig gemacht werden.

## Ein Experiment beenden

1. Setzen Sie den `default` des Flags auf den Gewinnerwert (ein in Studio oder `flags.json` gesetzter Wert überschreibt ihn: Passen Sie ihn dort ebenfalls an). Jeder Besucher außerhalb des Tests erhält ihn.
2. Entfernen Sie das Experiment aus `experiments`. Jetzt erhält jeder Besucher den Gewinner.
3. Verschieben Sie nach dem Deployment den Gewinner-Content in den Standardeintrag des Dictionarys, löschen Sie die anderen Varianten und entfernen Sie dann das Flag.

## Serverseitiges Rendering

Der Server kennt den Besucher noch nicht. Er rendert den Wert der Umgebung, der Browser hydriert mit derselben Ausgabe, und der Arm des Besuchers greift direkt nach der Hydration. Eine Single-Page-App zeigt ab dem ersten Rendern den richtigen Arm.

Um den Arm des Besuchers auf dem Server zu lesen (`getFlag`, Server Components), teilen Sie Intlayer mit, wer den Request gesendet hat. Client Components rendern bis zur Hydration weiterhin den Wert der Umgebung. Siehe [Serverseitiges Rendering](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/feature_flags.md#serverseitiges-rendering).

## FAQ

<FAQ>

<Question title="Sieht ein Besucher die Kontrolle vor seinem Arm?">

In einer Single-Page-App nicht: Der Arm ist vor dem ersten Rendern bekannt. Beim serverseitigen Rendering rendern Client Components bis zur Hydration den Wert der Umgebung. Serverseitige Lesezugriffe erhalten den Arm des Besuchers, sobald Sie den Besucher mit `setFlagContextResolver` angeben.

</Question>
<Question title="Was passiert, wenn Cookies gelöscht werden?">

Der Besucher erhält eine neue ID und kann daher in einem anderen Arm landen. Dasselbe gilt bei verschiedenen Browsern und Geräten.

</Question>
<Question title="Kann ich mehrere Experimente gleichzeitig durchführen?">

Ja. Jedes Experiment teilt die Besucher unabhängig auf. Der Arm in einem Experiment sagt also nichts über den Arm in einem anderen aus.

</Question>
<Question title="Kann ich ein Experiment in Studio starten oder stoppen?">

Ja, auf der Seite **A/B-Tests** im Dashboard. Ihre App erhält die Änderung über [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/live-sync.md) (`intlayer live`), ohne Rebuild. Ein Experiment aus dem Dashboard wird vor den Regeln aus `intlayer.config.ts` angewendet. Ohne `intlayer live` übernimmt der nächste `intlayer build` mit Zugriffsschlüssel die Änderung.

</Question>
<Question title="Kann ein Ziel eine Seite statt eines Klicks sein?">

Ja. Wählen Sie im Dashboard ein Ziel vom Typ **page** und geben Sie den Pfad an, etwa `/thank-you` oder `/checkout/*`. Jeder Aufruf einer passenden Seite zählt für den Arm des Besuchers, ohne `track()`-Aufruf.

</Question>
<Question title="Wie messe ich ein Ziel?">

Rufen Sie `track("goal")` aus `useTracker()` auf. Intlayer zählt es für den Arm jedes laufenden Experiments, an dem der Besucher teilnimmt. Siehe [Ziele erfassen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/analytics.md#ziele-erfassen).

</Question>

</FAQ>
