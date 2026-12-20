---
createdAt: 2026-07-08
updatedAt: 2026-12-20
priority: 8
title: "Intlayer Analytics: Content-Exposition und A/B-Tests"
description: Erfahren Sie, wie @intlayer/analytics Seiten-/Gebietsschema-Aufrufe und die Anzeige von Inhalten nachverfolgt und wie Sie damit A/B-Tests für Ihre Intlayer-Inhalte durchführen können.
keywords:
  - Analytics
  - A/B-Tests
  - Zielgruppe
  - Internationalisierung
  - Dokumentation
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - analytics
history:
  - version: 10.0.0
    date: 2026-12-18
    changes: "`useTracker()` ersetzt `useConversion()` und `useExperiment()`: Experimente kommen aus Flags, Ziele werden automatisch zugeordnet"
  - version: 10.0.0
    date: 2026-12-13
    changes: "Analytics-Exporte in den Einstiegspunkt `/analytics` verschoben (z. B. `react-intlayer/analytics`) und aus dem Paket-Root entfernt"
  - version: 9.3.3
    date: 2026-08-22
    changes: "Analytics standardmäßig aktivieren, sobald `@intlayer/analytics` installiert ist"
  - version: 9.0.0
    date: 2026-07-08
    changes: "Init doc, @intlayer/analytics Paket, Nachverfolgung auf Provider-/Node-Ebene, A/B-Tests, Dashboard"
author: aymericzip
---

# Intlayer Analytics Dokumentation

`@intlayer/analytics` ist ein optionales Begleitpaket, das Ihnen mitteilt, **welche Inhalte Ihren Besuchern tatsächlich angezeigt werden** (welche Seite, in welchem Gebietsschema (Locale) und welcher spezifische Teil des übersetzten Inhalts) damit Sie Ihr Publikum verstehen und **A/B-Tests für Inhalte** durchführen können.

## Inhaltsverzeichnis

<TOC/>

## Was es nachverfolgt

`@intlayer/analytics` bündelt drei Arten von anonymen Ereignissen:

| Ereignis           | Wo erfasst                                       | Was es Ihnen sagt                                                                                                                              |
| ------------------ | ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `page_view`        | Provider-Ebene (`IntlayerProvider`)              | Welche Seite und welches Gebietsschema eine Sitzung beim ersten Laden, beim Routenwechsel oder Gebietsschema-Wechsel aufgerufen hat.           |
| `content_exposure` | Node-Ebene (`useIntlayer` / Interpreter-Plugins) | Welcher Wörterbuchschlüssel / Schlüsselpfad tatsächlich aufgelöst und angezeigt wurde, und, falls Teil eines Experiments, welche **Variante**. |
| `conversion`       | Überall dort, wo Sie `track()` aufrufen          | Ein erreichtes Ziel (Registrierung, Klick, Kauf…), das auch für den Arm jedes laufenden Experiments gezählt wird.                              |

Ereignisse werden im Speicher gesammelt und als **einzelne Batch-Anfrage etwa alle 20 Sekunden** gesendet, niemals bei jedem Tastendruck oder Rendern, sodass die Analytik niemals die erste Renderzeit beeinträchtigt oder eine Anfrage pro Interaktion hinzufügt.

## Wie es A/B-Tests für Inhalte ermöglicht

[Experimente](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/ab_testing.md) entscheiden, welchen Wert eines Flags und damit welche [Variante](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/variants.md) Ihres Contents jeder Besucher erhält. Analytics schließt den Kreis ohne zusätzlichen Code:

1. Jeder Seitenaufruf erfasst den Arm jedes Experiments, an dem der Besucher teilnimmt.
2. Jeder Besucher, der ein `track()`-Ziel erreicht, zählt einmal für diese Arme, egal auf welcher Seite.
3. Die Experimentseite im Dashboard vergleicht die Arme und zeigt Ihnen, wann einer gewinnt.

- [A/B-Tests](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/ab_testing.md)

