---
createdAt: 2025-06-18
updatedAt: 2026-12-20
priority: 9
title: "Expo + React Native i18n: vollständiger Übersetzungsleitfaden"
description: "Intlayer in Expo und React Native einrichten: typisierte Inhalte pro Komponente, Erkennung der Gerätesprache, Sprachumschalter und Metro-Bundling."
keywords:
  - Internationalisierung
  - Dokumentation
  - Intlayer
  - React Native
  - Expo
  - JavaScript
slugs:
  - doc
  - environment
  - react-native-and-expo
applicationTemplate: https://github.com/aymericzip/intlayer-react-native-template
applicationShowcase: https://intlayer-react-native.vercel.app
history:
  - version: 9.12.0
    date: 2026-12-12
    changes: "Lokalisierte Expo-Router-Links für im Web bereitgestellte Apps hinzugefügt"
  - version: 9.0.0
    date: 2026-06-25
    changes: "Provider und Hooks direkt aus react-native-intlayer importieren; react-intlayer wird nicht mehr als direkte Abhängigkeit benötigt"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Init-Befehl hinzufügen"
  - version: 6.1.6
    date: 2025-10-02
    changes: "Debug-Abschnitt hinzugefügt"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Initiale Historie"
author: aymericzip
---

# Übersetzen Sie Ihre Expo und React Native App

<Tabs defaultTab="code">
  <Tab label="Code" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-react-native-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalize your application using Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Demo" value="demo">

<iframe
  src="https://intlayer-react-native.vercel.app"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo - intlayer-react-native-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

## Inhaltsverzeichnis

<TOC/>

## Warum Intlayer gegenüber Alternativen?

Im Vergleich zu Hauptlösungen wie „react-native-localize" oder „i18next" ist Intlayer eine Lösung, die über integrierte Optimierungen verfügt wie:

<AccordionGroup>
<Accordion header="Vollständige React Native-Abdeckung">

Intlayer ist für die perfekte Zusammenarbeit mit React Native und Expo optimiert, indem es **Content-Scoping auf Komponentenebene**, **TypeScript-Unterstützung** und alle Funktionen bietet, die für die Skalierung der Internationalisierung (i18n) in mobilen Apps erforderlich sind.

</Accordion>
<Accordion header="Wartbarkeit">

Durch die Festlegung des Inhaltsbereichs Ihrer Anwendung wird die Wartung für umfangreiche Anwendungen erleichtert. Sie können einen einzelnen Feature-Ordner duplizieren oder löschen, ohne die mentale Belastung durch die Überprüfung Ihrer gesamten Inhaltscodebasis auf sich nehmen zu müssen. Darüber hinaus ist Intlayer **vollständig typisiert (fully typed)**, um die Genauigkeit Ihrer Inhalte sicherzustellen.

</Accordion>
<Accordion header="KI-Agent">

Durch die gemeinsame Platzierung von Inhalten **reduziert sich der von Large Language Models (LLMs) benötigte Kontext**. Intlayer verfügt außerdem über eine Reihe von Tools, wie zum Beispiel eine **CLI** zum Testen auf fehlende Übersetzungen,**[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md)** und **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/agent_skills.md)**, um die Entwicklererfahrung (DX) für KI-Agenten noch reibungsloser zu gestalten.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/agent_skills.md)

</Accordion>
<Accordion header="Automatisierung">

Nutzen Sie die Automatisierung, um Ihre CI/CD-Pipeline mit dem LLM Ihrer Wahl auf Kosten Ihres KI-Anbieters zu übersetzen. Intlayer bietet außerdem einen **Compiler** zur Automatisierung der Inhaltsextraktion sowie [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md) zur Unterstützung der **Übersetzung im Hintergrund**.

- [Webplattform](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)

</Accordion>
<Accordion header="Leistung">

Das Verbinden großer JSON-Dateien mit Komponenten kann zu Leistungs- und Reaktivitätsproblemen führen. Intlayer optimiert das Laden Ihrer Inhalte zur Erstellungszeit.

</Accordion>
<Accordion header="Skalierung mit Nicht-Entwickler">

Intlayer ist mehr als nur eine i18n-Lösung. Es bietet einen **selbstgehosteten [visuellen Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)** und **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)**, um Ihnen zu helfen, Ihre mehrsprachigen Inhalte in **Echtzeit** zu verwalten und die Zusammenarbeit mit Übersetzern, Textern und anderen Teammitgliedern reibungslos zu gestalten. Inhalte können lokal und/oder remote gespeichert werden.

- [visuellen Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)

</Accordion>
</AccordionGroup>

<Steps>
<Step number={1} title="Schnelleinrichtung mit `intlayer init`">

Führen Sie den Befehl `init` im Stammverzeichnis Ihres Projekts aus:

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

