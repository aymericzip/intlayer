---
createdAt: 2025-03-09
updatedAt: 2026-12-26
priority: 3
title: "Lynx + React i18n - Guía completa para traducir tu aplicación"
description: "Configura Intlayer en una app móvil Lynx y React: contenido tipado por componente, detección de la locale del dispositivo y selector de idioma."
keywords:
  - Internacionalización
  - Documentación
  - Intlayer
  - Vite
  - React
  - Lynx
  - JavaScript
slugs:
  - doc
  - environment
  - lynx-and-react
applicationTemplate: https://github.com/aymericzip/intlayer-lynx-template
history:
  - version: 8.9.0
    date: 2026-05-04
    changes: "Actualizar el uso de la API useIntlayer de Solid para el acceso directo a las propiedades"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Agregar comando init"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historial inicial"
author: aymericzip
---

# Traduce tu Lynx and React mobile app con Intlayer

Consulta [Application Template](https://github.com/aymericzip/intlayer-lynx-template) en GitHub.

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-lynx-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Cómo internacionalizar tu aplicación usando Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

## ¿Por qué Intlayer en lugar de alternativas?

Qué hace Intlayer de forma distinta a `react-native-localize` e `i18next`:

<AccordionGroup>
<Accordion header="Soporte completo de Lynx">

**Contenido declarado por componente**, **soporte de TypeScript** y todo lo necesario para escalar la internacionalización (i18n) en aplicaciones Lynx y React.

</Accordion>
<Accordion header="Tamaño del bundle">

Durante el build, el plugin de Lynx elimina de tu bundle el código de Intlayer que tu contenido y tu configuración no usan.

</Accordion>
<Accordion header="Mantenibilidad">

Cada funcionalidad guarda su contenido en su propia carpeta. Duplica o elimina la carpeta, y las traducciones van con ella. El contenido está tipado: una clave incorrecta aparece como error de tipo.

</Accordion>
<Accordion header="Agente de IA">

Tu agente encuentra un componente y su texto uno al lado del otro, así que necesita menos contexto. La CLI detecta las traducciones que faltan, y estas herramientas dan al agente la documentación y los comandos:

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/agent_skills.md)

</Accordion>
<Accordion header="Automatización">

`intlayer fill` traduce el contenido que falta, también en tu CI/CD, con el LLM que elijas: solo pagas a tu proveedor de IA. Intlayer también ofrece un **compilador** para automatizar la extracción de contenido, e Intlayer Studio traduce en segundo plano:

- [plataforma web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)

</Accordion>
<Accordion header="Actuación">

Los archivos JSON grandes conectados a los componentes pueden ralentizar la carga y los re-renders. Intlayer prepara el contenido en el build.

</Accordion>
<Accordion header="Escalando sin ningún desarrollador">

Los traductores y redactores editan el texto en el editor visual, que puedes alojar tú mismo, o en Intlayer Studio. El contenido puede guardarse en tu repositorio, en remoto o en ambos. Pueden colaborar en tiempo real con los demás miembros del equipo.

- [Editor visual de Intlayer: edita el contenido en contexto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)