## Warum Intlayer Analytics statt Google Analytics?

Google Analytics zählt Traffic. Intlayer Analytics zeigt Ihnen zusätzlich, welchen Inhalt und welche Übersetzung jeder Besucher gesehen hat, direkt in der Plattform, in der Sie diesen Inhalt bearbeiten.

<AccordionGroup>
<Accordion header="Leichtgewichtig">

Der Client wiegt **etwa 3,5 KB gzipped**, wird lazy aus Ihrem eigenen Bundle geladen und sendet **eine gebündelte Anfrage alle ~20 Sekunden**. Google Analytics lädt `gtag.js` von einer Drittanbieter-Domain: etwa 150 KB komprimiert, 450 KB JavaScript zum Parsen (gemessen im Dezember 2026).

</Accordion>
<Accordion header="All-in-one-Plattform">

Inhalte, Übersetzungen, Varianten, A/B-Tests, Conversions und Analytics liegen in **einem Dashboard und einer API**. Google Analytics bietet seit der Einstellung von Google Optimize im September 2023 keine A/B-Tests mehr, Sie brauchen also ein zweites Tool und den Code, der beide verbindet.

</Accordion>
<Accordion header="Für mehrsprachige Apps gebaut">

Intlayer erfasst **die Locale, die Ihre App tatsächlich ausgeliefert hat**, während die Dimension „Sprache“ in Google Analytics die Browsereinstellung wiedergibt. Locale und Land sind getrennte Berichte, denn nicht alle Französischsprachigen leben in Frankreich. Jede Exposure nennt Wörterbuchschlüssel, Locale und angezeigte Variante, so sehen Sie, welche Übersetzung performt.

</Accordion>
<Accordion header="Datenschutz">

**Keine Cookies**, während Google Analytics `_ga`-Cookies mit zwei Jahren Laufzeit setzt. Die Session-ID gilt pro Tab und rotiert; das Backend speichert nur ihren SHA-256-Hash, nie die IP-Adresse, und verortet Besucher nur auf Länderebene. Nichts wird mit Google geteilt, und Sie können das Backend [selbst hosten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md), um die Daten auf Ihrer eigenen Infrastruktur zu halten. Flag-Rollouts und Experimente setzen ein einziges anonymes Cookie, `INTLAYER_VISITOR`, das jeden Besucher im selben Arm hält.

</Accordion>
<Accordion header="Plug-and-play">

Kein Script-Tag, kein Tag Manager, kein Event-Code. Installieren Sie `@intlayer/analytics`: Der Intlayer-Provider, den Sie bereits einbinden, erfasst Seitenaufrufe, Locale-Wechsel und Content-Exposure mit Ihrer bestehenden `editor`-Konfiguration.

</Accordion>
<Accordion header="Langfristige Historie">

Tägliche Summen von Seitenaufrufen, Content-Exposure und Conversions **laufen nie ab**, so können Sie Jahr für Jahr vergleichen. Aktive Nutzer decken die letzten 400 Tage ab. In Standard-Properties von Google Analytics 4 werden Daten auf Ereignisebene für Explorationen höchstens 14 Monate aufbewahrt.

</Accordion>
<Accordion header="KI-Agenten">

Mit einem Zugriffsschlüssel gibt der [Intlayer MCP-Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md) Ihrem KI-Agenten Zugriff auf Analytics und Wörterbücher zugleich. Er kann die schwächste Locale erkennen, deren Übersetzung oder Call-to-Action umschreiben und anschließend die Ergebnisse des A/B-Tests auslesen.

</Accordion>
</AccordionGroup>

## Installation

`@intlayer/analytics` ist eine **optionale Abhängigkeit** jedes Framework-Pakets (`react-intlayer`, `next-intlayer`, `vue-intlayer`, …) und ist daher in den meisten Projekten bereits vorhanden. Installieren Sie es explizit, wenn Ihr Setup optionale Abhängigkeiten überspringt (`npm install --no-optional`, …):