Er erkennt Ihr Framework und Ihren Paketmanager und führt dann Folgendes aus:

- installiert die Intlayer-Pakete für Ihren Stack
- erstellt die Konfigurationsdatei `intlayer.config.ts`
- fügt die Intlayer-Typen zu `tsconfig.json` und `.intlayer` zu `.gitignore` hinzu
- fügt das Intlayer-Metro-Plugin zu `metro.config.js` hinzu und legt die Datei bei Bedarf an
- registriert die Lint- und Prettier-Plugins von Intlayer, wenn Ihr Projekt ESLint, oxlint oder Prettier verwendet

Mit `--interactive` fragt er außerdem, wie Sie Ihre Inhalte deklarieren, und bietet dann optionale Tools an: KI-Übersetzung, GitHub-Actions-Workflows, Agent-Skills, MCP-Server, VS-Code-Erweiterung und Studio.

> KI-Agenten und CI-Jobs können keine Prompts beantworten: Führen Sie `npx intlayer init` ohne `--interactive` aus.

Der Befehl überspringt, was bereits eingerichtet ist, und kann daher gefahrlos erneut ausgeführt werden. Alle Optionen und Unterbefehle finden Sie in der [Referenz des Befehls `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/init.md).

- [Referenz des Befehls `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/init.md)

Wenn Sie `init` ausgeführt haben, sind die Schritte 2 bis 4 erledigt: Prüfen Sie die generierten Dateien, tragen Sie Ihre Locales in `intlayer.config.ts` ein und fahren Sie mit Schritt 5 fort.

</Step>
<Step number={2} title="Intlayer-Pakete installieren">

Installieren Sie die Pakete mit Ihrem Paketmanager:

```bash packageManager="npm"
npm install intlayer react-native-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer react-native-intlayer
```

```bash packageManager="yarn"
yarn add intlayer react-native-intlayer
```

```bash packageManager="bun"
bun add intlayer react-native-intlayer
```

### Pakete

- **intlayer**  
  Das Kern-i18n-Toolkit für Konfiguration, Wörterbuchinhalte, Typgenerierung und CLI-Befehle.

- **react-native-intlayer**  
  React Native-Integration, die die Kontext-Provider und React-Hooks bereitstellt, die Sie zum Abrufen und Wechseln von Lokalisierungen verwenden, die React Native-Polyfills sowie das Metro-Plugin für die Integration von Intlayer mit dem React Native-Bundler. Alle Exporte aus `react-intlayer` werden erneut exportiert, sodass Sie in einer React Native-App nur dieses eine Paket benötigen.

</Step>
<Step number={3} title="Erstellen Sie eine Intlayer-Konfiguration">

### Architektur

In dieser Architektur stellt `react-native-intlayer` den Root-`IntlayerProvider` und React Native-Hooks bereit, um Übersetzungen über Bildschirme und Komponenten hinweg zu verwalten. Inhaltsdeklarationen befinden sich neben ihren Komponenten.

```bash
.
├── src
│   ├── app
│   │   ├── _layout.tsx               # Root layout with IntlayerProvider
│   │   └── index.tsx
│   └── components
│       ├── HomeScreen.content.ts
│       ├── HomeScreen.tsx
│       └── LocaleSwitcher.tsx
├── app.json
├── intlayer.config.ts
├── metro.config.js
├── package.json
└── tsconfig.json
```

### Konfiguration

In Ihrem Projektstammverzeichnis (oder an einem beliebigen anderen Ort) erstellen Sie eine **Intlayer-Konfigurationsdatei**. Sie könnte wie folgt aussehen:

```ts fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
/**
 * Falls die Locales-Typen nicht verfügbar sind, versuchen Sie, in Ihrer tsconfig.json die moduleResolution auf "bundler" zu setzen
 */
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // ... Fügen Sie hier weitere benötigte Sprachen hinzu
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

Innerhalb dieser Konfiguration können Sie:

- Ihre **Liste der unterstützten Sprachversionen** konfigurieren.
- Eine **Standard**-Sprache festlegen.
- Später können Sie erweiterte Optionen hinzufügen (z. B. Protokolle, benutzerdefinierte Inhaltsverzeichnisse usw.).
- Siehe die [Intlayer Konfigurationsdokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md) für weitere Informationen.

</Step>
<Step number={4} title="Fügen Sie das Metro-Plugin hinzu">

Metro ist der Bundler von Expo und React Native. Fügen Sie das Intlayer-Plugin zu Ihrer `metro.config.js` hinzu:

```js fileName="metro.config.js"
const { getDefaultConfig } = require("expo/metro-config");
const { configMetroIntlayer } = require("react-native-intlayer/metro");