![Editor visual: un texto seleccionado en la aplicación, con sus valores en inglés, francés y español en un panel lateral](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

</Accordion>
</AccordionGroup>

<Steps>
<Step number={1} title="Configuración rápida con `intlayer init`">

Ejecuta el comando `init` en la raíz de tu proyecto:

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

Detecta tu framework y tu gestor de paquetes, y luego:

- instala el paquete principal `intlayer`
- crea el archivo de configuración `intlayer.config.ts`
- añade los tipos de Intlayer a `tsconfig.json` y `.intlayer` a `.gitignore`
- registra los plugins de lint y Prettier de Intlayer si tu proyecto usa ESLint, oxlint o Prettier

Con `--interactive`, también pregunta cómo aparece el locale en tus URLs y cómo declaras tu contenido, y luego te deja añadir herramientas opcionales: traducción con IA, workflows de GitHub Actions, skills para agentes, servidor MCP, extensión de VS Code y Studio.

> Los agentes de IA y los jobs de CI no pueden responder a los prompts: ejecuta `npx intlayer init` sin `--interactive`.

El comando omite lo que ya está configurado, así que puedes volver a ejecutarlo sin riesgo. Consulta la [referencia del comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/init.md) para ver todas las opciones y subcomandos.

- [Referencia del comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/init.md)

Si ejecutaste `init`, el paso 3 ya está hecho: revisa los archivos generados y añade tus locales en `intlayer.config.ts`. `init` no instala `react-intlayer` ni `lynx-intlayer`, así que continúa con el paso 2.

</Step>
<Step number={2} title="Instalar los paquetes de Intlayer">

Instala los paquetes con tu gestor de paquetes:

```bash packageManager="npm"
npm install intlayer react-intlayer lynx-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer lynx-intlayer
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer lynx-intlayer
```

```bash packageManager="bun"
bun add intlayer react-intlayer lynx-intlayer
```

### Paquetes

- **intlayer**  
  Herramienta principal de i18n para la configuración, contenido de diccionarios, generación de tipos y comandos CLI.

- **react-intlayer**  
  Integración con React que provee los contextos y hooks de React que usarás en Lynx para obtener y cambiar el local.

- **lynx-intlayer**  
  Integración con Lynx que provee el plugin para usar Intlayer con el bundler de Lynx.

</Step>
<Step number={3} title="Crea un archivo de configuración de Intlayer">

Crea un archivo de **configuración de Intlayer** en la raíz de tu proyecto (o donde te resulte cómodo):

```ts fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // ... Agrega cualquier otro local que necesites
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

En esta configuración puedes:

- Configurar tu **lista de locales soportados**.
- Establecer un local **por defecto**.
- Más adelante, puedes añadir opciones más avanzadas (p. ej., logs, directorios de contenido personalizados, etc.).
- Consulta la [documentación de configuración de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md) para más información.

</Step>
<Step number={4} title="Agrega el plugin de Intlayer al bundler de Lynx">

Para usar Intlayer con Lynx, debes añadir el plugin en tu archivo `lynx.config.ts`:

```ts fileName="lynx.config.ts"
import { defineConfig } from "@lynx-js/rspeedy";
import { pluginIntlayerLynx } from "lynx-intlayer/plugin";

export default defineConfig({
  plugins: [
    // ... otros plugins
    pluginIntlayerLynx(),
  ],
});
```

</Step>
<Step number={5} title="Agrega el proveedor de Intlayer">

Envuelve tu componente raíz con el `IntlayerProvider` de `react-intlayer` para mantener el idioma sincronizado en toda la aplicación, y llama a `intlayerPolyfill()` para que Intlayer funcione en Lynx:

```tsx fileName="src/index.tsx"
import { root } from "@lynx-js/react";

import { App } from "./App.js";
import { IntlayerProvider } from "react-intlayer";
import { intlayerPolyfill } from "lynx-intlayer";

intlayerPolyfill();

root.render(
  <IntlayerProvider>
    <App />
  </IntlayerProvider>
);

if (import.meta.webpackHot) {
  import.meta.webpackHot.accept();
}
```

</Step>
<Step number={6} title="Declara tu contenido">

Crea archivos de **declaración de contenido** en cualquier lugar de tu proyecto (generalmente dentro de `src/`), usando cualquiera de las extensiones que soporta Intlayer:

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
- etc.

Ejemplo:

```tsx fileName="src/app.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    title: "React",
    subtitle: t({
      en: "on Lynx",
      fr: "sur Lynx",
      es: "en Lynx",
    }),
    description: t({
      en: "Tap the logo and have fun!",
      fr: "Appuyez sur le logo et amusez-vous!",
      es: "¡Toca el logo y diviértete!",
    }),
    hint: [
      t({
        en: "Edit",
        fr: "Modifier",
        es: "Editar",
      }),
      " src/App.tsx ",
      t({
        en: "to see updates!",
        fr: "pour voir les mises à jour!",
        es: "para ver actualizaciones!",
      }),
    ],
  },
} satisfies Dictionary;

