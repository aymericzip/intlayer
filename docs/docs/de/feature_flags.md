---
createdAt: 2026-12-16
updatedAt: 2026-12-17
priority: 8
title: "Feature Flags: typisierte Flags, die Sie im CMS umschalten, ohne Rebuild"
description: "Deklarieren Sie boolesche und typisierte String-Feature-Flags in intlayer.config.ts, lesen Sie sie mit useFlag in React, Next.js, Vue, Svelte, Solid, Preact, Angular, Lit oder Vanilla JS und schalten Sie sie ohne Rebuild im Intlayer CMS um."
keywords:
  - Feature Flags
  - Feature Toggles
  - useFlag
  - Kill Switch
  - Live Sync
  - CMS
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
    date: 2026-12-17
    changes: "useFlag für Next.js, Vue, Svelte, Solid, Preact, Angular, Lit und Vanilla JS hinzugefügt; Werte werden in ein JS-Modul geschrieben; flags.json enthält nur die Werte, die Sie setzen"
  - version: 10.0.0
    date: 2026-12-16
    changes: "Erster Verlauf"
author: aymericzip
---

# Intlayer Feature Flags

Mit Feature Flags schalten Sie ein Feature ein oder aus oder wählen eine Variante, ohne Ihren Code zu ändern. Sie deklarieren jedes Flag in `intlayer.config.ts`, lesen es mit `useFlag` und schalten es im [Intlayer CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_CMS.md) um. Laufende Apps erhalten den neuen Wert innerhalb weniger Sekunden über [Live Sync](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/live-sync.md).

> Feature Flags sind eine Vorschau: Ihre API kann sich noch ändern.

## Inhaltsverzeichnis

<TOC />

## Warum Intlayer Feature Flags verwenden?

<AccordionGroup>
<Accordion header="Typisiert aus Ihrer Konfiguration">

Ein boolesches Flag liefert einen `boolean`. Ein String-Flag liefert die Union seiner deklarierten Werte, sodass `useFlag("pricing-layout")` den Typ `"grid" | "list"` hat. Ein falsch geschriebener Key oder Wert schlägt zur Compile-Zeit fehl.

</Accordion>
<Accordion header="Ohne Rebuild umgeschaltet">

Ändern Sie einen Wert im CMS, und jede mit `intlayer live` laufende App übernimmt ihn innerhalb weniger Sekunden. Nutzen Sie das, um ein Feature auszurollen oder ein defektes in der Produktion abzuschalten.

</Accordion>
<Accordion header="Funktioniert ohne das CMS">

Die Werte liegen in einer JSON-Datei Ihres Projekts. Ohne Zugriffsschlüssel bearbeiten Sie diese Datei, und Ihre App liest sie. Das CMS ergänzt nur die Bearbeitung aus der Ferne und Live-Updates.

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
<Step number={3} title="Flags ans CMS pushen">