module.exports = (async () => {
  const defaultConfig = getDefaultConfig(__dirname);

  return await configMetroIntlayer(defaultConfig);
})();
```

> `configMetroIntlayer` gibt ein Promise zurück, weil es die Wörterbücher beim Start von Metro baut. `configMetroIntlayerSync` überspringt diesen Build: Verwenden Sie es nur, wenn Sie `npx intlayer build` vor Metro ausführen.

> Metro baut die Wörterbücher nicht neu, wenn sich eine `.content`-Datei ändert. Lassen Sie während der Entwicklung `npx intlayer watch` in einem zweiten Terminal laufen.

</Step>
<Step number={5} title="Fügen Sie den Intlayer-Provider hinzu">

Um die Benutzersprache in Ihrer gesamten Anwendung synchron zu halten, müssen Sie Ihre Root-Komponente mit der `IntlayerProvider`-Komponente aus `react-native-intlayer` umschließen.

> Importieren Sie immer aus `react-native-intlayer`. Dessen `IntlayerProvider` enthält Polyfills für die von Intlayer verwendete Web-API, und das Paket exportiert alle Hooks und Utilities aus `react-intlayer` erneut.

Die Gerätesprache wird mit `expo-localization` gelesen:

```bash
npx expo install expo-localization
```

```tsx fileName="src/app/_layout.tsx" codeFormat={["typescript", "esm"]}
import { getLocales } from "expo-localization";
import { Stack } from "expo-router";
import { type FC } from "react";
import { IntlayerProvider } from "react-native-intlayer";

const getDeviceLocale = () => getLocales()[0]?.languageTag;

const RootLayout: FC = () => (
  <IntlayerProvider defaultLocale={getDeviceLocale()}>
    <Stack />
  </IntlayerProvider>
);

export default RootLayout;
```

</Step>
<Step number={6} title="Deklarieren Sie Ihren Inhalt">

Erstellen Sie **Content-Deklarations**-Dateien an beliebiger Stelle in Ihrem Projekt (häufig innerhalb von `src/`), unter Verwendung eines der von Intlayer unterstützten Dateiendungen:

- `.content.json`
- `.content.jsonc`
- `.content.json5`
- `.content.ts`
- `.content.tsx`
- `.content.js`
- `.content.jsx`
- `.content.mjs`
- `.content.cjs`
- `.content.md`
- `.content.mdx`
- `.content.yaml`
- `.content.yml`
- usw.

> **Expo Router (Web): Behalten Sie `.content.*`-Dateien außerhalb des `app/`-Verzeichnisses.** Expo Router behandelt jede JavaScript/TypeScript-Datei innerhalb von `app/` als Route. Im Web scannt die Routen-Erkennung direkt das Dateisystem und **ignoriert** Metros `resolver.blockList`, sodass eine am selben Ort befindliche `*.content.ts` als Route registriert wird. Eine Datei wie `app/(tabs)/_layout.content.ts` wird sogar als Layout geparst (der `.content`-Teil wird als Plattform-Suffix gelesen), was mit der echten `_layout.tsx` kollidiert und folgenden Fehler auslöst:
>
> ```
> The layouts "./(tabs)/_layout.content.ts" and "./(tabs)/_layout.tsx" conflict on the route "/(tabs)/_layout.content". Remove or rename one of these files.
> ```
>
> Platzieren Sie Ihre Deklarationen in einem Verzeichnis außerhalb von `app/` (zum Beispiel `content/` oder `src/content/`). Intlayer entdeckt `.content.*`-Dateien überall im Projekt, und Wörterbücher werden über ihren `key` referenziert, sodass keine Import-Änderungen erforderlich sind. Nativ ist dies nicht erforderlich (Metros `blockList` verbirgt sie bereits), aber die Verwendung eines Verzeichnisses außerhalb von `app/` sorgt dafür, dass beide Plattformen funktionieren.

Beispiel:

```typescript fileName="src/components/HomeScreen.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const homeScreenContent = {
  key: "home-screen",
  content: {
    title: t({
      en: "Welcome!",
      fr: "Bienvenue!",
      es: "¡Bienvenido!",
    }),
  },
} satisfies Dictionary;

export default homeScreenContent;
```

```json fileName="src/components/HomeScreen.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "home-screen",
  "content": {
    "title": {
      "nodeType": "translation",
      "translation": {
        "en": "Welcome!",
        "fr": "Bienvenue!",
        "es": "¡Bienvenido!"
      }
    }
  }
}
```

> Für Details zu Inhaltsdeklarationen siehe [Intlayer's Inhaltsdokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/content_file.md).

- [Intlayer's Inhaltsdokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/content_file.md)

</Step>
<Step number={7} title="Verwenden Sie Intlayer in Ihren Komponenten">

Verwenden Sie den `useIntlayer` Hook in untergeordneten Komponenten, um lokalisierten Inhalt zu erhalten.

### Beispiel

```tsx fileName="src/components/HomeScreen.tsx" codeFormat={["typescript", "esm"]}
import { type FC } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useIntlayer } from "react-native-intlayer";