export default appContent;
```

```json fileName="src/app.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "app",
  "content": {
    "title": "React",
    "subtitle": {
      "$t": {
        "en": "on Lynx",
        "fr": "sur Lynx",
        "es": "en Lynx"
      }
    },
    "description": {
      "$t": {
        "en": "Tap the logo and have fun!",
        "fr": "Appuyez sur le logo et amusez-vous!",
        "es": "¡Toca el logo y diviértete!"
      }
    },
    "hint": [
      {
        "$t": {
          "es": "Editar",
          "en": "Edit",
          "fr": "Modifier"
        }
      },
      " src/App.tsx ",
      {
        "$t": {
          "es": "para ver actualizaciones!",
          "en": "to see updates!",
          "fr": "pour voir les mises à jour!"
        }
      }
    ]
  }
}
```

> Para más información sobre la declaración de contenido, consulta la [documentación de contenido de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/content_file.md).

- [documentación de contenido de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/content_file.md)

</Step>
<Step number={7} title="Usa Intlayer en tus componentes">

Utiliza el hook `useIntlayer` en los componentes hijos para obtener contenido localizado.

```tsx fileName="src/App.tsx"
import { useCallback, useState } from "@lynx-js/react";
import { useIntlayer } from "react-intlayer";

import "./App.css";
import arrow from "./assets/arrow.png";
import lynxLogo from "./assets/lynx-logo.png";
import reactLynxLogo from "./assets/react-logo.png";
import { LocaleSwitcher } from "./components/LocaleSwitcher.jsx";

export const App = () => {
  const [alterLogo, setAlterLogo] = useState(false);
  const { title, subtitle, description, hint } = useIntlayer("app");
  const onTap = useCallback(() => {
    "background only";
    setAlterLogo(!alterLogo);
  }, [alterLogo]);

  return (
    <view>
      <view className="Background" />
      <view className="App">
        <view className="Banner">
          <view className="Logo" bindtap={onTap}>
            {alterLogo ? (
              <image src={reactLynxLogo} className="Logo--react" />
            ) : (
              <image src={lynxLogo} className="Logo--lynx" />
            )}
          </view>
          <text className="Title">{title}</text>
          <text className="Subtitle">{subtitle}</text>
        </view>
        <view className="Content">
          <image src={arrow} className="Arrow" />
          <text className="Description">{description}</text>
          <text className="Hint">
            {hint[0]}
            <text style={{ fontStyle: "italic" }}>{hint[1]}</text>
            {hint[2]}
          </text>
        </view>
        <LocaleSwitcher />
        <view style={{ flex: 1 }}></view>
      </view>
    </view>
  );
};
```

> `<text>` muestra el contenido tal cual. Las props que solo aceptan un string, como `accessibility-label`, necesitan `.value`, por ejemplo `accessibility-label={title.value}`.

</Step>
<Step number={8} title="Cambiar el local de la aplicación" isOptional={true}>

Para cambiar de local desde tus componentes, puedes usar el método `setLocale` del hook `useLocale`:

```tsx fileName="src/components/LocaleSwitcher.tsx"
import { type FC } from "react";
import { getLocaleName } from "intlayer";
import { useLocale } from "react-intlayer";

