---
createdAt: 2026-12-16
updatedAt: 2026-12-20
priority: 8
title: "Feature Flags: typisierte Flags, die Sie in Studio umschalten, ohne Rebuild"
description: "Deklarieren Sie boolesche und typisierte String-Feature-Flags in intlayer.config.ts, lesen Sie sie mit useFlag in React, Next.js, Vue, Svelte, Solid, Preact, Angular, Lit oder Vanilla JS und schalten Sie sie ohne Rebuild in Intlayer Studio um."
keywords:
  - Feature Flags
  - Feature Toggles
  - useFlag
  - Kill Switch
  - A/B Testing
  - Progressive Rollout
  - Live Content
  - Studio
  - React
  - Next.js
  - Vue
  - Svelte
  - Angular
  - Intlayer
slugs:
  - doc
  - concept
  - feature-flags
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`experiment` einer Regel ist standardmäßig der Schlüssel ihres Experiments; `intlayer build` übernimmt mit Zugriffsschlüssel die Werte und Regeln des CMS"
  - version: 10.0.0
    date: 2026-12-17
    changes: "`experiments` hinzugefügt: Targeting-Regeln, schrittweise Rollouts und A/B-Tests auf einem Flag sowie die Dictionarys und Tabellen, deren Variante ihm folgt"
  - version: 10.0.0
    date: 2026-12-17
    changes: "useFlag für Next.js, Vue, Svelte, Solid, Preact, Angular, Lit und Vanilla JS hinzugefügt; Werte werden in ein JS-Modul geschrieben; flags.json enthält nur die Werte, die Sie setzen"
  - version: 10.0.0
    date: 2026-12-16
    changes: "Erster Verlauf"
author: aymericzip
---

# Intlayer Feature Flags

Mit Feature Flags schalten Sie ein Feature ein oder aus oder wählen eine Variante, ohne Ihren Code zu ändern. Sie deklarieren jedes Flag in `intlayer.config.ts`, lesen es mit `useFlag` und schalten es in [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md) um. Laufende Apps erhalten den neuen Wert innerhalb weniger Sekunden über [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/live-sync.md).

> Feature Flags sind eine Vorschau: Ihre API kann sich noch ändern.

## Inhaltsverzeichnis

<TOC />

## Warum Intlayer Feature Flags verwenden?

<AccordionGroup>
<Accordion header="Typisiert aus Ihrer Konfiguration">

Ein boolesches Flag liefert einen `boolean`. Ein String-Flag liefert die Union seiner deklarierten Werte, sodass `useFlag("pricing-layout")` den Typ `"grid" | "list"` hat. Ein falsch geschriebener Key oder Wert schlägt zur Compile-Zeit fehl.

</Accordion>
<Accordion header="Ohne Rebuild umgeschaltet">

Ändern Sie einen Wert in Studio, und jede mit `intlayer live` laufende App übernimmt ihn innerhalb weniger Sekunden. Nutzen Sie das, um ein Feature auszurollen oder ein defektes in der Produktion abzuschalten.

</Accordion>
<Accordion header="Funktioniert ohne Studio">

Die Werte liegen in einer JSON-Datei Ihres Projekts. Ohne Zugriffsschlüssel bearbeiten Sie diese Datei, und Ihre App liest sie. Studio ergänzt nur die Bearbeitung aus der Ferne und Live-Updates.

</Accordion>
</AccordionGroup>

## Einrichtung

<Steps>
<Step number={1} title="Flags deklarieren">

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... other configuration settings
  flags: {
    "new-checkout": { type: "boolean", default: false },
    "pricing-layout": {
      type: "string",
      values: ["grid", "list"],
      default: "grid",
      description: "Layout of the pricing page",
    },
  },
};

export default config;
```

Starten Sie Ihren Dev-Server neu oder führen Sie `npx intlayer build` aus. Intlayer generiert die Flag-Typen und legt eine leere `.intlayer/flag/flags.json` an, in der Sie einen Wert lokal überschreiben können.

</Step>
<Step number={2} title="Ein Flag lesen">

<Tabs group="framework">
  <Tab label="React" value="react">

```tsx fileName="src/Checkout.tsx"
import { useFlag } from "react-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return isNewCheckout ? <NewCheckout /> : <LegacyCheckout />;
};
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