```bash packageManager="npm"
npm install @intlayer/analytics
```

```bash packageManager="yarn"
yarn add @intlayer/analytics
```

```bash packageManager="pnpm"
pnpm add @intlayer/analytics
```

```bash packageManager="bun"
bun add @intlayer/analytics
```

Die Installation des Pakets genügt, um Analytics einzuschalten: `analytics.enabled` ist standardmäßig `true`, und `@intlayer/config` setzt es auf `false`, sobald das Paket in Ihrem Projekt nicht gefunden wird. Wenn Sie es nicht installieren, wird jeder Integrationspunkt in ein No-Op aufgelöst, siehe [Keine Kosten, wenn nicht installiert](#keine-kosten-wenn-nicht-installiert) unten.

## Konfiguration

Analytics benötigt keine Konfiguration, um zu starten: Es ist **standardmäßig aktiviert** und **verwendet den bestehenden `editor`-Konfigurationsblock** für Endpunkt und Projektschlüssel.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: "your-client-id", // Wird auch als Analytics-Projektschlüssel verwendet
    clientSecret: "your-client-secret",
  },
  studio: {
    backendURL: "https://back.intlayer.org", // Wird auch als Analytics-Ingestion-Endpunkt verwendet
  },
};

export default config;
```

- `studio.backendURL`: die Basis-URL, an die Analytics-Ereignisse gesendet werden (`POST {backendURL}/api/analytics/events`).
- `auth.clientId`: der öffentliche Projektschlüssel, der jedem aufgenommenen Ereignis zugeschrieben wird. Es fungiert auch als **Aktivierungsschalter**: Analytics bleibt vollständig deaktiviert (und als Dead-Code eliminiert, siehe unten), bis `clientId` konfiguriert ist.

Wenn Sie Intlayer selbst hosten, verweist die Analytik automatisch auf Ihre eigene Instanz, da sie `studio.backendURL` teilt.

### Deaktivieren (Opt-out)

Der optionale `analytics`-Block steuert die Erfassung, oder schaltet sie ab:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    enabled: false, // Standard: true, nimmt die gesamte Integration aus dem Bundle
    flushInterval: 20_000, // Millisekunden zwischen zwei gebündelten Übertragungen
    sampleRate: 1, // Anteil der aufgezeichneten Sitzungen, von 0 (keine) bis 1 (alle)
  },
};

export default config;
```