export const HomeScreen: FC = () => {
  const { title } = useIntlayer("home-screen");

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
  },
});
```

```tsx fileName="src/app/index.tsx" codeFormat={["typescript", "esm"]}
export { HomeScreen as default } from "@/components/HomeScreen";
```

> `Text` rendert den Inhalt direkt. Props, die nur einen String akzeptieren, etwa `placeholder`, `accessibilityLabel` oder der `title` eines `Button`, brauchen `.value`, zum Beispiel `accessibilityLabel={title.value}`.

> Wenn Ihre App bereits existiert, können Sie den [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md) sowie den [Extraktionsbefehl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/extract.md) verwenden, um Tausende von Komponenten in einer Sekunde zu transformieren.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md)
- [Extraktionsbefehl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/extract.md)

</Step>
<Step number={8} title="Ändern der App-Sprache" isOptional={true}>

Um die Sprache innerhalb Ihrer Komponenten zu wechseln, können Sie die `setLocale`-Methode des `useLocale`-Hooks verwenden:

```tsx fileName="src/components/LocaleSwitcher.tsx" codeFormat={["typescript", "esm"]}
import { type FC } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { getLocaleName } from "intlayer";
import { useLocale } from "react-native-intlayer";

export const LocaleSwitcher: FC = () => {
  const { setLocale, availableLocales } = useLocale();

  return (
    <View style={styles.container}>
      {availableLocales.map((locale) => (
        <TouchableOpacity
          key={locale}
          style={styles.button}
          onPress={() => setLocale(locale)}
        >
          <Text style={styles.text}>{getLocaleName(locale)}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  button: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: "#ddd",
  },
  text: {
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
  },
});
```

Dies löst ein erneutes Rendern aller Komponenten aus, die Intlayer-Inhalte verwenden, und zeigt nun Übersetzungen für die neue Sprache an.

> Siehe die [`useLocale`-Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/react-intlayer/useLocale.md) für weitere Details.

- [`useLocale`-Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/react-intlayer/useLocale.md)

> Auf iOS und Android gibt `getLocaleName` den Locale-Code (`fr`) zurück, bis Sie die Polyfills aus dem Abschnitt Debug hinzufügen.

### Die Locale nach einem Neustart behalten

Auf iOS und Android wird die mit `setLocale` gewählte Locale im Speicher gehalten und geht beim Neustart der App verloren. Um sie zu behalten, speichern Sie sie, zum Beispiel mit AsyncStorage, und geben Sie sie an den Provider zurück:

```bash
npx expo install @react-native-async-storage/async-storage
```

```tsx fileName="src/app/_layout.tsx" codeFormat={["typescript", "esm"]}
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getLocales } from "expo-localization";
import { Stack } from "expo-router";
import { type FC, useEffect, useState } from "react";
import { IntlayerProvider } from "react-native-intlayer";

const LOCALE_STORAGE_KEY = "locale";

const getDeviceLocale = () => getLocales()[0]?.languageTag;

const RootLayout: FC = () => {
  const [locale, setLocale] = useState<string>();

  useEffect(() => {
    AsyncStorage.getItem(LOCALE_STORAGE_KEY).then((storedLocale) => {
      if (storedLocale) setLocale(storedLocale);
    });
  }, []);

  const saveLocale = (newLocale: string) => {
    setLocale(newLocale);
    AsyncStorage.setItem(LOCALE_STORAGE_KEY, newLocale);
  };

  return (
    <IntlayerProvider
      locale={locale}
      defaultLocale={getDeviceLocale()}
      setLocale={saveLocale}
    >
      <Stack />
    </IntlayerProvider>
  );
};

export default RootLayout;
```

</Step>
<Step number={9} title="Expo-Router-Links lokalisieren" isOptional={true}>

Unter iOS und Android reicht `setLocale`: Screens haben keine sichtbare URL. Wenn Sie die App auch im Web bereitstellen, werden die Routen von Expo Router zu URLs. Nehmen Sie die Sprache in die URL auf, damit jede Sprache eine eigene Seite hat, teilbar und indexierbar (`/fr/about`). Dieselben URLs öffnen die App auf Mobilgeräten über Deep Links.

Expo Router kennt keine optionalen Routensegmente, daher enthält jede URL die Sprache. Setzen Sie den Routing-Modus `prefix-all`:

```ts fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-all",
  },
};

export default config;
```

Verschieben Sie Ihre Screens nach `src/app/[locale]/`, lesen Sie die Sprache aus der URL und leiten Sie `/` auf die Sprache des Nutzers um:

```bash
src/app
├── _layout.tsx        # IntlayerProvider, Sprache aus der URL gelesen
├── index.tsx          # Leitet / auf /en, /fr... um
└── [locale]
    ├── index.tsx
    └── about.tsx
