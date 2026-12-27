---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Migrar de react-intl (FormatJS) a Intlayer"
description: "Migra una aplicación React de react-intl a Intlayer paso a paso. Mantén funcionando useIntl, FormattedMessage y todos los componentes Formatted* con el compat adapter @intlayer/react-intl."
keywords:
  - react-intl
  - formatjs
  - intlayer
  - migration
  - internationalization
  - i18n
  - ICU
  - React
  - Vite
slugs:
  - doc
  - migration
  - react-intl
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Leer los archivos de mensajes con una regla de contenido en lugar del plugin `syncJSON` / `syncPO`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Migrar de react-intl (FormatJS) a Intlayer

## ¿Por qué migrar de react-intl a Intlayer?

<AccordionGroup>
<Accordion header="Tamaño del bundle">

Con react-intl, todos los mensajes de la locale se pasan a `IntlProvider`, así que cada página carga el catálogo completo. Intlayer carga solo el contenido que necesita cada página. En una app TanStack Start (React) de 10 páginas y 10 idiomas, en modo estático, una página descarga **135,0 KB** de JavaScript (gzip) con `react-intlayer`, frente a 196,7 KB con `react-intl` y 117,3 KB sin librería i18n. Con el contenido dividido por página e idioma, la diferencia se reduce a 127,8 frente a 132,9 KB ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/tanstack.md)). Estas cifras son de la API nativa `react-intlayer` (paso 7). El adaptador `@intlayer/react-intl` no está medido, y los adaptadores medidos de otras librerías (`@intlayer/use-intl`, `@intlayer/lingui`, `@intlayer/react-i18next`) no las alcanzan.

![JavaScript descargado por página con 13 configuraciones i18n de TanStack Start, en static y en scoped dynamic: de 120.8 KB con lingo.dev a 199.3 KB con @intlayer/use-intl, frente a 117.3 KB sin i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_tanstack.svg?raw=true)

</Accordion>
<Accordion header="Mantenibilidad">

Los ids de mensaje están **tipados** según tus diccionarios cuando importas desde `@intlayer/react-intl` (paso 6): un id inválido falla en la comprobación de tipos. El contenido puede estar junto a los componentes que lo usan.

</Accordion>
<Accordion header="Agente de IA">

El contenido ubicado junto a los componentes **reduce el contexto necesario** para los LLM. Intlayer incluye una **CLI** para detectar traducciones faltantes, un **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/lsp.md)**, un **[servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/mcp_server.md)** y **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/agent_skills.md)**.

</Accordion>
<Accordion header="Automatización">

Traduce los mensajes faltantes en tu pipeline de CI/CD con el LLM que prefieras, o en segundo plano con [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md).

</Accordion>
<Accordion header="Escalar con perfiles no técnicos">

Intlayer ofrece un **[editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)** autoalojado e **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)** para que traductores y redactores editen el contenido en tiempo real.

</Accordion>
</AccordionGroup>

> Para entender de dónde vienen estas librerías, lee [la historia del i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/history_of_i18n.md).

## Estrategias de migración

1. **Compat adapter (recomendado para aplicaciones existentes)**: instala `@intlayer/react-intl`. Expone la misma API que `react-intl` (`IntlProvider`, `useIntl`, `FormattedMessage`, `FormattedNumber`, `FormattedDate`, `defineMessages`, `createIntl`…) y sirve los mensajes desde los diccionarios de Intlayer. ICU MessageFormat, plurales, selects y etiquetas de rich text funcionan como antes.
2. **Migración completa**: reemplaza gradualmente las llamadas de react-intl por `useIntlayer` y archivos `.content.ts` ubicados junto a tus componentes.

## Tabla de contenidos

<TOC/>

## Migración rápida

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

Detecta `react-intl` y conecta Intlayer detrás, sin cambiar tus componentes:

- instala Intlayer y el adaptador `@intlayer/react-intl`
- mueve `react-intl` a `devDependencies`, ya que el adaptador ocupa su lugar en el bundle
- crea `intlayer.config.ts` con una [regla de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md) que apunta a tus archivos de mensajes existentes
- añade `reactIntl()` a `vite.config.ts`
- deja intactos tus rutas, providers y layouts

