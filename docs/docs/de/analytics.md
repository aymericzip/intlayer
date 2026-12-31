---
createdAt: 2026-07-08
updatedAt: 2026-12-30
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
    changes: "`useTracker()` ersetzt `useConversion()` und `useExperiment()`: Experimente kommen aus Flags, Ziele werden automatisch zugeordnet. Analytics-Exporte in den Einstiegspunkt `/analytics` verschoben (z. B. `react-intlayer/analytics`) und aus dem Paket-Root entfernt"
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

Ereignisse werden im Speicher gesammelt und als **einzelne Batch-Anfrage etwa alle 20 Sekunden** gesendet, niemals bei jedem Tastendruck oder Rendern, sodass die Analytik niemals die erste Renderzeit beeinträchtigt. Eine Ausnahme ist ein `track()`-Ziel: Es wird sofort gesendet.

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

**Keine Cookies**, während Google Analytics `_ga`-Cookies mit zwei Jahren Laufzeit setzt. Die Session-ID gilt pro Tab und rotiert; das Backend speichert nur ihren SHA-256-Hash und nie die IP-Adresse. Die Tagesstatistiken behalten nur das Land, während die Live-Ansicht auch die Stadt und auf etwa 1 km gerundete Koordinaten eine Stunde lang behält. Nichts wird mit Google geteilt, und Sie können das Backend [selbst hosten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md), um die Daten auf Ihrer eigenen Infrastruktur zu halten. Flag-Rollouts und Experimente setzen ein einziges anonymes Cookie, `INTLAYER_VISITOR`, das jeden Besucher im selben Arm hält. Die standardmäßig deaktivierte Option [`crossDomain`](#besuche-uber-subdomains-hinweg) fügt das Cookie `INTLAYER_SESSION` hinzu.

</Accordion>
<Accordion header="Plug-and-play">

Kein Script-Tag, kein Tag Manager, kein Event-Code. Installieren Sie `@intlayer/analytics`: Der Intlayer-Provider, den Sie bereits einbinden, erfasst Seitenaufrufe, Locale-Wechsel und Content-Exposure mit Ihren bestehenden `auth`- und `studio`-Konfigurationen.

</Accordion>
<Accordion header="Langfristige Historie">

Tägliche Summen von Seitenaufrufen, Content-Exposure und Conversions **laufen nie ab**, so können Sie Jahr für Jahr vergleichen. Aktive Nutzer decken die letzten 400 Tage ab. In Standard-Properties von Google Analytics 4 werden Daten auf Ereignisebene für Explorationen höchstens 14 Monate aufbewahrt.

</Accordion>
<Accordion header="KI-Agenten">

Mit einem Zugriffsschlüssel gibt der [Intlayer MCP-Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md) Ihrem KI-Agenten Zugriff auf Analytics und Wörterbücher zugleich. Er kann die schwächste Locale erkennen, deren Übersetzung oder Call-to-Action umschreiben und anschließend die Ergebnisse des A/B-Tests auslesen.

</Accordion>
</AccordionGroup>

## Installation

`@intlayer/analytics` ist eine **optionale Abhängigkeit** jedes Framework-Pakets (`react-intlayer`, `next-intlayer`, `vue-intlayer`, …) und ist daher in den meisten Projekten bereits vorhanden. Installieren Sie es explizit, wenn Ihr Setup optionale Abhängigkeiten überspringt (`npm install --no-optional`, `NODE_ENV=production`-Installationen mancher Paketmanager, …):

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

Die Installation des Pakets schaltet Analytics ein, sobald `auth.clientId` gesetzt ist: `analytics.enabled` ist standardmäßig `true`, und `@intlayer/config` setzt es auf `false`, sobald das Paket in Ihrem Projekt nicht gefunden wird. Wenn Sie es nicht installieren, wird jeder Integrationspunkt in ein No-Op aufgelöst, siehe [Keine Kosten, wenn nicht installiert](#keine-kosten,-wenn-nicht-installiert) unten.

## Konfiguration

Analytics benötigt keine Konfiguration, um zu starten: Es ist **standardmäßig aktiviert** und **verwendet die bestehenden Konfigurationsblöcke `auth` und `studio`** für Endpunkt und Projektschlüssel.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    applicationURL: "https://example.com", // Nur diese Domain kann Events senden
    clientId: "your-client-id", // Wird auch als Analytics-Projektschlüssel verwendet
    clientSecret: "your-client-secret",
    backendURL: "https://back.intlayer.org", // Wird auch als Analytics-Ingestion-Endpunkt verwendet
  },
};

