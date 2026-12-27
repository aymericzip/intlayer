---
createdAt: 2026-03-20
updatedAt: 2026-12-26
priority: 6
title: "Storybook i18n - Guía completa para traducir tu aplicación"
description: "Configura Intlayer en Storybook: decoradores de historias multilingües y cambio de locale, con el mismo contenido tipado que tu app."
keywords:
  - Internacionalización
  - Documentación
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
    changes: "Usar reglas de contenido en lugar de `contentDir` y `compiler.output`"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Actualizar el uso de la API useIntlayer de Solid para el acceso directo a las propiedades"
  - version: 8.4.5
    date: 2026-03-20
    changes: "Init doc"
author: aymericzip
---

# Intlayer con Storybook

## Tabla de Contenidos

<TOC/>

## ¿Por qué Intlayer en lugar de alternativas?

Frente a `storybook-react-i18next` o `i18next`, Intlayer incluye estas optimizaciones:

<AccordionGroup>
<Accordion header="Cobertura completa de Storybook">

**Decoradores de historias multilingües**, **cambio de idioma** y lo necesario para escalar la internacionalización (i18n) en todo un sistema de diseño.

</Accordion>
<Accordion header="Tamaño del bundle">

Las páginas cargan solo el contenido necesario en lugar de archivos JSON masivos, lo que ayuda a **reducir el tamaño del bundle y de las páginas**.

</Accordion>
<Accordion header="Mantenibilidad">

El contenido se delimita por funcionalidad, lo que **facilita el mantenimiento** de aplicaciones grandes: duplica o elimina la carpeta de una funcionalidad sin revisar toda tu codebase de contenido. Además, el contenido está **completamente tipado**.

</Accordion>
<Accordion header="Agente de IA">

El contenido colocalizado **reduce el contexto** que necesita un modelo de lenguaje grande (LLM). Una **CLI** que comprueba traducciones faltantes, junto con **LSP**, **MCP** y **agent skills**, hacen más fluida la experiencia del desarrollador (DX) para los agentes de IA.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/agent_skills.md)

</Accordion>
<Accordion header="Automatización">

Traduce en tu pipeline de CI/CD con el LLM que elijas, al costo de tu proveedor de IA. Un **compilador** automatiza la extracción de contenido e Intlayer Studio ayuda a **traducir en segundo plano**.

- [plataforma web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)

</Accordion>
<Accordion header="Rendimiento">

Conectar archivos JSON masivos a los componentes puede perjudicar el rendimiento y la reactividad. Intlayer optimiza la carga del contenido en tiempo de compilación.

</Accordion>
<Accordion header="Escalar con no desarrolladores">

Un **editor visual autohospedado** e **Intlayer Studio** permiten a traductores, redactores y compañeros gestionar contigo el contenido multilingüe en **tiempo real**. El contenido se puede almacenar de forma local y/o remota.

- [Editor visual de Intlayer: edita el contenido en contexto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)

![Editor visual: un texto seleccionado en la aplicación, con sus valores en inglés, francés y español en un panel lateral](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

</Accordion>
</AccordionGroup>

## ¿Por qué usar Intlayer con Storybook?

Storybook sirve para desarrollar y documentar componentes de UI de forma aislada. Con Intlayer puedes:

- **Previsualizar cada idioma** en el canvas desde un selector de la barra de herramientas.
- **Detectar traducciones faltantes** antes de producción.
- **Documentar componentes multilingües** con contenido tipado en lugar de strings codificados.

## Configuración Paso a Paso

<Tabs>
<Tab value="Vite Setup">

<Steps>
<Step number={1} title="Instalar Dependencias">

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

| Paquete          | Rol                                                          |
| ---------------- | ------------------------------------------------------------ |
| `intlayer`       | Núcleo - configuración, compilación de contenido, CLI        |
| `react-intlayer` | Enlaces para React - `IntlayerProvider`, hook `useIntlayer`  |
| `vite-intlayer`  | Complemento de Vite - vigila y compila archivos de contenido |

</Step>
<Step number={2} title="Crear una Configuración de Intlayer">

Crea `intlayer.config.ts` en la raíz de tu proyecto (o de tu paquete de sistema de diseño):

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // agrega más idiomas según sea necesario
    ],
    defaultLocale: Locales.ENGLISH,
  },
  // Opcional: buscar los archivos *.content.ts solo en ./src
  content: [{ content: "/src/**/*.content.*" }],
};

