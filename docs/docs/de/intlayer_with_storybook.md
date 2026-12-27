---
createdAt: 2026-03-20
updatedAt: 2026-12-26
priority: 6
title: "Storybook i18n - Vollständiger Leitfaden zur Übersetzung Ihrer App"
description: "Intlayer in Storybook einrichten: mehrsprachige Story-Decorators und Sprachwechsel, mit denselben typisierten Inhalten wie Ihre App."
keywords:
  - Internationalisierung
  - Dokumentation
  - Intlayer
  - Storybook
  - React
  - i18n
  - TypeScript
  - Vite
  - Webpack
slugs:
  - doc
  - storybook
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Inhaltsregeln statt `contentDir` und `compiler.output` verwenden"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Aktualisieren der Solid useIntlayer API-Nutzung auf direkten Eigenschaftszugriff"
  - version: 8.4.5
    date: 2026-03-20
    changes: "Init doc"
author: aymericzip
---

# Intlayer mit Storybook

## Inhaltsverzeichnis

<TOC/>

## Warum Intlayer gegenüber Alternativen?

Im Vergleich zu `storybook-react-i18next` oder `i18next` bringt Intlayer diese Optimierungen mit:

<AccordionGroup>
<Accordion header="Vollständige Storybook-Abdeckung">

**Mehrsprachige Story-Decorators**, **Sprachwechsel** und alles, was Sie brauchen, um die Internationalisierung (i18n) auf ein ganzes Design-System auszuweiten.

</Accordion>
<Accordion header="Bundle-Größe">

Statt riesiger JSON-Dateien laden Seiten nur den benötigten Inhalt. Das hilft, **Bundle- und Seitengröße zu reduzieren**.

</Accordion>
<Accordion header="Wartbarkeit">

Inhalte sind pro Feature abgegrenzt, was die **Wartung großer Anwendungen erleichtert**: Duplizieren oder löschen Sie einen Feature-Ordner, ohne Ihre gesamte Content-Codebase zu prüfen. Die Inhalte sind außerdem **vollständig typisiert**.

</Accordion>
<Accordion header="KI-Agent">

Am selben Ort abgelegte Inhalte **verringern den Kontext**, den ein Large Language Model (LLM) braucht. Eine **CLI**, die auf fehlende Übersetzungen prüft, sowie **LSP**, **MCP** und **Agent Skills** machen die Developer Experience (DX) für KI-Agenten reibungsloser.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/agent_skills.md)

</Accordion>
<Accordion header="Automatisierung">

Übersetzen Sie in Ihrer CI/CD-Pipeline mit dem LLM Ihrer Wahl, zu den Kosten Ihres KI-Anbieters. Ein **Compiler** automatisiert die Inhaltsextraktion, und Intlayer Studio hilft, **im Hintergrund zu übersetzen**.

- [Webplattform](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)

</Accordion>
<Accordion header="Leistung">

Riesige, an Komponenten angebundene JSON-Dateien können Performance und Reaktivität beeinträchtigen. Intlayer optimiert das Laden der Inhalte zur Build-Zeit.

</Accordion>
<Accordion header="Skalierung mit Nicht-Entwickler">

Mit einem **selbstgehosteten visuellen Editor** und **Intlayer Studio** verwalten Übersetzer, Texter und Teammitglieder mehrsprachige Inhalte mit Ihnen in **Echtzeit**. Inhalte können lokal und/oder remote gespeichert werden.

- [visuellen Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)