export const LocaleSwitcher: FC = () => {
  const { setLocale, availableLocales, locale } = useLocale();

  return (
    <view
      style={{
        display: "flex",
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: 10,
      }}
    >
      {availableLocales.map((localeEl) => (
        <text
          key={localeEl}
          style={{
            color: localeEl === locale ? "#fff" : "#888",
            fontSize: "12px",
          }}
          bindtap={() => setLocale(localeEl)}
        >
          {getLocaleName(localeEl)}
        </text>
      ))}
    </view>
  );
};
```

Esto provoca que se vuelvan a renderizar todos los componentes que usan contenido de Intlayer, mostrándose ahora las traducciones para el nuevo local.

> Consulta la [documentación de `useLocale`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/packages/react-intlayer/useLocale.md) para más detalles.

- [documentación de `useLocale`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/packages/react-intlayer/useLocale.md)

</Step>

</Steps>

## Configurar TypeScript (si usas TypeScript)

Intlayer genera definiciones de tipo en una carpeta oculta (por defecto `.intlayer`) para mejorar la autocompletación y detectar errores de traducción:

```json5 fileName="tsconfig.json"
{
  // ... tu configuración existente de TS
  "include": [
    "src", // tu código fuente
    ".intlayer/types/**/*.ts", // <-- asegura incluir los tipos generados automáticamente
    // ... cualquier otra carpeta que incluyas
  ],
}
```

Esto habilita características como:

- **Autocompletado** para las claves de tu diccionario.
- **Comprobación de tipos** que advierte si accedes a una clave inexistente o si hay discrepancias de tipo.

![Error de TypeScript en home.content.ts: falta la traducción en](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

## Configuración de Git

La carpeta `.intlayer` la genera Intlayer: déjala fuera de Git. Añádela a tu `.gitignore`:

```bash
#  Ignora los archivos generados por Intlayer
.intlayer
```

### Extensión para VS Code

Instala la extensión de Intlayer para VS Code:

- [Instalar desde el Marketplace de VS Code](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

Esta extensión ofrece:

- **Autocompletado** para las claves de traducción.
- **Detección de errores en tiempo real** para traducciones faltantes.
- **Vistas previas en línea** del contenido traducido.
- **Acciones rápidas** para crear y actualizar traducciones fácilmente.

![F12 sobre useIntlayer en Home.tsx abre el archivo de contenido home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

Para más detalles sobre cómo usar la extensión, consulta la [documentación de la extensión Intlayer para VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md).

- [documentación de la extensión Intlayer para VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md)

## Preguntas frecuentes

<FAQ>

<Question title="¿Puedo usar los hooks de react-intlayer en una aplicación ReactLynx?">

Sí. Instala `intlayer`, `react-intlayer` y `lynx-intlayer`, añade `pluginIntlayerLynx()` a `lynx.config.ts` y envuelve el componente raíz en `IntlayerProvider`. Los componentes llaman entonces a `useIntlayer` y `useLocale` como en una aplicación web de React. Renderiza los valores dentro de elementos `<text>` y usa `.value` en las props que solo aceptan un string, como `accessibility-label`.

</Question>

<Question title="¿Por qué necesito intlayerPolyfill() en una aplicación Lynx?">

El runtime de Lynx puede carecer de APIs que Intlayer y sus dependencias esperan de un navegador. `intlayerPolyfill()` de `lynx-intlayer` añade `structuredClone` cuando falta, y versiones vacías de `window.addEventListener`, `removeEventListener` y `postMessage` cuando `window` existe sin ellas. Llámala una vez en tu archivo de entrada, antes de `root.render()`.

</Question>

<Question title="¿Cómo defino el idioma por defecto de una aplicación Lynx?">

Define `internationalization.defaultLocale` en `intlayer.config.ts`. Para elegirlo al arrancar, por ejemplo a partir de un valor que tu host nativo pasa a la aplicación, dáselo al provider:

```tsx fileName="src/index.tsx"
<IntlayerProvider defaultLocale="fr">
  <App />
</IntlayerProvider>
```

Después los usuarios pueden cambiar de idioma con `setLocale` de `useLocale`.

</Question>

</FAQ>

## Para profundizar

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)
- [CLI de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/index.md)