export default config;
```

> Todas las opciones están en la referencia de configuración.

- [referencia de configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md)

</Step>
<Step number={3} title="Agregar el Complemento de Vite a Storybook">

Extiende la configuración de Vite de Storybook con el complemento `intlayer()` mediante el hook `viteFinal`:

```typescript fileName=".storybook/main.ts" codeFormat="typescript"
import type { StorybookConfig } from "@storybook/react-vite";
import { defineConfig, mergeConfig } from "vite";
import { intlayer } from "vite-intlayer";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(js|jsx|ts|tsx)"],
  addons: [
    "@storybook/addon-essentials",
    // …otros complementos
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

`intlayer()` vigila tus archivos `*.content.ts` y regenera los diccionarios cuando cambian.

</Step>
<Step number={4} title="Agregar el Decorador `IntlayerProvider` y una Barra de Herramientas de Idioma">

En el archivo `preview`, envuelve cada historia con `IntlayerProvider` y añade un selector de idioma a la barra de herramientas:

```tsx fileName=".storybook/preview.tsx" codeFormat="typescript"
import type { Preview, StoryContext } from "@storybook/react";
import { IntlayerProvider } from "react-intlayer";

const preview: Preview = {
  // Envolver cada historia dentro del IntlayerProvider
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

  // Exponer un selector de idioma en la barra de herramientas de Storybook
  globalTypes: {
    locale: {
      description: "Idioma activo",
      defaultValue: "en",
      toolbar: {
        title: "Idioma",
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

> Los valores de `locale` deben coincidir con los idiomas declarados en tu `intlayer.config.ts`.

</Step>
</Steps>
</Tab>
<Tab value="Webpack Setup">
<Steps>
<Step number={1} title="Instalar Dependencias">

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
<Step number={2} title="Crear una Configuración de Intlayer">

Crea `intlayer.config.ts` en la raíz de tu proyecto:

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
<Step number={3} title="Configurar el Webpack de Storybook">

Con un builder Webpack (por ejemplo, `@storybook/react-webpack5`), agrega el complemento de Intlayer mediante `webpackFinal`:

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
<Step number={4} title="Agregar el Decorador `IntlayerProvider` y una Barra de Herramientas de Idioma">

Agrega el mismo decorador y el mismo global de idioma en `.storybook/preview.tsx`:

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
      description: "Idioma activo",
      defaultValue: "en",
      toolbar: {
        title: "Idioma",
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

## Declaración de Contenido

Crea un archivo `*.content.ts` junto a cada componente. Intlayer lo detecta al compilar.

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

> Los demás formatos y funciones están en la documentación de declaración de contenido.

- [documentación de declaración de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/content_file.md)

## Uso de `useIntlayer` en un Componente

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
      Copiar
    </button>
  );
};
```

`useIntlayer` devuelve el diccionario del idioma del `IntlayerProvider` más cercano. Cambiar el idioma en la barra de herramientas vuelve a renderizar la historia con esa traducción.

## Escritura de Historias para Componentes Internacionalizados

Con el decorador en su lugar, las historias no cambian. La barra de herramientas fija el idioma de todo el canvas:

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

/** Historia predeterminada - cambia el idioma en la barra de herramientas para previsualizar las traducciones. */
export const Default: Story = {
  args: {
    content: "npm install intlayer react-intlayer",
  },
};

/** Renderiza el botón dentro de un bloque de código, un caso de uso común en el mundo real. */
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

> Las historias heredan el global `locale` de la barra de herramientas, así que puedes verificar cada idioma sin tocar el código de las historias.

## Prueba de Traducciones en Historias

Usa las funciones `play` de Storybook para comprobar el texto traducido que se renderiza en un idioma determinado:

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

    // Verificar que el botón tenga un nombre accesible no vacío
    await expect(button).toHaveAccessibleName();
    // Verificar que el botón no esté deshabilitado
    await expect(button).not.toBeDisabled();
    // Verificar la accesibilidad del teclado
    button.focus();
    await expect(button).toHaveFocus();
  },
};
```

## Preguntas frecuentes

<FAQ>

<Question title="¿Cómo previsualizo idiomas de derecha a izquierda, como el árabe, en Storybook?">

Añade el idioma a `intlayer.config.ts` y a los `items` de la barra de herramientas, y define la dirección del texto en tu decorator con `getHTMLTextDir`:

```tsx fileName=".storybook/preview.tsx"
import { getHTMLTextDir } from "intlayer";

<IntlayerProvider locale={locale}>
  <div dir={getHTMLTextDir(locale)}>
    <Story />
  </div>
</IntlayerProvider>;
```

</Question>

<Question title="¿Por qué no se muestran mis traducciones en Storybook?">

Comprueba que el plugin de Intlayer está añadido en `viteFinal` o `webpackFinal`. Después confirma que tus archivos `*.content.*` coinciden con el patrón `content` de `intlayer.config.ts` (`/src/**` en esta guía), y que cada valor de la barra de herramientas es un idioma declarado. Las stories también necesitan el decorator `IntlayerProvider`.

</Question>

<Question title="¿Puedo compartir contenido traducido entre mi aplicación y el Storybook de mi design system?">

Sí. Cada componente guarda su contenido en un archivo `.content.ts` a su lado, y Storybook lo lee con el mismo hook `useIntlayer` que la aplicación. Las stories no necesitan una copia de las traducciones: la barra de herramientas pasa el idioma a `IntlayerProvider` y el componente se vuelve a renderizar con el texto correspondiente. En un monorepo, coloca `intlayer.config.ts` en el paquete del design system.

</Question>

</FAQ>

## Recursos Adicionales

- [Referencia de configuración de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md)
- [Documentación de declaración de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/content_file.md)
- [Documentación de la CLI de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/index.md)
- [Documentación de Storybook](https://storybook.js.org/docs)