![Visueller Editor: ein in der App ausgewählter Text mit seinen Werten auf Englisch, Französisch und Spanisch in einem Seitenpanel](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

</Accordion>
</AccordionGroup>

## Warum Intlayer mit Storybook verwenden?

Storybook dient dazu, UI-Komponenten isoliert zu entwickeln und zu dokumentieren. Mit Intlayer können Sie:

- **Jede Sprache** über einen Umschalter in der Toolbar in der Vorschau anzeigen.
- **Fehlende Übersetzungen finden**, bevor sie in die Produktion gelangen.
- **Mehrsprachige Komponenten dokumentieren**, mit typsicheren Inhalten statt fest kodierter Strings.

## Schritt-für-Schritt-Einrichtung

<Tabs>
<Tab value="Vite Setup">

<Steps>
<Step number={1} title="Abhängigkeiten installieren">

```bash packageManager="npm"
npm install intlayer react-intlayer
npm install vite-intlayer --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer
pnpm add vite-intlayer --save-dev
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer
yarn add vite-intlayer --save-dev
```

```bash packageManager="bun"
bun add intlayer react-intlayer
bun add vite-intlayer --dev
```

| Paket            | Rolle                                                       |
| ---------------- | ----------------------------------------------------------- |
| `intlayer`       | Kern - Konfiguration, Inhaltskompilierung, CLI              |
| `react-intlayer` | React-Bindings - `IntlayerProvider`, `useIntlayer`-Hook     |
| `vite-intlayer`  | Vite-Plugin - überwacht und kompiliert Inhaltsdeklarationen |

</Step>
<Step number={2} title="Eine Intlayer-Konfiguration erstellen">

Erstellen Sie `intlayer.config.ts` im Stammverzeichnis Ihres Projekts (oder Ihres Design-System-Pakets):

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // weitere Sprachen nach Bedarf hinzufügen
    ],
    defaultLocale: Locales.ENGLISH,
  },
  // Optional: *.content.ts-Dateien nur unter ./src suchen
  content: [{ content: "/src/**/*.content.*" }],
};

export default config;
```

> Alle Optionen stehen in der Konfigurationsreferenz.

- [Konfigurationsreferenz](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md)

</Step>
<Step number={3} title="Das Vite-Plugin zu Storybook hinzufügen">

Erweitern Sie die Vite-Konfiguration von Storybook über den `viteFinal`-Hook um das `intlayer()`-Plugin:

```typescript fileName=".storybook/main.ts" codeFormat="typescript"
import type { StorybookConfig } from "@storybook/react-vite";
import { defineConfig, mergeConfig } from "vite";
import { intlayer } from "vite-intlayer";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(js|jsx|ts|tsx)"],
  addons: [
    "@storybook/addon-essentials",
    // …weitere Addons
  ],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },

  async viteFinal(baseConfig, { configType }) {
    const env = {
      command: configType === "DEVELOPMENT" ? "serve" : "build",
      mode: configType === "DEVELOPMENT" ? "development" : "production",
    } as const;

    const viteConfig = defineConfig(() => ({
      plugins: [
        intlayer({
          proxy: {
            ignore: (req) => req.url?.startsWith("/api"),
          },
        }),
      ],
    }));

    return mergeConfig(baseConfig, viteConfig(env));
  },
};

export default config;
```

`intlayer()` überwacht Ihre `*.content.ts`-Dateien und baut die Wörterbücher bei Änderungen neu.

</Step>
<Step number={4} title="Den `IntlayerProvider`-Decorator und eine Sprach-Toolbar hinzufügen">

Binden Sie in der `preview`-Datei jede Story in den `IntlayerProvider` ein und fügen Sie der Toolbar einen Sprachumschalter hinzu:

```tsx fileName=".storybook/preview.tsx" codeFormat="typescript"
import type { Preview, StoryContext } from "@storybook/react";
import { IntlayerProvider } from "react-intlayer";