```

```tsx fileName="src/app/_layout.tsx" codeFormat={["typescript", "esm"]}
import { getLocales } from "expo-localization";
import { Stack, useGlobalSearchParams } from "expo-router";
import { type FC } from "react";
import { IntlayerProvider } from "react-native-intlayer";

const getDeviceLocale = () => getLocales()[0]?.languageTag;

const RootLayout: FC = () => {
  // Sprache der URL (`/fr/about`), undefined auf `/`
  const { locale } = useGlobalSearchParams<{ locale?: string }>();

  return (
    <IntlayerProvider locale={locale} defaultLocale={getDeviceLocale()}>
      <Stack />
    </IntlayerProvider>
  );
};

export default RootLayout;
```

```tsx fileName="src/app/index.tsx" codeFormat={["typescript", "esm"]}
import { Redirect } from "expo-router";
import { localizeHref } from "intlayer";
import { useLocale } from "react-native-intlayer";

const Index = () => {
  const { locale } = useLocale();

  return <Redirect href={localizeHref("/", locale)} />;
};

export default Index;
```

Lokalisieren Sie dann Ihre Links. Drei Ansätze stehen zur Wahl: eine kleine Komponente (am leichtesten), `localize()` (behält die Typen des Routers) oder die Option `navigation` des Metro-Plugins (keine Imports ändern, für bestehende Apps).

<Tabs group="localized-link">
  <Tab label="Komponente" value="component">

Eine Komponente, die ihr Ziel mit `localizeHref` lokalisiert:

```tsx fileName="src/components/LocalizedLink.tsx" codeFormat={["typescript", "esm"]}
import { Link, type LinkProps } from "expo-router";
import { localizeHref } from "intlayer";
import { type FC } from "react";
import { useLocale } from "react-native-intlayer";

type LocalizedLinkProps = Omit<LinkProps, "href"> & { href: string };

export const LocalizedLink: FC<LocalizedLinkProps> = ({ href, ...props }) => {
  const { locale } = useLocale();

  return <Link {...props} href={localizeHref(href, locale)} />;
};
```

- Externe Links, relative Pfade (`#faq`, `../`) und Dateien (`/logo.png`) bleiben unverändert.

Im Code lokalisieren Sie das Ziel auf dieselbe Weise. Mit dem folgenden Hook führt `router.push("/about")` zu `/fr/about`:

```tsx fileName="src/hooks/useLocalizedRouter.ts" codeFormat={["typescript", "esm"]}
import { useRouter } from "expo-router";
import { localizeHref } from "intlayer";
import { useLocale } from "react-native-intlayer";

export const useLocalizedRouter = () => {
  const router = useRouter();
  const { locale } = useLocale();

  return {
    ...router,
    push: (href: string) => router.push(localizeHref(href, locale)),
    replace: (href: string) => router.replace(localizeHref(href, locale)),
  };
};
```

  </Tab>
  <Tab label="localize()" value="localize">

Umschließen Sie `Link` (`expo-router`) mit `localize`: Props und Typen bleiben erhalten, und interne URLs werden für die aktuelle Sprache lokalisiert. Ein französischsprachiger Nutzer, der auf `/about` tippt, landet auf `/fr/about`.

```tsx fileName="src/components/LocalizedLink.tsx" codeFormat={["typescript", "esm"]}
import { Link } from "expo-router";
import { localize } from "react-native-intlayer/navigation";

export const LocalizedLink = localize(Link);
```

- Externe Links, relative Pfade (`#faq`, `../`) und Dateien (`/logo.png`) bleiben unverändert.
- Übergeben Sie `locale`, um auf eine andere Sprache zu verlinken: `<LocalizedLink href="/about" locale="es">` verlinkt auf `/es/about`. Mit der Sprache in der URL wechseln Sie die Sprache auf diese Weise statt mit `setLocale`: `<LocalizedLink href={pathname} locale="es">`, wobei `pathname` aus `usePathname()` stammt, bleibt auf der aktuellen Seite.
- Objekt-Hrefs behalten ihre Route: `{ pathname: "/[locale]/users/[id]", params: { id } }` erhält den Parameter `locale`. Expo verlangt diese Form für dynamische Routen, wenn Typed Routes aktiviert sind.

`localize` umschließt auch den Router. Mit dem folgenden Hook führt `router.push("/about")` zu `/fr/about`:

```tsx fileName="src/hooks/useLocalizedRouter.ts" codeFormat={["typescript", "esm"]}
import { useRouter } from "expo-router";
import { localize } from "react-native-intlayer/navigation";

export const useLocalizedRouter = localize(useRouter);
```

  </Tab>
  <Tab label="Plugin" value="plugin">