Das Deinstallieren von `@intlayer/analytics` hat dieselbe Wirkung wie `enabled: false`. Die vollständige Feldliste finden Sie in der [Konfigurationsreferenz](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md#analytics-configuration).

- [Konfigurationsreferenz](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md#analytics-configuration)

## Verwendung

### Automatische Nachverfolgung auf Provider-Ebene

Es sind keine Codeänderungen erforderlich. Sobald `@intlayer/analytics` installiert und `auth.clientId` konfiguriert ist, führt der `IntlayerProvider` automatisch Folgendes aus:

- initialisiert den Analytics-Client beim Mounten,
- zeichnet einen `page_view` beim ersten Laden auf,
- zeichnet einen `page_view` bei jedem Gebietsschema-Wechsel auf,
- startet die ca. 20-sekündige Flush-Schleife und flusht verbleibende Ereignisse beim Unmounten / Schließen des Tabs (über `navigator.sendBeacon`, andernfalls `fetch(..., { keepalive: true })`).

Der Einstiegspunkt unterscheidet sich je nach Framework, ist aber in jedem Fall derselbe, den Sie bereits zum Einrichten von Intlayer verwenden, sodass nichts weiter hinzuzufügen ist:

<Tabs group="framework">
  <Tab label="React" value="react">

    `IntlayerProvider` mountet den Analytics-Provider intern.

    ```tsx fileName="App.tsx"
    import { IntlayerProvider } from "react-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    `next-intlayer` exportiert Reacts `IntlayerProvider` erneut, sodass Analytics auf dieselbe Weise verbunden wird.

    ```tsx fileName="app/[locale]/layout.tsx"
    import { IntlayerProvider } from "next-intlayer";

    const LocaleLayout = ({ children }) => (
      <IntlayerProvider>{children}</IntlayerProvider>
    );

    export default LocaleLayout;
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    Das `intlayer`-Plugin registriert die Analytics-Hooks im Lebenszyklus der Root-Komponente.

    ```javascript fileName="main.js"
    import { createApp } from "vue";
    import { intlayer } from "vue-intlayer";
    import App from "./App.vue";

    const app = createApp(App);

    app.use(intlayer);

    app.mount("#app");
    ```

    > Bei Nuxt installiert `nuxt-intlayer` das Plugin für Sie, es ist nichts weiter zu tun.

  </Tab>
  <Tab label="Svelte" value="svelte">

    `setupIntlayer()` startet Analytics aus der Komponente, die Intlayer einrichtet.

    ```svelte fileName="src/routes/[[locale=locale]]/+layout.svelte"
    <script lang="ts">
      import { setupIntlayer } from "svelte-intlayer";
      import type { Snippet } from "svelte";

      let { children, data }: { children: Snippet, data: LayoutData } = $props();

      $effect(() => {
        setupIntlayer(data.locale);
      });
    </script>

    {@render children()}
    ```

  </Tab>
  <Tab label="Preact" value="preact">

    `IntlayerProvider` mountet den Analytics-Provider intern.

    ```tsx fileName="app.tsx"
    import { IntlayerProvider } from "preact-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Solid" value="solid">

    `IntlayerProvider` mountet den Analytics-Provider lazy (verzögert), sodass der Chunk nicht im kritischen Pfad liegt.

    ```tsx fileName="App.tsx"
    import { IntlayerProvider } from "solid-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Angular" value="angular">

    `provideIntlayer()` enthält bereits `provideIntlayerAnalytics()`.

    ```ts fileName="app.config.ts"
    import { provideIntlayer } from "angular-intlayer";
    import type { ApplicationConfig } from "@angular/core";

    export const appConfig: ApplicationConfig = {
      providers: [provideIntlayer()],
    };
    ```

    > Verwenden Sie `provideIntlayerAnalytics()` (`angular-intlayer/analytics`) nur allein, wenn Sie Provider einzeln verwalten.

  </Tab>
</Tabs>

### Automatische Nachverfolgung auf Node-Ebene

Jedes Mal, wenn `useIntlayer` einen Inhalt zur Anzeige auflöst, meldet der Interpreter ein `content_exposure` Ereignis für genau diese `dictionaryKey` + Schlüsselpfad + Gebietsschema, auch hier sind keine Codeänderungen erforderlich. Wiederholte Expositionen desselben Knotens innerhalb eines Flush-Fensters werden zu einem einzigen Ereignis mit einem `count` zusammengefasst, sodass eine Liste, die 50 Mal neu gerendert wird, nicht 50 Ereignisse sendet.

### Ziele erfassen

Rufen Sie `track()` dort auf, wo ein Besucher ein Ziel erreicht: eine Registrierung, ein Klick auf einen Call to Action, ein Kauf. `useTracker()` wird von jedem Framework-Paket mit derselben Signatur exportiert:

<Tabs group="framework">
  <Tab label="React" value="react">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "react-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    ```tsx fileName="CTAButton.tsx"
    "use client";

    import { useTracker } from "next-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    ```vue fileName="CTAButton.vue"
    <script setup lang="ts">
    import { useTracker } from "vue-intlayer/analytics";

    const { track } = useTracker();
    </script>

    <template>
      <button @click="track('cta_click')">Get started</button>
    </template>
    ```

  </Tab>
  <Tab label="Svelte" value="svelte">

    ```svelte fileName="CTAButton.svelte"
    <script lang="ts">
      import { useTracker } from "svelte-intlayer/analytics";

      const { track } = useTracker();
    </script>

    <button onclick={() => track("cta_click")}>Get started</button>
    ```

  </Tab>
  <Tab label="Preact" value="preact">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "preact-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Solid" value="solid">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "solid-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Angular" value="angular">

    ```typescript fileName="cta-button.component.ts"
    import { Component } from "@angular/core";
    import { useTracker } from "angular-intlayer/analytics";

    @Component({
      selector: "app-cta-button",
      template: `<button (click)="tracker.track('cta_click')">Get started</button>`,
    })
    export class CTAButtonComponent {
      tracker = useTracker();
    }
    ```

  </Tab>
</Tabs>

Übergeben Sie einen Wert, um ihn pro Ziel zu summieren, etwa den Umsatz: `track("purchase", { value: 49 })`.

Jedes Ziel erscheint im Bereich **Signale** der Analytics-Seite. Nimmt der Besucher an einem [Experiment](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/ab_testing.md) teil, wird das Ziel auch für den Arm gezählt, den er erhalten hat: Sie müssen nichts übergeben.

- [A/B-Tests](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/ab_testing.md)

## Datenschutz & Leistung

- **Anonym durch Design**: Sitzungen werden durch eine rotierende ID identifiziert; das Backend speichert nur einen **SHA-256-Hash** dieser ID, niemals die rohe ID, niemals eine IP-Adresse.
- **Experimente**: Die ID `INTLAYER_VISITOR` wird nur mit Expositionen und Zielen von Experimenten gesendet, sodass jeder Besucher nur einmal zählt.
- **Standort ist grob**: nur ein Ländercode, der aus CDN-Geolokalisierungs-Headern (`cf-ipcountry`, `x-vercel-ip-country`, ...) abgeleitet wird, es wird keine IP gelesen oder gespeichert.
- **URLs schließen Suchparameter aus**: standardmäßig werden Query-Strings nie erfasst.
- **Sampling**: `sampleRate` ermöglicht es Ihnen, bei Traffic-starken Apps nur einen Bruchteil der Content-Exposure-Ereignisse zu behalten.
- **Gepoolt**: eine Anfrage ungefähr alle 20 Sekunden (`flushInterval`), oder früher, wenn der Puffer voll ist (`maxBufferSize`), niemals eine Anfrage pro Ereignis.

### Keine Kosten, wenn nicht installiert

Ohne installiertes `@intlayer/analytics`, mit `analytics.enabled: false` oder ohne `auth.clientId` wird die Integration beim Build aus Ihrem Bundle entfernt: kein zusätzlicher Code, keine Anfrage, kein Fehler.

Sitzungen im visuellen Editor von Intlayer werden nie gezählt.

## Dashboard: Analytics-Seite

Sobald Ihr Projekt Ereignisse gesammelt hat, zeigt die Seite **Analytics** in [Intlayer Studio](https://studio.intlayer.org/analytics) (sichtbar in der Seitenleiste, sobald ein Projekt ausgewählt ist) Folgendes an:

- **Aktive Nutzer**: eindeutige Besucher über das ausgewählte rollierende Zeitfenster (7 / 30 / 90 Tage).
- **Nutzer heute** und **Nutzer in den letzten 7 Tagen**.
- **Seitenaufrufe** über das ausgewählte Zeitfenster.
- Ein **Verlaufsdiagramm** der täglichen eindeutigen Besucher.
- Registerkarten für die Aufschlüsselung nach **Gebietsschemas (Locales)** und **Standort**, die Ihre Zielgruppe nach Gebietsschema und Land einordnen.
- **Signale**: jedes mit `track()` gesendete Ziel, pro Tag, und die Experimente, die es gezählt haben.

## Nützliche Links

- [Dynamische Wörterbücher - Kollektionen & Varianten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/index.md)
- [Intlayer Studio SDK](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)
- [Intlayer Visueller Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)
- [Konfigurationsreferenz](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md)
- [Self-Hosting-Leitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md)