const preview: Preview = {
  // Jede Story in den IntlayerProvider einbinden
  decorators: [
    (Story, context: StoryContext) => {
      const locale = context.globals.locale ?? "en";
      return (
        <IntlayerProvider locale={locale}>
          <Story />
        </IntlayerProvider>
      );
    },
  ],

  // Einen Sprachumschalter in der Storybook-Toolbar bereitstellen
  globalTypes: {
    locale: {
      description: "Aktive Sprache",
      defaultValue: "en",
      toolbar: {
        title: "Sprache",
        icon: "globe",
        items: [
          { value: "en", title: "English" },
          { value: "fr", title: "Français" },
          { value: "es", title: "Español" },
        ],
        dynamicTitle: true,
      },
    },
  },

  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;
```

> Die `locale`-Werte müssen mit den in Ihrer `intlayer.config.ts` deklarierten Sprachen übereinstimmen.

</Step>
</Steps>
</Tab>
<Tab value="Webpack Setup">
<Steps>
<Step number={1} title="Abhängigkeiten installieren">

```bash packageManager="npm"
npm install intlayer react-intlayer
npm install @intlayer/webpack --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer
pnpm add @intlayer/webpack --save-dev
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer
yarn add @intlayer/webpack --save-dev
```

```bash packageManager="bun"
bun add intlayer react-intlayer
bun add @intlayer/webpack --dev
```

</Step>
<Step number={2} title="Eine Intlayer-Konfiguration erstellen">

Erstellen Sie eine `intlayer.config.ts` im Stammverzeichnis Ihres Projekts:

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [{ content: "/src/**/*.content.*" }],
};

export default config;
```

</Step>
<Step number={3} title="Storybook-Webpack konfigurieren">

Mit einem Webpack-Builder (z. B. `@storybook/react-webpack5`) fügen Sie das Intlayer-Plugin über `webpackFinal` hinzu:

```typescript fileName=".storybook/main.ts" codeFormat="typescript"
import type { StorybookConfig } from "@storybook/react-webpack5";
import { IntlayerPlugin } from "@intlayer/webpack";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(js|jsx|ts|tsx)"],
  addons: ["@storybook/addon-essentials"],
  framework: {
    name: "@storybook/react-webpack5",
    options: {},
  },

  webpackFinal: async (baseConfig) => {
    baseConfig.plugins = [...(baseConfig.plugins ?? []), new IntlayerPlugin()];
    return baseConfig;
  },
};

export default config;
```

</Step>
<Step number={4} title="Den `IntlayerProvider`-Decorator und eine Sprach-Toolbar hinzufügen">

Fügen Sie denselben Decorator und dieselbe globale Sprachvariable in `.storybook/preview.tsx` hinzu:

```tsx fileName=".storybook/preview.tsx" codeFormat="typescript"
import type { Preview, StoryContext } from "@storybook/react";
import { IntlayerProvider } from "react-intlayer";

const preview: Preview = {
  decorators: [
    (Story, context: StoryContext) => {
      const locale = context.globals.locale ?? "en";
      return (
        <IntlayerProvider locale={locale}>
          <Story />
        </IntlayerProvider>
      );
    },
  ],

  globalTypes: {
    locale: {
      description: "Aktive Sprache",
      defaultValue: "en",
      toolbar: {
        title: "Sprache",
        icon: "globe",
        items: [
          { value: "en", title: "English" },
          { value: "fr", title: "Français" },
          { value: "es", title: "Español" },
        ],
        dynamicTitle: true,
      },
    },
  },
};

export default preview;
```

</Step>
</Steps>
</Tab>
</Tabs>

## Inhalte deklarieren

Erstellen Sie neben jeder Komponente eine `*.content.ts`-Datei. Intlayer erkennt sie bei der Kompilierung.

```typescript fileName="src/components/CopyButton/CopyButton.content.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type Dictionary, t } from "intlayer";

const copyButtonContent = {
  key: "copy-button",
  content: {
    label: t({
      en: "Copy content",
      fr: "Copier le contenu",
      es: "Copiar contenido",
    }),
  },
} satisfies Dictionary;

export default copyButtonContent;
```

> Weitere Formate und Funktionen finden Sie in der Dokumentation zur Inhaltsdeklaration.

- [Dokumentation zur Inhaltsdeklaration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/content_file.md)

## Verwendung von `useIntlayer` in einer Komponente

```tsx fileName="src/components/CopyButton/index.tsx" codeFormat="typescript"
"use client";

import { type FC } from "react";
import { useIntlayer } from "react-intlayer";

type CopyButtonProps = {
  content: string;
};

export const CopyButton: FC<CopyButtonProps> = ({ content }) => {
  const { label } = useIntlayer("copy-button");

  return (
    <button
      onClick={() => navigator.clipboard.writeText(content)}
      aria-label={label.value}
      title={label.value}
    >
      Kopieren
    </button>
  );
};
```

`useIntlayer` gibt das Wörterbuch für die Sprache des nächsten `IntlayerProvider` zurück. Ein Sprachwechsel in der Toolbar rendert die Story mit dieser Übersetzung neu.

## Schreiben von Stories für internationalisierte Komponenten

Mit dem Decorator bleiben Ihre Stories unverändert. Die Toolbar legt die Sprache der gesamten Vorschau fest:

```tsx fileName="src/components/CopyButton/CopyButton.stories.tsx" codeFormat="typescript"
import type { Meta, StoryObj } from "@storybook/react";
import { CopyButton } from ".";

const meta: Meta<typeof CopyButton> = {
  title: "Components/CopyButton",
  component: CopyButton,
  tags: ["autodocs"],
  argTypes: {
    content: { control: "text" },
  },
};

export default meta;
type Story = StoryObj<typeof CopyButton>;

/** Standard-Story - wechseln Sie die Sprache in der Toolbar, um die Übersetzungen anzuzeigen. */
export const Default: Story = {
  args: {
    content: "npm install intlayer react-intlayer",
  },
};

/** Rendert den Button innerhalb eines Codeblocks, ein häufiger Anwendungsfall in der Praxis. */
export const InsideCodeBlock: Story = {
  render: (args) => (
    <div style={{ position: "relative", display: "inline-block" }}>
      <pre style={{ background: "#1e1e1e", color: "#fff", padding: "1rem" }}>
        <code>{args.content}</code>
      </pre>
      <div style={{ position: "absolute", top: 8, right: 8 }}>
        <CopyButton content={args.content} />
      </div>
    </div>
  ),
  args: {
    content: "npx intlayer init",
  },
};
```

> Stories erben die globale `locale`-Variable der Toolbar, sodass Sie jede Sprache prüfen können, ohne den Story-Code anzufassen.

## Übersetzungen in Stories testen

Prüfen Sie mit den `play`-Funktionen von Storybook den übersetzten Text, der für eine bestimmte Sprache gerendert wird:

```tsx fileName="src/components/CopyButton/CopyButton.stories.tsx" codeFormat="typescript"
import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "@storybook/test";
import { CopyButton } from ".";

const meta: Meta<typeof CopyButton> = {
  title: "Components/CopyButton",
  component: CopyButton,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof CopyButton>;

export const AccessibleLabel: Story = {
  args: { content: "Hello World" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button");

    // Überprüfen, ob der Button einen nicht leeren zugänglichen Namen hat
    await expect(button).toHaveAccessibleName();
    // Überprüfen, ob der Button nicht deaktiviert ist
    await expect(button).not.toBeDisabled();
    // Tastaturzugänglichkeit überprüfen
    button.focus();
    await expect(button).toHaveFocus();
  },
};
```

## Häufig gestellte Fragen

<FAQ>

<Question title="Wie zeige ich in Storybook eine Vorschau für Rechts-nach-links-Sprachen wie Arabisch an?">

Fügen Sie die Locale zu `intlayer.config.ts` und zu den `items` der Toolbar hinzu und setzen Sie dann in Ihrem Decorator die Textrichtung mit `getHTMLTextDir`:

```tsx fileName=".storybook/preview.tsx"
import { getHTMLTextDir } from "intlayer";

<IntlayerProvider locale={locale}>
  <div dir={getHTMLTextDir(locale)}>
    <Story />
  </div>
</IntlayerProvider>;
```

</Question>

<Question title="Warum werden meine Übersetzungen in Storybook nicht angezeigt?">

Prüfen Sie, dass das Intlayer-Plugin in `viteFinal` oder `webpackFinal` hinzugefügt ist. Stellen Sie dann sicher, dass Ihre `*.content.*`-Dateien zum Muster `content` von `intlayer.config.ts` passen (`/src/**` in diesem Leitfaden) und jeder Wert der Toolbar eine deklarierte Locale ist. Stories brauchen außerdem den Decorator mit `IntlayerProvider`.

</Question>

<Question title="Kann ich übersetzte Inhalte zwischen meiner App und dem Storybook meines Design-Systems teilen?">

Ja. Jede Komponente hält ihre Inhalte in einer `.content.ts`-Datei daneben, und Storybook liest sie mit demselben Hook `useIntlayer` wie die App. Stories brauchen keine Kopie der Übersetzungen: Die Toolbar übergibt die Locale an `IntlayerProvider`, und die Komponente rendert mit dem passenden Text neu. Legen Sie in einem Monorepo `intlayer.config.ts` in das Package des Design-Systems.

</Question>

</FAQ>

## Zusätzliche Ressourcen

- [Intlayer Konfigurationsreferenz](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md)
- [Dokumentation zur Inhaltsdeklaration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/content_file.md)
- [Intlayer CLI-Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md)
- [Storybook-Dokumentation](https://storybook.js.org/docs)