Die Option `navigation` lokalisiert `Link`, `Redirect`, `useRouter` und `router` (`expo-router`), wenn Metro bündelt, nur in Ihrem Code: Die Imports bleiben unverändert, und `<Link href="/about">` führt zu `/fr/about`.

```js fileName="metro.config.js"
const { getDefaultConfig } = require("expo/metro-config");
const { configMetroIntlayer } = require("react-native-intlayer/metro");

module.exports = (async () => {
  const defaultConfig = getDefaultConfig(__dirname);

  return await configMetroIntlayer(defaultConfig, { navigation: true });
})();
```

Mit dem Plugin folgen Links der aktuellen Sprache. Für einen Link zu einer anderen Sprache, etwa in einem Sprachumschalter, verwenden Sie `localize()` und dessen Prop `locale` (vorheriger Tab).

  </Tab>
</Tabs>

</Step>

</Steps>

## TypeScript konfigurieren (wenn Sie TypeScript verwenden)

Intlayer generiert Typdefinitionen in einem versteckten Ordner (standardmäßig `.intlayer`), um die Autovervollständigung zu verbessern und Übersetzungsfehler zu erkennen:

```json5 fileName="tsconfig.json"
{
  // ... Ihre bestehende TS-Konfiguration
  "include": [
    "src", // Ihr Quellcode
    ".intlayer/types/**/*.ts", // <-- sicherstellen, dass die automatisch generierten Typen eingeschlossen sind
    // ... alles andere, was Sie bereits einschließen
  ],
}
```

Dies ermöglicht Funktionen wie:

- **Autovervollständigung** für Ihre Wörterbuchschlüssel.
- **Typprüfung**, die warnt, wenn Sie auf einen nicht existierenden Schlüssel zugreifen oder der Typ nicht übereinstimmt.

## Git-Konfiguration

Um zu vermeiden, dass automatisch generierte Dateien von Intlayer committet werden, fügen Sie Folgendes zu Ihrer `.gitignore` hinzu:

```bash
# Ignoriere die von Intlayer generierten Dateien
.intlayer
```

## VS Code Erweiterung

Um Ihre Entwicklungserfahrung mit Intlayer zu verbessern, können Sie die offizielle **Intlayer VS Code Erweiterung** installieren.

- [Installation aus dem VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

Diese Erweiterung bietet:

- **Autovervollständigung** für Übersetzungsschlüssel.
- **Echtzeit-Fehlererkennung** für fehlende Übersetzungen.
- **Inline-Vorschauen** des übersetzten Inhalts.
- **Schnellaktionen**, um Übersetzungen einfach zu erstellen und zu aktualisieren.

Für weitere Details zur Verwendung der Erweiterung siehe die [Intlayer VS Code Extension Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md).

- [Intlayer VS Code Extension Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md)

## Debug

Checkliste:

- Verwenden Sie die neuesten Versionen von `intlayer` und `react-native-intlayer`.
- Hermes, die JavaScript-Engine von React Native, implementiert weder `Intl.DisplayNames` noch `Intl.ListFormat`. Ohne sie gibt `getLocaleName` den Locale-Code zurück (`fr` statt `Français`). Installieren Sie die FormatJS-Polyfills:

```bash
npx expo install @formatjs/intl-getcanonicallocales @formatjs/intl-locale @formatjs/intl-displaynames @formatjs/intl-listformat
```

Importieren Sie sie dann ganz oben in `src/app/_layout.tsx`, zusammen mit den Daten jeder deklarierten Locale:

```ts fileName="src/app/_layout.tsx"
import "@formatjs/intl-getcanonicallocales/polyfill";
import "@formatjs/intl-locale/polyfill";
import "@formatjs/intl-displaynames/polyfill";
import "@formatjs/intl-displaynames/locale-data/en";
import "@formatjs/intl-displaynames/locale-data/fr";
import "@formatjs/intl-displaynames/locale-data/es";
import "@formatjs/intl-listformat/polyfill";
import "@formatjs/intl-listformat/locale-data/en";
import "@formatjs/intl-listformat/locale-data/fr";
import "@formatjs/intl-listformat/locale-data/es";
```

- Überprüfen Sie Ihre Metro-Konfiguration (Resolver Aliases, Asset Plugins, `tsconfig` Paths), wenn Module nicht aufgelöst werden können.

## Weiterführende Informationen

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md)

Viel Spaß beim Erstellen Ihrer **React Native**-Apps mit voll ausgestatteter i18n durch **Intlayer**!

## Häufig gestellte Fragen

<FAQ>

<Question title="Welche verschiedenen Lösungen gibt es, um eine React-Native- oder Expo-App zu internationalisieren?">