export default config;
```

- `auth.backendURL`: die Basis-URL, an die Analytics-Ereignisse gesendet werden (`POST {backendURL}/api/public/events`).
- `auth.clientId`: der **öffentliche** Projektschlüssel. Er identifiziert das Projekt, wenn das SDK ein Ingest-Token anfordert, und dient als **Aktivierungsschalter**: Analytics bleibt vollständig deaktiviert (und per Tree-Shaking entfernt, siehe unten), bis `clientId` konfiguriert ist.
- `auth.clientSecret`: **wird von Analytics nie verwendet und nie an den Browser gesendet.** Es ist ein reines Server-Credential.

Der Access Key braucht kein besonderes Recht, um Ereignisse zu senden. Das Recht `analytics:read` betrifft nur das Lesen der Berichte, zum Beispiel über den MCP-Server.

`auth.applicationURL` ist erforderlich und wird mit `npx intlayer config push` an das Projekt übertragen. Nur Events von dieser Domain und ihren Subdomains werden aufgezeichnet. Mit `https://example.com` werden `www.example.com` und `fr.example.com` akzeptiert. Events von `localhost`, von Preview-Deployments auf einer anderen Domain und Anfragen ohne `Origin`-Header, etwa von nativen Apps, werden ignoriert. Läuft die App im Staging auf einer anderen Domain, erstellen Sie eine [Umgebung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/projects.md#use-environments) und übertragen Sie deren URL mit `npx intlayer config push --env staging`. Ihre Events werden dann akzeptiert und zählen in denselben Berichten.