Erstellen Sie einen Zugriffsschlüssel im [Intlayer CMS](https://app.intlayer.org/projects#access-keys) (neue Schlüssel können standardmäßig Flags lesen und schreiben), fügen Sie ihn Ihrer `.env` hinzu und pushen Sie dann die Konfiguration:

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

Die Flags erscheinen mit ihrem Standardwert auf der Seite **Feature flags** des CMS. Jede CMS-Umgebung hat ihre eigenen Werte.

</Step>
<Step number={4} title="Änderungen live anwenden">

Aktivieren Sie Live Sync und starten Sie Ihre App dann neben `intlayer live`:

```ts fileName="intlayer.config.ts"
const config: IntlayerConfig = {
  editor: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
    liveSync: true,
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

Schalten Sie ein Flag im CMS um: Die Seite aktualisiert sich ohne Neuladen.

`intlayer live 3000:4143` liefert Ihre App auf Port `3000` und die Live-Routen unter `/_intlayer` aus. Siehe [Live Sync](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/live-sync.md) für Next.js und andere Server.

</Step>
</Steps>

## Flags deklarieren

Jeder Key von `flags` ist ein Flag. Keys bestehen aus Buchstaben, Ziffern, `.`, `_` und `-`, bis zu 100 Zeichen.

| Feld          | Typ                     | Beschreibung                                                                                            |
| ------------- | ----------------------- | ------------------------------------------------------------------------------------------------------- |
| `type`        | `"boolean" \| "string"` | Erforderlich.                                                                                           |
| `values`      | `string[]`              | Erforderlich für ein `string`-Flag: die Werte, die es annehmen kann, mindestens einer, keine Duplikate. |
| `default`     | `boolean \| string`     | Wert, der gilt, bis jemand ihn ändert. Standardmäßig `false` oder der erste Eintrag von `values`.       |
| `description` | `string`                | Wird im CMS angezeigt.                                                                                  |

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

## Woher die Werte kommen

Intlayer wählt den ersten gültigen Wert in dieser Reihenfolge:

1. Der CMS-Wert der Umgebung, solange `intlayer live` mit einem Zugriffsschlüssel läuft. Er bleibt im Speicher.
2. `.intlayer/flag/flags.json`, die Sie von Hand bearbeiten können.
3. Der `default` der Deklaration.

`flags.json` enthält nur die Werte, die Sie setzen. Intlayer schreibt nie einen Wert hinein, daher gilt ein in `intlayer.config.ts` geänderter `default` für jedes Flag, das die Datei nicht setzt. Entfernen Sie einen Key aus der Datei, um zum Standardwert zurückzukehren:

```json fileName=".intlayer/flag/flags.json"
{
  "pricing-layout": "list"
}
```

`intlayer build` liest nur die Datei und die Standardwerte. Ein Wert, der nicht zu seiner Deklaration passt (ein Tippfehler im JSON, ein entfernter String-Wert), wird mit einer Warnung im Terminal ignoriert, und der Standardwert gilt. Die Datei selbst bleibt so, wie Sie sie geschrieben haben.

Committen Sie `flags.json`, wenn Ihr Team dieselben lokalen Werte teilen soll, oder ignorieren Sie sie, damit jeder Entwickler seine eigenen behält. `npx intlayer build --clean` behält sie bei.

## In der Produktion

Zur Build-Zeit schreibt Intlayer die Werte in `.intlayer/main/flags.mjs`, ein einfaches JavaScript-Modul, das in Ihre App gebündelt wird. `flags.json` wird nie importiert, und die deployte App braucht den Ordner `.intlayer` nicht.

> Lassen Sie `.intlayer` unverändert, bis Ihre App gebaut ist: Der Bundler löst die Flags darüber auf. Löschen Sie ihn nicht und schließen Sie ihn zwischen `intlayer build` und dem Build Ihrer App nicht aus dem Build-Kontext aus (`.dockerignore`, CI-Cache).

Eine gebündelte App behält die Werte ihres Builds. Um Flags ohne Rebuild umzuschalten, führen Sie sie mit `intlayer live` und aktiviertem Live Sync aus ([Schritt 4](#einrichtung)):

- **Browser** hören `intlayer live` ab und aktualisieren geöffnete Seiten.
- **Ihr Server** (Server-Rendering, API-Routen) aktualisiert die Werte im Hintergrund, höchstens einmal pro Sekunde.
- **Ein einfacher Node-Server** (ohne Bundler) liest die in `.intlayer/main` generierten Werte: Deployen Sie diesen Ordner mit.

Im Proxy-Modus (`intlayer live 3000:4143`) teilen sich Ihre App und Live Sync einen Port: Es ist keine Subdomain und keine zusätzliche Route nötig. Siehe [Live Sync deployen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/live-sync.md#live-sync-deployen).

## Flags im CMS umschalten

Die Seite **Feature flags** des CMS listet die Flags der ausgewählten Umgebung auf. Wechseln Sie die Umgebung in der oberen Leiste.

- Ein Schalter ändert ein boolesches Flag, eine Liste ein String-Flag.
- Eine Änderung in der Produktion fordert zuerst eine Bestätigung an.
- **Auf Standard zurücksetzen** erscheint, sobald ein Wert vom Standardwert abweicht.
- Ein aus `intlayer.config.ts` entferntes Flag wandert nach **Nicht mehr deklariert**. Ihre App ignoriert es. Löschen Sie es, sobald kein Branch es mehr verwendet.

Projekt-Admins und Mitglieder können Flags umschalten. Reviewer können sie nur ansehen.

## FAQ

<FAQ>

<Question title="Brauche ich das Intlayer CMS?">

Nein. Ohne Zugriffsschlüssel bearbeiten Sie `.intlayer/flag/flags.json`, und Ihre App liest sie. Ist Live Sync aktiviert und läuft `npx intlayer live`, aktualisiert das Bearbeiten der Datei auch geöffnete Seiten.

</Question>
<Question title="Kann ich einen Nutzer, eine Locale oder einen Prozentsatz der Besucher ansprechen?">

Noch nicht. Ein Flag hat einen Wert pro Umgebung. Targeting-Regeln und schrittweise Rollouts sind geplant.

</Question>
<Question title="Gilt eine Flag-Änderung für eine bereits deployte App?">

Ja, wenn die App mit `intlayer live` läuft und Live Sync aktiviert ist: Geöffnete Seiten und Server-Rendering folgen beide der Änderung. Eine ohne Live Sync gestartete App behält die Werte ihres Builds bis zum nächsten Build. Siehe [In der Produktion](#in-der-produktion).

</Question>
<Question title="Machen Flags mein Bundle größer?">

Kaum. Die Werte sind ein kleines Objekt in einem generierten Modul. Die Live-Verbindung wird nur geöffnet, wenn eine Komponente ein Flag liest und Live Sync aktiviert ist.

</Question>
<Question title="Was passiert beim Server-Side-Rendering?">

Komponenten rendern ohne Hydration-Mismatch. Mit Next.js rendert der Server die Live-Werte und sendet sie mit dem HTML. Bei anderen Frameworks rendern Komponenten auf dem Server und während der Hydration die Werte des Builds und zeigen dann die Live-Werte. `getFlag` außerhalb von Komponenten liefert immer den Live-Wert.

</Question>

</FAQ>