Con `--interactive`, también puedes añadir herramientas opcionales: traducción con IA, workflows de GitHub Actions, skills para agentes, servidor MCP, extensión de VS Code y Studio.

> Los agentes de IA y los jobs de CI no pueden responder a los prompts: ejecuta `npx intlayer init` sin `--interactive`.

El comando omite lo que ya está configurado, así que puedes volver a ejecutarlo sin riesgo. Consulta la [referencia del comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/init.md) para ver todas las opciones y subcomandos.

- [Referencia del comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/init.md)

Si ejecutaste `init`, los pasos 2 a 4 ya están hechos: revisa los archivos generados y continúa con el paso 5.

</Step>
<Step number={2} title="Instalar los paquetes de Intlayer">

Instala los paquetes de Intlayer y el adaptador de compatibilidad:

```bash packageManager="npm"
npm install intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/react-intl
```

> Mantén `react-intl` instalado: el adaptador lo declara como peer dependency y usa sus tipos (basta con `devDependencies`).

</Step>
<Step number={3} title="Configurar Intlayer">

Apunta una regla de contenido a tus archivos de mensajes existentes. Los catálogos de react-intl son mapas planos de ids con puntos:

```json fileName="src/lang/en.json"
{
  "home.title": "Welcome",
  "home.greeting": "Hello {name}",
  "cart.items": "{count, plural, one {# item} other {# items}}"
}
```

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // ICU MessageFormat. 'home.title' → diccionario `home`, clave `title`
      format: "react-intl",
      content: ({ locale }) => `./src/lang/${locale}.json`,
    },
  ],
};

export default config;
```

> El primer segmento de cada id (`home`) se convierte en un diccionario de Intlayer, así que cada página solo carga los diccionarios que usa. Cuando Intlayer escribe las traducciones de vuelta, el archivo mantiene su forma plana.

</Step>
<Step number={4} title="Añadir el plugin de Vite">

`reactIntl()` ejecuta el build de Intlayer y crea un alias de `react-intl` hacia `@intlayer/react-intl`, sin cambios en tus archivos fuente.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactIntl } from "@intlayer/react-intl/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactIntl()],
  });
```

> ¿Usas otro bundler? Renombra los imports a `@intlayer/react-intl` (ver paso 6) y usa el plugin de Intlayer para tu bundler, por ejemplo `withIntlayer` de `next-intlayer/server` para Next.js.

</Step>
<Step number={5} title="Dejar de pasar mensajes a IntlProvider">

`IntlProvider` sigue funcionando, pero ahora Intlayer carga los mensajes. Elimina la prop `messages` y el import del catálogo:

```diff fileName="src/main.tsx"
  import { IntlProvider } from "react-intl";
- import { messages } from "./lang";

  export const App = ({ locale }: { locale: string }) => (
-   <IntlProvider locale={locale} messages={messages[locale]} defaultLocale="en">
+   <IntlProvider locale={locale} defaultLocale="en">
      <Home />
    </IntlProvider>
  );
```

> Si todavía se pasa `messages`, se ignora y se muestra un aviso en desarrollo.

</Step>
</Steps>

Tus componentes siguen funcionando sin cambios (para los ids tipados, consulta el paso 6):

```tsx fileName="src/Home.tsx"
import { FormattedMessage, FormattedNumber, useIntl } from "react-intl";

export const Home = () => {
  const intl = useIntl();

  return (
    <main>
      <h1>{intl.formatMessage({ id: "home.title" })}</h1>
      <FormattedMessage id="home.greeting" values={{ name: "Ada" }} />
      <FormattedNumber value={42} style="currency" currency="EUR" />
    </main>
  );
};
```

## Migración completa

<Steps>
<Step number={6} title="Renombrado explícito de imports (opcional)" isOptional={true}>

El plugin de Vite ya se encarga de los alias. Renombra los imports para hacer explícita la dependencia y tipar los ids de mensaje según tus diccionarios:

| Antes                                           | Después                                                   |
| ----------------------------------------------- | --------------------------------------------------------- |
| `import { IntlProvider } from 'react-intl'`     | `import { IntlProvider } from '@intlayer/react-intl'`     |
| `import { useIntl } from 'react-intl'`          | `import { useIntl } from '@intlayer/react-intl'`          |
| `import { FormattedMessage } from 'react-intl'` | `import { FormattedMessage } from '@intlayer/react-intl'` |
| `import { defineMessages } from 'react-intl'`   | `import { defineMessages } from '@intlayer/react-intl'`   |
| `import { createIntl } from 'react-intl'`       | `import { createIntl } from '@intlayer/react-intl'`       |

</Step>
<Step number={7} title="Mover el contenido a archivos .content.ts" isOptional={true}>

Los nuevos componentes pueden usar contenido nativo de Intlayer, junto a las llamadas de react-intl existentes:

```typescript fileName="src/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```tsx fileName="src/Home.tsx"
import { useIntlayer } from "react-intlayer";

export const Home = () => {
  const { title } = useIntlayer("home");

  return <h1>{title}</h1>;
};
```

</Step>
<Step number={8} title="Activar la traducción con IA" isOptional={true}>

```bash packageManager="npm"
# Test for missing translations (add to CI)
npx intlayer test

# Fill missing translations with AI
npx intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

Las traducciones completadas se escriben de vuelta en tus archivos JSON. Consulta la [documentación de la CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/index.md) para configurar la IA.

</Step>
</Steps>

## Qué puedes eliminar después de la migración

| Archivo / patrón                              | Por qué ya no es necesario                                                   |
| --------------------------------------------- | ---------------------------------------------------------------------------- |
| Prop `messages` y carga del catálogo          | Intlayer compila y carga los diccionarios.                                   |
| Paso `formatjs compile`                       | Intlayer analiza los mensajes ICU directamente desde los archivos JSON.      |
| Generación de ids con `babel-plugin-formatjs` | Usa ids explícitos con puntos para que cada id corresponda a un diccionario. |

## Configurar TypeScript

Incluye los tipos generados en tu `tsconfig.json`:

```diff fileName="tsconfig.json"
  {
    "include": [
      // ... your existing paths
+     ".intlayer/**/*.ts",
    ],
  }
```

## Configuración de Git

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## Preguntas frecuentes

<FAQ>

<Question title="¿Por qué faltan mis mensajes de react-intl después de migrar a Intlayer?">

Comprueba los ids de los mensajes. El primer segmento separado por puntos de un id nombra el diccionario, así que `home.title` lee `title` en `home`. Los ids generados por `babel-plugin-formatjs` son hashes que no coinciden con ninguna entrada de tus catálogos. Da a cada mensaje un id explícito con puntos. Un mensaje ausente recurre a `defaultMessage` y después al id.

</Question>

<Question title="¿Puedo migrar desde react-intl en un proyecto Next.js o Webpack?">

Sí, con un paso más. `reactIntl()` solo cubre Vite, así que en otros entornos renombra los imports de `react-intl` a `@intlayer/react-intl` y añade el plugin de Intlayer de tu bundler para construir los diccionarios, como `withIntlayer` de `next-intlayer/server` para Next.js.

</Question>

<Question title="¿Debo conservar IntlProvider después de migrar desde react-intl?">

Sí. `IntlProvider` sigue dando a los componentes su idioma y sus ajustes de formato, así que sigue pasando `locale` y `defaultLocale`. Solo desaparece la prop `messages`: Intlayer carga los mensajes desde sus diccionarios, ignora la prop y avisa en desarrollo. Después puedes borrar el código que importaba un catálogo por idioma.

</Question>

</FAQ>

## Go Further

- [Compat adapter de react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/react-intl.md)
- [Reglas de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md)
- [Intlayer con Vite y React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_vite+react.md)
- [Migrar desde react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_react-i18next_to_intlayer.md)
- [Editor visual de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)