Verwenden Sie ein Projekt pro App: Die Berichte eines Projekts beschreiben dann genau ein Publikum, und seine Flags und Access Keys betreffen nur diese App. Projekte können [Wörterbücher teilen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/content_file.md#projectids-string), sodass mehrere Apps dieselben Inhalte nutzen können.

Wird der Access Key abgelehnt, protokolliert das SDK einen Fehler in der Browserkonsole. Entweder existiert der Schlüssel nicht (prüfen Sie `auth.clientId`), oder die Seite liegt nicht auf einer Domain von `auth.applicationURL`.

Wenn Sie Intlayer selbst hosten, verweist die Analytik automatisch auf Ihre eigene Instanz, da sie `auth.backendURL` teilt.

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
- zeichnet einen `page_view` bei jedem Routen- oder Locale-Wechsel auf,
- startet die ca. 20-sekündige Flush-Schleife und flusht verbleibende Ereignisse beim Unmounten / Schließen des Tabs (über `fetch(..., { keepalive: true })`, andernfalls `navigator.sendBeacon`).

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
      import { type Snippet, untrack } from "svelte";
      import type { LayoutData } from "./$types";

      let { children, data }: { children: Snippet, data: LayoutData } = $props();

      const intlayer = setupIntlayer(untrack(() => data.locale));

      // Locale beim Navigieren zwischen Locales synchron halten
      $effect.pre(() => {
        intlayer.setLocale(data.locale);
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

Jedes Mal, wenn `useIntlayer` einen Inhalt zur Anzeige auflöst, meldet der Interpreter ein `content_exposure` Ereignis für genau diese `dictionaryKey` + Schlüsselpfad + Gebietsschema, auch hier sind keine Codeänderungen erforderlich. Jeder Knoten wird einmal pro Seitenaufruf gezählt: Eine Liste, die 50 Mal neu gerendert wird, sendet ein Ereignis, nicht 50.

### Ziele erfassen

Rufen Sie `track()` dort auf, wo ein Besucher ein Ziel erreicht: eine Registrierung, ein Klick auf einen Call to Action, ein Kauf. `useTracker()` hat in jedem dieser Framework-Pakete dieselbe Signatur:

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

## Besuche über Subdomains hinweg

Standardmäßig beginnt ein Besucher, der von `example.com` zu `app.example.com` wechselt, einen neuen Besuch. Aktivieren Sie `crossDomain` in der Konfiguration jeder Anwendung, um dieselbe Besuchs-ID zu behalten:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    crossDomain: true, // Standard: false
  },
};

export default config;
```

Das SDK speichert die Besuchs-ID im Cookie `INTLAYER_SESSION`, auf der umfassendsten Domain, die der Browser akzeptiert. Sie müssen also keine Domain angeben. Das Cookie wird nach 30 Minuten ohne Seitenaufruf oder Ziel gelöscht. Die auf der Website geöffneten Tabs zählen dann als ein Besuch.

- Anwendungen auf verschiedenen Domains (`example.com` und `example.app`) behalten getrennte Besuche.
- Berichte und Funnels lesen weiterhin jeweils nur ein Projekt.

> Dieses Cookie kann die Einwilligung des Besuchers erfordern, insbesondere in der Europäischen Union. Das SDK schreibt es nicht und löscht es, solange die Option `isCookieEnabled` des Intlayer-Providers `false` ist.

## Datenschutz & Leistung

- **Anonym durch Design**: Sitzungen werden durch eine rotierende ID identifiziert; das Backend speichert nur einen **SHA-256-Hash** dieser ID, niemals die rohe ID, niemals eine IP-Adresse.
- **Experimente**: Die ID `INTLAYER_VISITOR` wird nur mit Expositionen und Zielen von Experimenten gesendet, sodass jeder Besucher nur einmal zählt.
- **Besuche**: Um [Funnels](#funnels) zu berechnen, werden die Seiten und Ziele jeder Session in ihrer Reihenfolge 91 Tage lang gespeichert, zusammen mit der gehashten Session-ID, der Locale und dem Ländercode.
- **Standort**: Die Tagesstatistiken und Besuche behalten nur einen Ländercode. Die Live-Ansicht behält außerdem eine Stunde lang die Stadt und auf etwa 1 km gerundete Koordinaten. Beides stammt aus den Geolokalisierungs-Headern des CDN (`cf-ipcountry`, `x-vercel-ip-country`, …). Enthalten diese keine Koordinaten, schlägt das Backend die IP in einer lokalen Datenbank nach und verwirft sie danach (`GEOIP_DISABLED=true` schaltet das beim Selbsthosting ab).
- **URLs schließen Suchparameter aus**: standardmäßig werden Query-Strings nie erfasst.
- **Sampling**: `sampleRate` erfasst bei Traffic-starken Apps nur einen Bruchteil der Sessions. Ziele und Experiment-Expositionen werden immer erfasst. Bei einem Wert unter `1` fehlen einem Funnel, der Seiten und Ziele mischt, die ausgelassenen Besuche.
- **Gebündelt**: eine Anfrage etwa alle 20 Sekunden (`flushInterval`), oder früher, sobald 500 Ereignisse im Puffer liegen. Nur ein `track()`-Ziel wird sofort gesendet.

### Keine Kosten, wenn nicht installiert

Ohne installiertes `@intlayer/analytics`, mit `analytics.enabled: false` oder ohne `auth.clientId` wird die Integration beim Build aus Ihrem Bundle entfernt: kein zusätzlicher Code, keine Anfrage, kein Fehler.

Sitzungen im visuellen Editor von Intlayer werden nie gezählt.

## Prüfen, ob alles funktioniert

Neue Ereignisse brauchen einen Moment, bis sie in Studio erscheinen. Um das Setup ohne Warten zu testen, nutzen Sie eine dieser Möglichkeiten:

- **In Studio**: Solange die Seite **Analytics** noch keine Daten hat, zeigt sie eine Schaltfläche, die das Setup testet.
- **Auf Ihrer Website**: Öffnen Sie die [Intlayer-Erweiterung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/chrome_extension.md#die-intlayer-funktionen-deiner-website-testen), klicken Sie auf **Intlayer-Funktionen testen**, melden Sie sich an und klicken Sie dann auf **Analytics prüfen**.

Keine der beiden benötigt eine Route in Ihrer App. Der Intlayer-Server besucht Ihre `auth.applicationURL` wie ein Besucher und sieht sich an, was das SDK sendet. Er prüft, ob:

1. das SDK auf der Seite ist: `@intlayer/analytics` ist installiert und `auth.clientId` war zur Build-Zeit gesetzt.
2. der Zugriffsschlüssel existiert und zu Ihrem Projekt gehört.
3. die Seite auf einer Domain von `auth.applicationURL` liegt.

Der Besuch wird nicht in Ihren Statistiken gezählt. Die Website muss öffentlich sein: `localhost` kann nicht getestet werden.

## Dashboard: Analytics-Seite

Sobald Ihr Projekt Ereignisse gesammelt hat, zeigt die Seite **Analytics** in [Intlayer Studio](https://studio.intlayer.org/analytics) (sichtbar in der Seitenleiste, sobald ein Projekt ausgewählt ist) Folgendes an:

- **Aktive Nutzer**: eindeutige Besucher im ausgewählten Zeitfenster, von einer Live-Ansicht und der letzten Stunde bis zu 3 Jahren. Zeitfenster über 30 Tage erscheinen, sobald genug Verlauf vorliegt.
- **Nutzer heute** und **Nutzer in den letzten 7 Tagen**.
- **Seitenaufrufe** über das ausgewählte Zeitfenster.
- Ein **Verlaufsdiagramm** der täglichen eindeutigen Besucher.
- Registerkarten für die Aufschlüsselung nach **Locales**, **Standort** und **Seiten**, die Ihre Zielgruppe nach Locale, Land und Seite einordnen.
- **Signale**: ein Diagramm pro mit `track()` gesendetem Ziel, nach Tag, mit den Experimenten, die es gezählt haben.
- **Funnels**: der Anteil der Besuche, die von einem Schritt zum nächsten gelangen, nach Locale und Land.

<StudioView page="analytics" />

### Funnels

Ein Funnel ist eine geordnete Liste von Schritten, etwa Startseite, Preise, Registrierung, Kauf. Öffnen Sie den [Tab „Funnels“](https://studio.intlayer.org/analytics#funnels), der alle Ihre Funnels in einem Raster zeigt. Klicken Sie auf **Erstellen**, um einen hinzuzufügen.

- Suchen Sie einen Funnel nach seinem Namen oder nach einer Seite oder einem Ziel seiner Schritte. Die Filter behalten die Funnels, die die ausgewählten Signale oder Seiten verwenden.
- Ziehen Sie eine Karte an ihrem Griff, um das Raster anzuordnen, oder fokussieren Sie den Griff und drücken Sie die Pfeiltasten. Die Reihenfolge wird in Ihrem Browser gespeichert.
- Klicken Sie auf einer Karte auf **Vergrößern**, um die Details zu sehen, oder wechseln Sie zur Liste, um jeden Funnel in voller Breite anzuzeigen.

Ein geöffneter Funnel wechselt zwischen **Ergebnisse** und **Bearbeiten**. Seinen Namen ändern Sie unter **Bearbeiten**. Ein Funnel ohne Namen heißt nach seinem ersten und letzten Schritt, zum Beispiel `/pricing → signup`.

Unter **Bearbeiten** bauen Sie die Schritte auf:

- Ziehen Sie eine Seite oder ein Ziel zwischen zwei Schritte, um sie einzufügen, oder klicken Sie darauf, um sie am Ende anzuhängen.
- Legen Sie sie auf einem Schritt ab, damit beide zählen. Das ist nützlich für übersetzte Pfade wie `/pricing` oder `/tarifs`.
- Ziehen Sie einen Schritt, um ihn zu verschieben, oder fokussieren Sie seinen Griff und drücken Sie die Pfeiltasten nach oben und unten.
- Geben Sie im Suchfeld einen Pfad mit `*` ein, um mehrere Seiten zu erfassen, zum Beispiel `/blog/*`.

**Ergebnisse** zeichnet den Funnel: Er wird schmaler, je mehr Besuche verloren gehen. Unter jedem Schritt sehen Sie, wie viele verloren gingen, wohin sie danach gingen und die mediane Zeit bis zum folgenden Schritt. Klappen Sie **Vergleichen** auf, um jede Locale oder jedes Land einzuordnen und die Schritte zu sehen, bei denen eines deutlich unter den anderen liegt.

So werden Besuche gezählt:

- Ein Besuch ist ein Browser-Tab. Besucher können zwischen zwei Schritten andere Seiten öffnen.
- Locale-Präfixe werden ignoriert: `/fr/pricing` zählt als `/pricing`.
- Die Zeiträume sind 7, 30 oder 90 Tage. Besuche vor der Einführung der Funnels sind nicht enthalten.

Projektmitglieder können Funnels speichern. Reviewer können einen Funnel erstellen und erkunden, aber nicht speichern.

## Häufig gestellte Fragen

<FAQ>

<Question title="Warum zeigt Intlayer Analytics auf localhost keine Daten an?">

Events werden nur erfasst, wenn sie von der Domain aus `auth.applicationURL` oder einer ihrer Subdomains stammen. Intlayer ignoriert Events von `localhost`, von Preview-Deployments auf einer anderen Domain und Requests ohne `Origin`-Header. Legen Sie für eine Staging-Domain ein Environment an und pushen Sie dessen URL mit `npx intlayer config push --env staging`. Um eine öffentliche Website zu prüfen, nutzen Sie den Setup-Test im Studio oder in der Intlayer-Browser-Extension.

</Question>

<Question title="Wie sehe ich, welche Sprachen die Besucher meiner React- oder Next.js-App verwenden?">

Installieren Sie `@intlayer/analytics`, setzen Sie `auth.clientId` und lassen Sie Ihren `IntlayerProvider` gemountet. Jeder Page View erfasst die Locale, die Ihre App ausgeliefert hat, beim ersten Laden, bei Routenwechseln und beim Sprachwechsel. Öffnen Sie die Analytics-Seite im Intlayer Studio und dann den Tab **Locales**, um Ihr Publikum nach Sprache zu ordnen. **Location** ist ein eigener Tab, so können Sie die ausgelieferte Sprache mit dem Land des Besuchers vergleichen.

</Question>

<Question title="Kann ich tracken, welche Übersetzungen Nutzern angezeigt werden, ohne Event-Code hinzuzufügen?">

Ja. Wenn `useIntlayer` Inhalte für die Anzeige auflöst, sendet der Interpreter ein `content_exposure`-Event mit dem Dictionary-Key, dem Key-Pfad und der Locale. Gehört der Inhalt zu einem Experiment, kommt die Variante hinzu. Jeder Node zählt einmal pro Page View, Re-Renders blähen die Zahlen also nicht auf. `track()`-Aufrufe schreiben Sie nur für Ziele wie eine Registrierung oder einen Kauf.

</Question>

</FAQ>

## Nützliche Links

- [Dynamische Wörterbücher - Kollektionen & Varianten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/index.md)
- [Intlayer Studio SDK](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)
- [Intlayer Visueller Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)
- [Konfigurationsreferenz](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md)
- [Self-Hosting-Leitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md)