- **`i18n-js`** kombiniert mit `expo-localization`: die historische Kombination, ein einfaches Objekt von Nachrichten ohne Typisierung.
- **`react-i18next`**: der Standard im React-Ökosystem, mit JSON-Namespaces, die zur Laufzeit geladen werden.
- **`Intlayer`**: die fortschrittlichste Lösung. Inhalte werden an beliebiger Stelle in Ihrer Codebase deklariert ([neben jeder Komponente oder zentralisiert](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/per-component_vs_centralized_i18n.md)) und vom Metro-Plugin zur Build-Zeit kompiliert, vollständig typisiert, mit KI-Übersetzung, visuellem Editor und Intlayer Studio.

Auf Mobilgeräten steckt der gesamte Inhalt im Binary der App. Neben seiner Komponente deklariert, verschwindet der Inhalt mit dem Feature, wenn Sie es löschen, und typisierte Schlüssel erkennen einen falschen Schlüssel schon beim Kompilieren. Siehe [warum Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/interest_of_intlayer.md).

- [warum Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/interest_of_intlayer.md)

</Question>
<Question title="Wie viel trägt i18n zur Bundle-Größe meiner App bei?">

Ihr Inhalt steckt im Binary der App, wie bei jedem Katalog: jedes Wörterbuch, in jeder in `intlayer.config.ts` deklarierten Locale. Die [Bundle-Optimierung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/bundle_optimization.md), die im Web ungenutzte Schlüssel und Locales entfernt, läuft mit Metro noch nicht. Deklarieren Sie daher nur die Locales, die Sie ausliefern.

- [Bundle-Optimierung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/bundle_optimization.md)

</Question>
<Question title="Kann ich von `i18n-js` oder `react-i18next` migrieren, ohne meine Komponenten neu zu schreiben?">

Ja, und es gibt zwei Wege. Sie können die Inhalte schrittweise migrieren mit dem [i18n-js-Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/i18n-js.md) oder dem [react-i18next-Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_react-i18next_to_intlayer.md). Oder Sie behalten Ihre aktuelle API vollständig bei: Die [Kompatibilitätsadapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/index.md) stellen genau dieselbe API wie `react-i18next` und `react-intl` bereit, aber aus Intlayer-Wörterbüchern bedient, sodass sich Importe ändern und der Komponentencode nicht.

- [i18n-js-Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/i18n-js.md)
- [react-i18next-Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_react-i18next_to_intlayer.md)
- [Kompatibilitätsadapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/index.md)

</Question>
<Question title="Kann ich meine vorhandenen JSON-Übersetzungsdateien behalten?">

Ja. Das [sync-JSON-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/plugins/sync-json.md) behält Ihre `/messages/{locale}/{namespace}.json`-Dateien als Single Source of Truth und generiert daraus Intlayer-Wörterbücher, in beide Richtungen. Ein [sync-PO-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/plugins/sync-po.md) macht dasselbe für gettext-Kataloge, und [Dateien pro Locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/per_locale_file.md) lassen Sie Inhalte nach Sprache aufteilen, statt Locales in einer Datei zu gruppieren.

- [sync-JSON-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/plugins/sync-json.md)
- [sync-PO-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/plugins/sync-po.md)
- [Dateien pro Locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/per_locale_file.md)

</Question>
<Question title="Muss ich meine Inhalte Schlüssel für Schlüssel umziehen?">

Nein. Führen Sie `npx intlayer extract` aus; Intlayer liest Ihre Quelldateien, zieht die für den Nutzer sichtbaren Strings heraus und schreibt neben jede eine `.content`-Datei, sodass Sie ein Diff prüfen, statt Strings einzeln in einen Katalog zu kopieren. Siehe den [extract-Befehl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/extract.md).

- [extract-Befehl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/extract.md)

Für eine vollständig automatisierte Pipeline macht der [Intlayer-Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md) dasselbe zur Build-Zeit auf JSX-, TSX-, Vue- und Svelte-Quellcode und generiert die Wörterbücher bei jeder Änderung, sodass es keine von Hand zu pflegenden Schlüssel gibt. Er arbeitet mit statischer Analyse, sodass Strings, die nur zur Laufzeit existieren, unerreichbar bleiben, und er braucht einige Annotationen, um für den Nutzer sichtbaren Text von Anwendungslogik zu unterscheiden.

- [Intlayer-Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md)

</Question>
<Question title="Welches Editor- und KI-Agenten-Tooling ist verfügbar?">

Fünf Bausteine, alle optional:

- **[VS-Code-Erweiterung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md)**: von einem `useIntlayer`-Schlüssel zur Inhaltsdatei springen, die ihn deklariert, Inhalte aus einer Komponente extrahieren und build, fill, test, push und pull über die Befehlspalette oder einen eigenen Intlayer-Tab ausführen.
- **[LSP-Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/lsp.md)**: dieselbe Wahrnehmung in jedem Editor, der LSP spricht, mit „Gehe zu Definition“, „Alle Referenzen suchen“, Hover-Vorschauen eines übersetzten Werts, Autovervollständigung von Schlüsseln und Feldern sowie einer Warnung, wenn ein Schlüssel nirgends deklariert ist. Es löst außerdem `i18next`-, `react-i18next`-, `next-intl`- und `use-intl`-Aufrufe auf, was bei der Migration hilft.
- **[MCP-Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md)**: stellt die Intlayer-Dokumentation und -CLI für Cursor, VS Code, Claude Desktop, Claude Code und ChatGPT bereit, sodass ein Assistent aus der aktuellen Doku antwortet statt zu raten und Befehle wie `intlayer fill` selbst ausführen kann.
- **[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/agent_skills.md)**: fokussierte Skills wie `intlayer-config`, `intlayer-cli` und `intlayer-content` sowie eines pro Framework, die einem Agenten Ihr Routing-Setup und die Inhaltsknoten-Typen beibringen.
- **[ESLint-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/eslint.md)**: `no-raw-text` markiert fest kodierte Strings, mit weiteren Regeln für statische Wörterbuchschlüssel und ungenutzte Inhalte.

</Question>
<Question title="Funktioniert Intlayer mit Expo und dem Metro-Bundler?">

Ja. Schritt 4 fügt das Metro-Plugin hinzu, das Ihre Wörterbücher beim Start von Metro baut. Metro baut sie nicht neu, wenn sich eine `.content`-Datei ändert. Lassen Sie daher während der Entwicklung `npx intlayer watch` laufen. Es funktioniert sowohl in Expo Go als auch in Development Builds.

</Question>
<Question title="Wie erkenne ich die Gerätesprache?">

Lesen Sie sie aus `expo-localization` und übergeben Sie sie `IntlayerProvider` als `defaultLocale`, wie in Schritt 5. Ein Tag wie `en-US` wird zu `en` aufgelöst, und eine nicht deklarierte Sprache fällt auf Ihre Standard-Locale zurück. Schritt 8 zeigt, wie Sie die Wahl des Nutzers nach einem Neustart behalten.

</Question>
<Question title="Wie ändere ich die App-Sprache zur Laufzeit?">

Schritt 8 behandelt das. `useLocale` stellt die aktive Locale, die deklarierten Locales und einen Setter bereit, und die Komponenten, die Inhalte lesen, rendern sofort neu, sodass sich die Sprache ändert, ohne die App neu zu starten.

</Question>
<Question title="Wie unterstütze ich Rechts-nach-links-Sprachen wie Arabisch oder Hebräisch?">

Verwenden Sie `getHTMLTextDir`, um zu wissen, ob die aktive Locale von rechts nach links läuft, und wenden Sie es über den React-Native-`I18nManager` an. Beachten Sie, dass React Native für einen vollständigen RTL-Layout-Wechsel ein Neuladen benötigt, sodass die meisten Apps den Nutzer einmal fragen, wenn er eine RTL-Sprache auswählt.

</Question>
<Question title="Wie übersetze ich die App automatisch mit KI?">

Führen Sie `npx intlayer fill` aus, das fehlende Übersetzungen mit dem LLM Ihrer Wahl unter Verwendung Ihres eigenen Anbieters und API-Schlüssels füllt, und `--git-diff` beschränkt den Lauf auf die im Branch geänderten Inhalte. Siehe den [fill-Befehl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/fill.md) und die [CI/CD-Integration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/CI_CD.md).

- [fill-Befehl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/fill.md)
- [CI/CD-Integration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/CI_CD.md)

</Question>
<Question title="Unterstützt Intlayer Pluralformen, Genus und Rich Text?">

Ja: [Pluralformen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/plurial.md), [genusbasierte Inhalte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/gender.md), Bedingungen, [Einfügungen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/insertion.md), [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/markdown.md) und [Formatter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/formatters.md) für Zahlen, Daten und Währungen.

- [Pluralformen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/plurial.md)
- [genusbasierte Inhalte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/gender.md)
- [Einfügungen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/markdown.md)
- [Formatter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/formatters.md)

</Question>
<Question title="Wie können Übersetzer die Inhalte bearbeiten, ohne den Code anzufassen?">

Über den [visuellen Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md), der auf Ihrer eigenen Infrastruktur läuft und es jedem ermöglicht, Text direkt in der laufenden App zu bearbeiten, oder [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md), das Inhalte auslagert, sodass sie sich ohne Deployment ändern können.

- [visuellen Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)

</Question>
<Question title="Ist Intlayer kostenlos und Open Source?">

Ja, unter der Apache-2.0-Lizenz, kommerzielle Nutzung eingeschlossen. Das gehostete Studio ist ein optionaler kostenpflichtiger Dienst, der auch [selbst gehostet](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md) werden kann.

- [selbst gehostet](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md)

</Question>

</FAQ>