```tsx fileName="src/app/checkout/page.tsx"
import { getFlag } from "next-intlayer/flags";

// Server component: read the value once per render
const CheckoutPage = () =>
  getFlag("new-checkout") ? <NewCheckout /> : <LegacyCheckout />;

export default CheckoutPage;
```

```tsx fileName="src/components/CheckoutButton.tsx"
"use client";

import { useFlag } from "next-intlayer/flags";

export const CheckoutButton = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return <button>{isNewCheckout ? "Pay now" : "Checkout"}</button>;
};
```

  </Tab>
  <Tab label="Vue" value="vue">

```vue fileName="src/components/Checkout.vue"
<script setup lang="ts">
import { useFlag } from "vue-intlayer/flags";

const isNewCheckout = useFlag("new-checkout"); // Ref<boolean>
</script>

<template>
  <NewCheckout v-if="isNewCheckout" />
  <LegacyCheckout v-else />
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

```svelte fileName="src/lib/Checkout.svelte"
<script lang="ts">
  import { useFlag } from "svelte-intlayer/flags";

  const isNewCheckout = useFlag("new-checkout"); // store of a boolean
</script>

{#if $isNewCheckout}
  <NewCheckout />
{:else}
  <LegacyCheckout />
{/if}
```

  </Tab>
  <Tab label="Solid" value="solid">

```tsx fileName="src/Checkout.tsx"
import { Show } from "solid-js";
import { useFlag } from "solid-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // Accessor<boolean>

  return (
    <Show when={isNewCheckout()} fallback={<LegacyCheckout />}>
      <NewCheckout />
    </Show>
  );
};
```

  </Tab>
  <Tab label="Preact" value="preact">

```tsx fileName="src/Checkout.tsx"
import { useFlag } from "preact-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return isNewCheckout ? <NewCheckout /> : <LegacyCheckout />;
};
```

  </Tab>
  <Tab label="Angular" value="angular">

```ts fileName="src/app/checkout.component.ts"
import { Component } from "@angular/core";
import { useFlag } from "angular-intlayer/flags";

@Component({
  selector: "app-checkout",
  template: `
    @if (isNewCheckout()) {
      <p>New checkout</p>
    } @else {
      <p>Legacy checkout</p>
    }
  `,
})
export class CheckoutComponent {
  isNewCheckout = useFlag("new-checkout"); // Signal<boolean>
}
```

Rufen Sie `useFlag` in einem Injection-Kontext auf: in einem Field-Initializer oder im Constructor.

  </Tab>
  <Tab label="Lit" value="lit">

```ts fileName="src/checkout-page.ts"
import { LitElement, html } from "lit";
import { customElement } from "lit/decorators.js";
import { useFlag } from "lit-intlayer/flags";

@customElement("checkout-page")
export class CheckoutPage extends LitElement {
  private newCheckout = useFlag(this, "new-checkout"); // .value: boolean

  render() {
    return this.newCheckout.value
      ? html`<new-checkout></new-checkout>`
      : html`<legacy-checkout></legacy-checkout>`;
  }
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

```ts fileName="src/main.ts"
import { useFlag } from "vanilla-intlayer/flags";

const newCheckout = useFlag("new-checkout");
const checkout = document.querySelector("#checkout");

const render = (isNewCheckout: boolean) => {
  checkout?.classList.toggle("checkout--new", isNewCheckout);
};

render(newCheckout.value);
newCheckout.subscribe(render);
```

  </Tab>
  <Tab label="Astro" value="astro">

```astro fileName="src/pages/checkout.astro"
---
import { getFlag } from "intlayer/flags";

const isNewCheckout = getFlag("new-checkout"); // boolean
---

{isNewCheckout ? <NewCheckout /> : <LegacyCheckout />}
```

Verwenden Sie in einer Island das `useFlag` des jeweiligen Frameworks.

  </Tab>
</Tabs>

Komponenten, die `useFlag` verwenden, rendern erneut, wenn sich der Wert ändert.

</Step>
<Step number={3} title="Flags ans Studio pushen">

Erstellen Sie einen Zugriffsschlüssel in [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) (neue Schlüssel können standardmäßig Flags lesen und schreiben), fügen Sie ihn Ihrer `.env` hinzu und pushen Sie dann die Konfiguration:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

```bash packageManager="npm"
npx intlayer config push
```

```bash packageManager="pnpm"
pnpm intlayer config push
```

```bash packageManager="yarn"
yarn intlayer config push
```

```bash packageManager="bun"
bun intlayer config push
```

Die Flags erscheinen mit ihrem Standardwert auf der Seite **Feature flags** von Studio. Jede Studio-Umgebung hat ihre eigenen Werte.

</Step>
<Step number={4} title="Änderungen live anwenden">

Aktivieren Sie Live Content und starten Sie Ihre App dann neben `intlayer live`:

```ts fileName="intlayer.config.ts"
const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
  // ... flags
};
```

```json5 fileName="package.json"
{
  "scripts": {
    "dev": "npx intlayer live 5173:5174 --with 'vite dev --port 5174 --strictPort'",
    "start": "npx intlayer live 3000:4143 --with 'vite preview --port 4143 --strictPort'",
  },
}
```

Schalten Sie ein Flag in Studio um: Die Seite aktualisiert sich ohne Neuladen.

`intlayer live 3000:4143` liefert Ihre App auf Port `3000` und die Live-Routen unter `/_intlayer` aus. Siehe [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/live-sync.md) für Next.js und andere Server.

</Step>
</Steps>

## Flags deklarieren

Jeder Key von `flags` ist ein Flag. Keys bestehen aus Buchstaben, Ziffern, `.`, `_` und `-`, bis zu 100 Zeichen.

| Feld          | Typ                     | Beschreibung                                                                                            |
| ------------- | ----------------------- | ------------------------------------------------------------------------------------------------------- |
| `type`        | `"boolean" \| "string"` | Erforderlich.                                                                                           |
| `values`      | `string[]`              | Erforderlich für ein `string`-Flag: die Werte, die es annehmen kann, mindestens einer, keine Duplikate. |
| `default`     | `boolean \| string`     | Wert, der gilt, bis jemand ihn ändert. Standardmäßig `false` oder der erste Eintrag von `values`.       |
| `description` | `string`                | Wird in Studio angezeigt.                                                                               |

Ein String-Flag akzeptiert nur seine deklarierten Werte: Freitext wird nicht unterstützt, sodass jeder Wert, den Ihr Code behandelt, im Voraus bekannt ist.

## Flags lesen

Außerhalb einer Komponente (Server Components, Loader, Middleware, API-Routen, Astro-Seiten, Node-Skripte) lesen Sie den aktuellen Wert mit `getFlag`:

```ts
import { getFlag, getFlags, subscribeFlags } from "intlayer/flags";

const layout = getFlag("pricing-layout"); // "grid" | "list"

const unsubscribe = subscribeFlags((flags) => {
  console.log(flags["pricing-layout"]);
});
```

Jedes Framework-Paket exportiert `getFlag`, `getFlags` und `subscribeFlags` erneut. `subscribeFlags` ruft Sie bei jeder Änderung zurück.

## Targeting und Experimente

Standardmäßig erhält jeder Besucher den Wert der Umgebung. `experiments` liefern manchen Besuchern einen anderen Wert aus und können den Content auswählen, der dem Flag folgt. Ein Flag deklariert nur seine Werte: Alles andere steht in seinen Experimenten.

```ts fileName="intlayer.config.ts"
flags: {
  "new-checkout": { type: "boolean", default: false },
  "pricing-layout": { type: "string", values: ["grid", "list"], default: "grid" },
},
experiments: {
  "new-checkout": {
    flag: "new-checkout",
    rules: [
      // Alle französischsprachigen Besucher
      { kind: "target", when: { locales: ["fr"] }, value: true },
      // Dann 10 % der mobilen Besucher
      { kind: "rollout", percentage: 10, value: true, when: { devices: ["mobile"] } },
    ],
  },
  "pricing-layout": {
    flag: "pricing-layout",
    rules: [
      {
        kind: "experiment",
        allocation: 20, // 20 % der Besucher nehmen teil
        arms: [{ value: "grid" }, { value: "list", weight: 1 }],
      },
    ],
  },
},
```

| Feld           | Beschreibung                                                                                                     |
| -------------- | ---------------------------------------------------------------------------------------------------------------- |
| `flag`         | Erforderlich. Key des Flags, das das Experiment ausliefert.                                                      |
| `rules`        | Regeln, die entscheiden, welcher Besucher welchen Wert erhält.                                                   |
| `dictionaries` | Dictionarys, deren Variante dem Flag folgt. Siehe [Flags, die Content auswählen](#flags,-die-content-auswahlen). |
| `database`     | Datenbanktabellen, deren Variante dem Flag folgt.                                                                |
| `description`  | Zweck des Experiments.                                                                                           |

Intlayer liest die Regeln der Reihe nach, die des ersten Experiments eines Flags vor denen des nächsten. Die erste zutreffende Regel entscheidet, und ein Besucher, auf den keine Regel zutrifft, erhält den Wert der Umgebung.

| Regel        | Gilt für                                                                                                                                           |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `target`     | Alle Besucher, auf die `when` zutrifft.                                                                                                            |
| `rollout`    | `percentage` % der Besucher, auf die `when` zutrifft. Wird der Prozentsatz erhöht, bleiben bereits einbezogene Besucher dabei.                     |
| `experiment` | `allocation` % der Besucher, auf die `when` zutrifft (standardmäßig alle), nach `weight` auf die `arms` verteilt. Der erste Arm ist die Kontrolle. |

`when` grenzt eine Regel auf eine Zielgruppe ein. Jedes gesetzte Feld muss zutreffen:

| Feld          | Trifft zu auf                                                         |
| ------------- | --------------------------------------------------------------------- |
| `locales`     | Die Locale des Besuchers. `"fr"` trifft auch auf `"fr-CA"` zu.        |
| `countries`   | Das Land des Besuchers (ISO-Code), sofern Ihr Server es bereitstellt. |
| `urlPatterns` | Der Pathname der Seite. `*` steht für beliebige Zeichen: `"/blog/*"`. |
| `devices`     | `"mobile"`, `"tablet"` oder `"desktop"`.                              |

Ein Besucher behält bei jedem Besuch denselben Wert. Intlayer speichert eine anonyme ID im Cookie `INTLAYER_VISITOR` und leitet den Wert daraus ab: kein Request und kein Speicher pro Flag. Rollouts und Experimente brauchen diese ID, daher wendet ein Lesezugriff ohne Besucher (ein Build, ein Skript) nur `target`-Regeln an.

Um einen Wert zu prüfen, erzwingen Sie ihn über die URL. Er bleibt für den Rest des Besuchs erzwungen:

```
https://example.com/?intlayer_force=pricing-layout:list,new-checkout:true
```

`useFlag` und `getFlag` geben den Wert zurück, der dem Besucher ausgeliefert wird. `getFlagDecision` verrät zusätzlich, welche Regel oder welches Experiment ihn gewählt hat:

```ts
import { getFlagDecision } from "@intlayer/core/flags";

getFlagDecision("pricing-layout");
// { value: "list", ruleIndex: 0, experiment: "pricing-layout", isControl: false }
```

Einen A/B-Test Schritt für Schritt, von der Deklaration bis zu den Ergebnissen, finden Sie unter [A/B-Testing](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/ab_testing.md).

> Im Studio gesetzte Regeln gelten vor denen aus `intlayer.config.ts`. Sie erreichen Ihre App über `intlayer live` oder mit dem nächsten `intlayer build`, der einen Zugriffsschlüssel hat.

## Flags, die Content auswählen

Ein Experiment kann ein Dictionary seinem Flag folgen lassen. Ihre Komponenten lesen das Dictionary wie gewohnt: Sie lesen nie das Flag.

```ts fileName="intlayer.config.ts"
flags: {
  "cta-copy": { type: "string", values: ["default", "urgent"], default: "default" },
},
experiments: {
  "cta-copy": {
    flag: "cta-copy",
    dictionaries: ["cta"],
    rules: [
      {
        kind: "experiment",
        arms: [{ value: "default" }, { value: "urgent" }],
      },
    ],
  },
},
```

```ts fileName="cta.urgent.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  variant: "urgent",
  content: {
    label: t({
      de: "Nur noch 3 Plätze frei",
      en: "Only 3 spots left",
      fr: "Plus que 3 places",
    }),
  },
} satisfies Dictionary;
```

```tsx fileName="Cta.tsx"
const { label } = useIntlayer("cta"); // die Variante des Arms des Besuchers
```

- Ein String-Flag liefert die Variante aus, die wie sein Wert heißt. `"default"` liefert den Standardeintrag aus, ein Flag, das Content auswählt, muss also `"default"` unter seinen `values` deklarieren.
- Ein Boolean-Flag liefert bei `true` die Variante aus, die wie das Flag heißt, bei `false` den Standardeintrag.
- Deklariert das Dictionary eine Variante nicht, wird auf die Variante des Providers und dann auf den Standardeintrag zurückgegriffen.
- Eine beim Aufruf übergebene Variante (`useIntlayer("cta", { variant: "urgent" })`) hat immer Vorrang.
- Ein Dictionary kann nur einem Flag folgen.
- `intlayer build` warnt, wenn einem Dictionary die Variante eines Werts seines Flags fehlt: Besucher mit diesem Wert würden den Standardeintrag sehen.

### Serverseitiges Rendering

Der Server kennt den Besucher noch nicht: Er rendert den Wert, den ein Besucher ohne ID erhält, und der Browser hydriert mit derselben Ausgabe. Der Wert des Besuchers greift direkt nach der Hydration. Eine Single-Page-App zeigt ihn ab dem ersten Rendern.

Um den Wert des Besuchers auf dem Server zu rendern, teilen Sie Intlayer mit, wer der Besucher des Requests ist:

```ts
import { setFlagContextResolver } from "@intlayer/core/flags";

setFlagContextResolver(() => ({
  visitorId: readCookie("INTLAYER_VISITOR"),
  country: readHeader("cf-ipcountry"),
}));
```

Ihre App zahlt für diese Funktionen nur, wenn sie sie nutzt: Ein Projekt ohne `experiments` bündelt nichts von diesem Code.

## Woher die Werte kommen

Intlayer wählt den ersten gültigen Wert in dieser Reihenfolge:

1. Der Studio-Wert der Umgebung, solange `intlayer live` mit einem Zugriffsschlüssel läuft, oder wie ihn `intlayer build` mit einem Zugriffsschlüssel abruft.
2. `.intlayer/flag/flags.json`, die Sie von Hand bearbeiten können.
3. Der `default` der Deklaration.

`flags.json` enthält nur die Werte, die Sie setzen. Intlayer schreibt nie einen Wert hinein, daher gilt ein in `intlayer.config.ts` geänderter `default` für jedes Flag, das die Datei nicht setzt. Entfernen Sie einen Key aus der Datei, um zum Standardwert zurückzukehren:

```json fileName=".intlayer/flag/flags.json"
{
  "pricing-layout": "list"
}
```

Ohne Zugriffsschlüssel liest `intlayer build` nur die Datei und die Standardwerte. Mit einem Schlüssel ruft er auch die in Studio gesetzten Werte und Regeln ab und schreibt sie in den Build, nie in `flags.json`. Ein Wert, der nicht zu seiner Deklaration passt (ein Tippfehler im JSON, ein entfernter String-Wert), wird mit einer Warnung im Terminal ignoriert, und der Standardwert gilt. Die Datei selbst bleibt so, wie Sie sie geschrieben haben.

Committen Sie `flags.json`, wenn Ihr Team dieselben lokalen Werte teilen soll, oder ignorieren Sie sie, damit jeder Entwickler seine eigenen behält. `npx intlayer build --clean` behält sie bei.

## In der Produktion

Zur Build-Zeit schreibt Intlayer die Werte in `.intlayer/main/flags.mjs`, ein einfaches JavaScript-Modul, das in Ihre App gebündelt wird. `flags.json` wird nie importiert, und die deployte App braucht den Ordner `.intlayer` nicht.

> Lassen Sie `.intlayer` unverändert, bis Ihre App gebaut ist: Der Bundler löst die Flags darüber auf. Löschen Sie ihn nicht und schließen Sie ihn zwischen `intlayer build` und dem Build Ihrer App nicht aus dem Build-Kontext aus (`.dockerignore`, CI-Cache).

Eine gebündelte App behält die Werte ihres Builds. Um Flags ohne Rebuild umzuschalten, führen Sie sie mit `intlayer live` und aktiviertem Live Content aus ([Schritt 4](#einrichtung)):

- **Browser** hören `intlayer live` ab und aktualisieren geöffnete Seiten.
- **Ihr Server** (Server-Rendering, API-Routen) aktualisiert die Werte im Hintergrund, höchstens einmal pro Sekunde.
- **Ein einfacher Node-Server** (ohne Bundler) liest die in `.intlayer/main` generierten Werte: Deployen Sie diesen Ordner mit.

Im Proxy-Modus (`intlayer live 3000:4143`) teilen sich Ihre App und Live Content einen Port: Es ist keine Subdomain und keine zusätzliche Route nötig. Siehe [Live Content deployen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/live-sync.md#live-content-deployen).

## Flags in Studio umschalten

Die Seite **Feature flags** von Studio listet die Flags der ausgewählten Umgebung auf. Wechseln Sie die Umgebung in der oberen Leiste.

- Ein Schalter ändert ein boolesches Flag, eine Liste ein String-Flag.
- Eine Änderung in der Produktion fordert zuerst eine Bestätigung an.
- **Auf Standard zurücksetzen** erscheint, sobald ein Wert vom Standardwert abweicht.
- Ein aus `intlayer.config.ts` entferntes Flag wandert nach **Nicht mehr deklariert**. Ihre App ignoriert es. Löschen Sie es, sobald kein Branch es mehr verwendet.

Projekt-Admins und Mitglieder können Flags umschalten. Reviewer können sie nur ansehen.

## FAQ

<FAQ>

<Question title="Brauche ich Intlayer Studio?">

Nein. Ohne Zugriffsschlüssel bearbeiten Sie `.intlayer/flag/flags.json`, und Ihre App liest sie. Ist Live Content aktiviert und läuft `npx intlayer live`, aktualisiert das Bearbeiten der Datei auch geöffnete Seiten.

</Question>
<Question title="Kann ich einen Nutzer, eine Locale oder einen Prozentsatz der Besucher ansprechen?">

Ja, mit `experiments`: eine Locale, ein Land, eine URL, ein Gerät, ein Prozentsatz der Besucher oder ein A/B-Test. Siehe [Targeting und Experimente](#targeting-und-experimente). Sie können einen A/B-Test auch in Studio starten: siehe [A/B-Testing](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/ab_testing.md).

</Question>
<Question title="Gilt eine Flag-Änderung für eine bereits deployte App?">

Ja, wenn die App mit `intlayer live` läuft und Live Content aktiviert ist: Geöffnete Seiten und Server-Rendering folgen beide der Änderung. Eine ohne Live Content gestartete App behält die Werte ihres Builds bis zum nächsten Build. Siehe [In der Produktion](#in-der-produktion).

</Question>
<Question title="Machen Flags mein Bundle größer?">

Kaum. Die Werte sind ein kleines Objekt in einem generierten Modul. Die Live-Verbindung wird nur geöffnet, wenn eine Komponente ein Flag liest und Live Content aktiviert ist.

</Question>
<Question title="Was passiert beim Server-Side-Rendering?">

Komponenten rendern ohne Hydration-Mismatch. Mit Next.js rendert der Server die Live-Werte und sendet sie mit dem HTML. Bei anderen Frameworks rendern Komponenten auf dem Server und während der Hydration die Werte des Builds und zeigen dann die Live-Werte. `getFlag` außerhalb von Komponenten liefert immer den Live-Wert.

</Question>

</FAQ>
