---
createdAt: 2024-08-14
updatedAt: 2026-12-23
priority: 8
title: "¿Por qué Intlayer? Ventajas frente a otras bibliotecas i18n"
description: Descubre los beneficios y ventajas de usar Intlayer en tus proyectos. Comprende por qué Intlayer se destaca entre otros frameworks.
keywords:
  - Beneficios
  - Ventajas
  - Intlayer
  - Framework
  - Comparación
slugs:
  - doc
  - why
history:
  - version: 8.11.2
    date: 2026-05-31
    changes: "Agregar la sección de por qué Intlayer sobre alternativas"
  - version: 7.3.1
    date: 2025-11-27
    changes: "Lanzamiento del Compilador"
  - version: 5.8.0
    date: 2025-08-19
    changes: "Actualizar tabla comparativa"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inicializar historial"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1317s
---

# ¿Por qué deberías considerar Intlayer?

<iframe title="Todo sobre i18n: la guía completa de la internacionalización web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1317&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## ¿Qué es Intlayer?

**Intlayer** es una biblioteca de internacionalización diseñada específicamente para desarrolladores de JavaScript. Permite la declaración de tu contenido en cualquier parte de tu código. Convierte las declaraciones de contenido multilingüe en diccionarios estructurados para integrarse fácilmente en tu código. Usando TypeScript, **Intlayer** hace que tu desarrollo sea más sólido y eficiente.

## ¿Por qué elegir Intlayer sobre otras alternativas?

Frente a `next-intl` o `i18next`, Intlayer incluye de serie estas optimizaciones:

<AccordionGroup>
<Accordion header="Tamaño del bundle">

Una página carga solo el contenido que usa, no archivos JSON enteros. Así **el bundle y las páginas se reducen hasta en un 50%**.

![JavaScript descargado por página con 13 configuraciones i18n de Next.js, en static y en scoped dynamic: de 145.2 KB con next-intlayer a 281.4 KB con tolgee, frente a 144.3 KB sin i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

</Accordion>
<Accordion header="Mantenibilidad">

El contenido se delimita por funcionalidad, lo que **facilita el mantenimiento** en aplicaciones grandes: duplica o elimina una carpeta sin revisar todo el contenido. Además, Intlayer está **completamente tipado**, lo que mantiene el contenido correcto.

</Accordion>
<Accordion header="Agente de IA">

El contenido colocalizado **reduce el contexto** que necesita un modelo de lenguaje grande (LLM). Los agentes de IA disponen además de una **CLI** que detecta traducciones faltantes, un **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/lsp.md)**, un **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/mcp_server.md)** y **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/agent_skills.md)**.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/agent_skills.md)

</Accordion>
<Accordion header="Funcionalidades">

Funcionalidades que otras soluciones i18n no tienen: [soporte de Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/markdown.md), [obtención de contenido externo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/function_fetching.md), [carga de contenido de archivos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/file.md), [actualización de contenido en vivo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/live.md), [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md) y más.

- [soporte de Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/markdown.md)
- [obtención de contenido externo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/function_fetching.md)
- [carga de contenido de archivos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/file.md)
- [actualización de contenido en vivo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/live.md)
- [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)

</Accordion>
<Accordion header="Automatización">

Traduce en tu pipeline de CI/CD con el LLM que elijas, al precio de tu proveedor de IA. Un **compilador** extrae el contenido automáticamente, e [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md) te ayuda a **traducir en segundo plano**.

- [plataforma web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)

</Accordion>
<Accordion header="Rendimiento">

Conectar archivos JSON grandes a los componentes puede perjudicar el rendimiento y la reactividad. Intlayer optimiza la carga del contenido en el build.

</Accordion>
<Accordion header="Escalar con perfiles no técnicos">

Un **[editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)** autoalojado e **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)** permiten a traductores, redactores y compañeros gestionar el contenido en **tiempo real**. El contenido se guarda en local, en remoto o en ambos.

- [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)

</Accordion>
<Accordion header="Diseño multi-framework">

¿Usas varios frameworks (React, React Native, Vue, Angular, Svelte, etc.)? Intlayer te da **una sintaxis e implementación comunes en los principales frameworks frontend**, y puedes compartir las declaraciones de contenido entre tu design system, tus apps y tu backend.

</Accordion>
</AccordionGroup>

## ¿Por qué se creó Intlayer?

Intlayer resuelve un problema común a bibliotecas i18n como `next-intl`, `react-i18next`, `react-intl`, `next-i18next` y `vue-i18n`: gestionan el contenido en un único lugar central. Por ejemplo:

```bash
.
├── locales
│   ├── en.json
│   ├── es.json
│   └── fr.json
├── i18n.ts
└── src
    └── components
        └── MyComponent
            └── index.tsx
```

O aquí usando espacios de nombres (namespaces):

```bash
.
├── locales
│   ├── en
│   │  ├── footer.json
│   │  └── navbar.json
│   ├── fr
│   │  ├── footer.json
│   │  └── navbar.json
│   └── es
│      ├── footer.json
│      └── navbar.json
├── i18n.ts
└── src
    └── components
        └── MyComponent
            └── index.tsx
```

Esta arquitectura ralentiza el desarrollo y complica el mantenimiento de la codebase:

1. **Para cualquier componente nuevo creado, debes:**
   - Crear el nuevo recurso/espacio de nombres en la carpeta `locales`
   - Recordar importar el nuevo espacio de nombres en tu página
   - Traducir tu contenido (a menudo hecho manualmente copiando y pegando de proveedores de IA)

2. **Para cualquier cambio realizado en tus componentes, debes:**
   - Buscar el recurso/espacio de nombres relacionado (lejos del componente)
   - Traducir tu contenido
   - Asegurarte de que tu contenido esté actualizado para cada idioma (locale)
   - Verificar que tu espacio de nombres no incluya claves/valores no utilizados
   - Asegurarte de que la estructura de tus archivos JSON sea la misma para todos los idiomas

Los proyectos profesionales suelen añadir una plataforma de localización para gestionar las traducciones, lo que se encarece a medida que crece el proyecto.

Intlayer delimita el contenido por componente y lo mantiene junto a él, como solemos hacer con el CSS (`styled-components`), los tipos, la documentación (`storybook`) o las pruebas unitarias (`jest`).

```bash codeFormat="typescript"
.
└── components
    └── MyComponent
        ├── index.content.ts
        ├── index.test.tsx
        ├── index.stories.tsx
        └── index.tsx
```

```bash codeFormat="commonjs"
.
└── components
    └── MyComponent
        ├── index.content.cjs
        ├── index.test.mjs
        ├── index.stories.mjs
        └── index.tsx
```

```bash codeFormat="esm"
.
└── components
    └── MyComponent
        ├── index.content.mjs
        ├── index.test.mjs
        ├── index.stories.mjs
        └── index.tsx
```

```tsx fileName="./components/MyComponent/index.content.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const componentExampleContent = {
  key: "component-example",
  content: {
    myTranslatedContent: t({
      en: "Hello World",
      es: "Hola Mundo",
      fr: "Bonjour le monde",
    }),
  },
} satisfies Dictionary;

export default componentExampleContent;
```

```tsx fileName="./components/MyComponent/index.tsx" codeFormat={["typescript", "esm"]}
import { useIntlayer } from "react-intlayer";

export const ComponentExample = () => {
  const { myTranslatedContent } = useIntlayer("component-example");

  return <span>{myTranslatedContent}</span>;
};
```

Este enfoque te permite:

1. **Aumentar la velocidad de desarrollo**
   - Los archivos `.content.{ts|js|mjs|cjs|json|tsx|jsx|md|mdx|yaml|yml}` se pueden crear utilizando una extensión de VSCode
   - Las herramientas de autocompletado de IA en tu IDE (como GitHub Copilot) pueden ayudarte a declarar tu contenido, reduciendo el copiar/pegar

2. **Limpiar tu base de código**
   - Reducir la complejidad
   - Aumentar la mantenibilidad

3. **Duplicar tus componentes y su contenido relacionado más fácilmente (Ejemplo: componentes de inicio de sesión/registro, etc.)**
   - Limitando el riesgo de afectar el contenido de otros componentes
   - Copiando y pegando tu contenido de una aplicación a otra sin dependencias externas

4. **Evitar contaminar tu base de código con claves/valores no utilizados para componentes no utilizados**
   - Si no usas un componente, Intlayer no importará su contenido relacionado
   - Si eliminas un componente, recordarás más fácilmente eliminar su contenido relacionado ya que estará presente en la misma carpeta

5. **Reducir el costo de razonamiento para los agentes de IA al declarar tu contenido multilingue**
   - El agente de IA no tendrá que escanear toda tu base de código para saber dónde implementar tu contenido
   - Las traducciones se pueden hacer fácilmente mediante herramientas de autocompletado de IA en tu IDE (como GitHub Copilot)

6. **Optimizar el rendimiento de la carga**
   - Si un componente se carga de forma diferida (lazy-loaded), su contenido relacionado se cargará al mismo tiempo

> Para entender de dónde vienen estas bibliotecas, lee la historia del i18n en JavaScript.

- [La historia del i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/history_of_i18n.md)

## Características adicionales de Intlayer

| Característica                                                                                                                  | Descripción                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/frameworks.svg?raw=true)                                | **Soporte Multi-Framework**<br><br>Funciona con los principales frameworks y bibliotecas, como Next.js, React, Vite, Vue.js, Nuxt, Preact, Express y más.                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/content.svg?raw=true)                            | **Administración de contenido basada en JavaScript**<br><br>Define y gestiona tu contenido con la flexibilidad de JavaScript.<br><br> - [Declaración de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/content_file.md)                                                                                                                                                                                                                                                                                                                                                        |
| <img src="https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/compiler.svg?raw=true" alt="Feature" width="700"> | **Compilador**<br><br>Extrae el contenido de tus componentes y genera los archivos de diccionario.<br><br> - [Compilador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compiler.md)                                                                                                                                                                                                                                                                                                                                                                                                                |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/per-locale.svg?raw=true)                         | **Archivo de declaración de contenido por idioma**<br><br>Declara tu contenido una vez, antes de la autogeneración, para desarrollar más rápido.<br><br> - [Archivo de declaración de contenido por idioma](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/per_locale_file.md)                                                                                                                                                                                                                                                                                                                       |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/autocomplete.svg?raw=true)                       | **Entorno seguro para tipos**<br><br>TypeScript detecta errores en el contenido y el código, y tu IDE autocompleta.<br><br> - [Configuración de TypeScript](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_vite+react.md#configure-typescript)                                                                                                                                                                                                                                                                                                                                         |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/config.svg?raw=true)                             | **Configuración simplificada**<br><br>Empieza con una configuración mínima. Internacionalización, enrutamiento, IA, build y gestión de contenido son ajustables.<br><br> - [Explorar la integración de Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                           |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/hook.svg?raw=true)                               | **Obtención simplificada de contenido**<br><br>Un solo hook devuelve todo tu contenido, sin llamar a `t` por cada string.<br><br> - [Integración con React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_create_react_app.md)                                                                                                                                                                                                                                                                                                                                                        |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/server.svg?raw=true)                             | **Implementación consistente de componentes de servidor**<br><br>Los componentes cliente y los server components de Next.js usan el mismo código, sin pasar una función `t`.<br><br> - [Componentes de servidor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_nextjs_16.md#step-7-utilize-content-in-your-code)                                                                                                                                                                                                                                                                      |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)                              | **Base de código organizada**<br><br>1 componente = 1 diccionario en la misma carpeta: las traducciones son fáciles de encontrar y mantener.<br><br> - [Cómo funciona Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/how_works_intlayer.md)                                                                                                                                                                                                                                                                                                                                                |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/routing.svg?raw=true)                            | **Enrutamiento mejorado**<br><br>Soporte completo de enrutamiento, incluidas estructuras complejas, para Next.js, React, Vite, Vue.js, etc.<br><br> - [Explorar la integración de Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/markdown.svg?raw=true)                           | **Soporte de Markdown**<br><br>Importa archivos locales y Markdown remoto para páginas multilingües como políticas de privacidad o documentación, y lee los metadatos Markdown en tu código.<br><br> - [Archivos de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/file.md)                                                                                                                                                                                                                                                                                                    |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)                             | **Editor visual e Intlayer Studio gratuitos**<br><br>Los redactores usan un editor visual gratuito e Intlayer Studio, sin plataforma de localización. Sincroniza el contenido con Git o llévalo en parte o por completo a Intlayer Studio.<br><br> - [Editor de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md) <br> - [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)                                                                                                                                       |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/bundle.webp?raw=true)                                   | **Contenido eliminable en compilación (Tree-shakable)**<br><br>Carga el contenido por componente y deja fuera del bundle el que no se usa. Admite lazy loading.<br><br> - [Optimización de la compilación de aplicaciones](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/how_works_intlayer.md#app-build-optimization)                                                                                                                                                                                                                                                                              |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/static-rendering.svg?raw=true)                   | **Renderizado estático**<br><br>No bloquea el renderizado estático.<br><br> - [Integración de Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)                                 | **Traducción basada en IA**<br><br>Traduce tu sitio a 231 idiomas con un clic, con tu propio proveedor de IA y tu clave de API.<br><br> - [Integración de CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/CI_CD.md) <br> - [CLI de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/index.md) <br> - [Autocompletar](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/autoFill.md)                                                                                                                                                                     |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/mcp.svg?raw=true)                                | **Integración del servidor MCP**<br><br>Un servidor MCP (Model Context Protocol) para gestionar contenido y flujos i18n desde tu IDE.<br><br> - [Servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/mcp_server.md)                                                                                                                                                                                                                                                                                                                                                                         |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)                             | **Extension de VSCode**<br><br>Gestiona contenido y traducciones, construye diccionarios, traduce y más.<br><br> - [Extensión de VSCode](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md)                                                                                                                                                                                                                                                                                                                                                                                        |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/interoperability.svg?raw=true)                          | **Interoperabilidad**<br><br>Funciona con react-i18next, next-i18next, next-intl y react-intl.<br><br> - [Intlayer y react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/intlayer_with_react-intl.md) <br> - [Intlayer y next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/intlayer_with_next-intl.md) <br> - [Intlayer y next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/intlayer_with_next-i18next.md) <br> - [Adaptadores de compatibilidad de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/index.md) |
| Probar traducciones faltantes (CLI/CI)                                                                                          | ✅ CLI: npx intlayer content test (auditoría compatible con CI)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |

## Comparación de Intlayer con otras soluciones

| Característica                                                  | `intlayer`                                                                                                                                          | `react-i18next`                                                                                                                | `react-intl` (FormatJS)                                                                                                                                    | `lingui`                                                                 | `next-intl`                                                                 | `next-i18next`                                                                                                                 | `vue-i18n`                                                                     |
| --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| **Traducciones cerca de componentes**                           | ✅ Sí, contenido co-localizado con cada componente                                                                                                  | ❌ No                                                                                                                          | ❌ No                                                                                                                                                      | ❌ No                                                                    | ❌ No                                                                       | ❌ No                                                                                                                          | ✅ Sí - usando `Single File Components` (SFCs)                                 |
| **Integración de TypeScript**                                   | ✅ Avanzada, tipos estrictos autogenerados                                                                                                          | ⚠️ Básica; configuración adicional para mayor seguridad                                                                        | ✅ Buena, pero menos estricta                                                                                                                              | ⚠️ Tipados, necesita configuración                                       | ✅ Buena                                                                    | ⚠️ Básica                                                                                                                      | ✅ Buena (tipos disponibles; la seguridad de claves necesita configuración)    |
| **Detección de traducciones faltantes**                         | ✅ Error de TypeScript y error/advertencia en tiempo de compilación                                                                                 | ⚠️ Principalmente cadenas de respaldo en tiempo de ejecución                                                                   | ⚠️ Cadenas de respaldo                                                                                                                                     | ⚠️ Requiere configuración adicional                                      | ⚠️ Respaldo en tiempo de ejecución                                          | ⚠️ Respaldo en tiempo de ejecución                                                                                             | ⚠️ Respaldo/advertencias en tiempo de ejecución (configurable)                 |
| **Contenido rico (JSX/Markdown/componentes)**                   | ✅ Soporte directo                                                                                                                                  | ⚠️ Limitado / solo interpolación                                                                                               | ⚠️ Sintaxis ICU, no JSX real                                                                                                                               | ⚠️ Limitado                                                              | ❌ No diseñado para nodos ricos                                             | ⚠️ Limitado                                                                                                                    | ⚠️ Limitado (componentes a través de `<i18n-t>`, Markdown a través de plugins) |
| **Traducción basada en IA**                                     | ✅ Sí, admite múltiples proveedores de IA. Utilizable con tus propias claves API. Considera el contexto de tu aplicación y el alcance del contenido | ❌ No                                                                                                                          | ❌ No                                                                                                                                                      | ❌ Non                                                                   | ❌ No                                                                       | ❌ No                                                                                                                          | ❌ No                                                                          |
| **Editor visual**                                               | ✅ Sí, editor visual local + Intlayer Studio opcional; puede externalizar el contenido de la base de código; integrable                             | ❌ No / disponible a través de plataformas de localización externas                                                            | ❌ No / disponible a través de plataformas de localización externas                                                                                        | ❌ No / disponible a través de plataformas de localización externas      | ❌ No / disponible a través de plataformas de localización externas         | ❌ No / disponible a través de plataformas de localización externas                                                            | ❌ No / disponible a través de plataformas de localización externas            |
| **Enrutamiento localizado**                                     | ✅ Sí, admite rutas localizadas de forma nativa (funciona con Next.js y Vite)                                                                       | ⚠️ No integrado, requiere plugins (por ejemplo, `next-i18next`) o configuración de enrutador personalizada                     | ❌ No, solo formato de mensajes, el enrutamiento debe ser manual                                                                                           | ⚠️ No integrado, requiere plugins o configuración manual                 | ✅ Integrado, App Router admite el segmento `[locale]`                      | ✅ Integrado                                                                                                                   | ❌ No proporcionado (Nuxt i18n lo proporciona)                                 |
| **Generación dinámica de rutas**                                | ✅ Sí                                                                                                                                               | ⚠️ Plugin/ecocistema o configuración manual                                                                                    | ❌ No proporcionado                                                                                                                                        | ⚠️ Plugin/manual                                                         | ✅ Sí                                                                       | ✅ Sí                                                                                                                          | ❌ No proporcionado (Nuxt i18n lo proporciona)                                 |
| **Pluralización**                                               | ✅ `plural()` (CLDR), `enu()`                                                                                                                       | ✅ Configurable (plugins como i18next-icu)                                                                                     | ✅ (ICU)                                                                                                                                                   | ✅ (ICU/messageformat)                                                   | ✅ Buena                                                                    | ✅ Buena                                                                                                                       | ✅ Reglas de pluralización integradas                                          |
| **Formateo (dates, numbers, currencies)**                       | ✅ Formateadores optimizados (Intl bajo el capó)                                                                                                    | ⚠️ A través de plugins o uso personalizado de Intl                                                                             | ✅ Formateadores ICU                                                                                                                                       | ✅ Asistentes de ICU/CLI                                                 | ✅ Bueno (asistentes de Intl)                                               | ✅ Bueno (asistentes de Intl)                                                                                                  | ✅ Formateadores integrados de fecha/número (Intl)                             |
| **Formato de contenido**                                        | ✅ .tsx, .ts, .js, .json, .md, .txt, .yaml                                                                                                          | ⚠️ .json                                                                                                                       | ✅ .json, .js                                                                                                                                              | ⚠️ .po, .json                                                            | ✅ .json, .js, .ts                                                          | ⚠️ .json                                                                                                                       | ✅ .json, .js                                                                  |
| **Soporte ICU**                                                 | ✅ `format: "icu"`, `"next-intl"`, `"react-intl"`                                                                                                   | ⚠️ A través de plugin (i18next-icu)                                                                                            | ✅ Sí                                                                                                                                                      | ✅ Sí                                                                    | ✅ Sí                                                                       | ⚠️ A través de plugin (`i18next-icu`)                                                                                          | ⚠️ A través de compilador/formateador personalizado                            |
| **Asistentes de SEO (hreflang, sitemap)**                       | ✅ Herramientas integradas: asistentes para sitemap, robots.txt, metadatos                                                                          | ⚠️ Plugins de la comunidad/manual                                                                                              | ❌ No es el núcleo                                                                                                                                         | ❌ No es el núcleo                                                       | ✅ Bueno                                                                    | ✅ Bueno                                                                                                                       | ❌ No es el núcleo (Nuxt i18n proporciona asistentes)                          |
| **Ecosistema / Comunidad**                                      | ⚠️ Más pequeño pero de rápido crecimiento y reactivo                                                                                                | ✅ El más grande y maduro                                                                                                      | ✅ Grande                                                                                                                                                  | ⚠️ Más pequeño                                                           | ✅ Mediano, centrado en Next.js                                             | ✅ Mediano, centrado en Next.js                                                                                                | ✅ Grande en el ecosistema de Vue                                              |
| **Rendimiento del lado del servidor y componentes de servidor** | ✅ Sí, optimizado para SSR / React Server Components                                                                                                | ⚠️ Compatible a nivel de página, pero requiere pasar funciones t en el árbol de componentes para componentes de servidor hijos | ⚠️ Compatible a nivel de página con configuración adicional, pero requiere pasar funciones t en el árbol de componentes para componentes de servidor hijos | ✅ Compatible, requiere configuración                                    | ✅ `useTranslations` / `getTranslations` (Server Components)                | ⚠️ Compatible a nivel de página, pero requiere pasar funciones t en el árbol de componentes para componentes de servidor hijos | ✅ SSR a través de Nuxt/Vue SSR (sin RSC)                                      |
| **Tree-shaking (cargar solo contenido usado)**                  | ✅ Sí, por componente en tiempo de compilación a través de plugins Babel/SWC                                                                        | ⚠️ Generalmente carga todo (se puede mejorar con espacios de nombres/división de código)                                       | ⚠️ Generalmente carga todo                                                                                                                                 | ❌ No es predeterminado                                                  | ⚠️ Parcial                                                                  | ⚠️ Parcial                                                                                                                     | ⚠️ Parcial (con división de código/configuración manual)                       |
| **Carga diferida (Lazy loading)**                               | ✅ Sí, por idioma / por diccionario                                                                                                                 | ✅ Sí (por ejemplo, backends/namespaces bajo demanda)                                                                          | ✅ Sí (paquetes de idiomas divididos)                                                                                                                      | ✅ Sí (importaciones dinámicas de catálogo)                              | ✅ Sí (por ruta/por idioma), necesita gestión de espacios de nombres        | ✅ Sí (por ruta/por idioma), necesita gestión de espacios de nombres                                                           | ✅ Sí (mensajes de idioma asíncronos)                                          |
| **Purgar contenido no utilizado**                               | ✅ Sí, por diccionario en tiempo de compilación                                                                                                     | ❌ No, solo mediante segmentación manual de espacios de nombres                                                                | ❌ No, todos los mensajes declarados se agrupan                                                                                                            | ✅ Sí, las claves no utilizadas se detectan y eliminan en la compilación | ❌ No, se puede gestionar manualmente con la gestión de espacios de nombres | ❌ No, se puede gestionar manualmente con la gestión de espacios de nombres                                                    | ❌ No, solo es posible mediante carga diferida manual                          |
| **Gestión de grandes proyectos**                                | ✅ Fomenta el enoque modular, adecuado para sistemas de diseño                                                                                      | ⚠️ Requiere buena disciplina de archivos                                                                                       | ⚠️ Los catálogos centrales pueden volverse grandes                                                                                                         | ⚠️ Puede volverse complejo                                               | ✅ Modular con configuración                                                | ✅ Modular con configuración                                                                                                   | ✅ Modular con configuración de Vue Router/Nuxt i18n                           |

## Estrellas de GitHub

Las estrellas de GitHub indican popularidad, confianza de la comunidad y relevancia a largo plazo. No miden la calidad técnica, pero muestran cuántos desarrolladores consideran útil un proyecto, lo siguen y podrían adoptarlo, lo que ayuda a comparar la tracción y el crecimiento del ecosistema.

<GithubStars repositories="aymericzip/intlayer,formatjs/formatjs,i18next/react-i18next,i18next/i18next,i18next/next-i18next,lingui/js-lingui,amannn/next-intl,intlify/vue-i18n,codingcommons/typesafe-i18n,opral/paraglide-js" />

## Actividad de commits

Las estrellas reflejan la popularidad. Los commits reflejan el trabajo invertido en un proyecto. En el momento de escribir esto, Intlayer suma unos 7.500 commits, más que la mayoría de las bibliotecas comparadas aquí, y unas 5 veces más que `next-intl` o `next-i18next`.

<GithubCommits repositories="aymericzip/intlayer,formatjs/formatjs,i18next/i18next,lingui/js-lingui,amannn/next-intl,intlify/vue-i18n,codingcommons/typesafe-i18n,opral/paraglide-js" />

> Intlayer es un monorepo, así que el total incluye cada paquete de framework, la CLI y la documentación. Lee los commits como una señal de actividad, no de calidad.

## Descargas en npm

<NpmDownloads packages="intlayer,i18next,react-intl,@lingui/core,next-intl,vue-i18n,typesafe-i18n,@inlang/paraglide-js" period="last-6-months" />

Las descargas favorecen a las soluciones más antiguas: una biblioteca publicada hace años la sigue instalando cada proyecto que la eligió entonces, cada ejecución de CI y cada package que depende de ella. La cifra mide la inercia más que una elección nueva.

Los asistentes de IA lo amplifican. `next-intl`, `i18next` y `vue-i18n` abundan en su código de entrenamiento, así que los sugieren por defecto sin comparar alternativas, y cada sugerencia alimenta la siguiente. Compara en el benchmark y no por las descargas.

## Interoperabilidad

`intlayer` también puede gestionar tus namespaces de `react-intl`, `react-i18next`, `next-intl`, `next-i18next` y `vue-i18n`: declara el contenido en el formato de tu biblioteca e Intlayer genera los namespaces donde quieras (p. ej. `/messages/{{locale}}/{{namespace}}.json`).

Para conservar la API de tu biblioteca actual, usa los **compat adapters**: packages con la misma API que `react-i18next`, `next-intl`, `react-intl`, `vue-i18n` y más, alimentados por diccionarios de Intlayer. Migras de forma progresiva, sin reescribir el código. Consulta la [documentación de los compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/index.md).

- [documentación de los adaptadores de compatibilidad](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/index.md)

## Preguntas frecuentes

<FAQ>

<Question title="¿Qué soluciones existen para internacionalizar una aplicación JavaScript?">

Coexisten tres generaciones:

- **Bibliotecas de catálogo en tiempo de ejecución**: `i18next`, `react-i18next`, `next-i18next`, `vue-i18n`, `ngx-translate`, `svelte-i18n`. Espacios de nombres JSON cargados en tiempo de ejecución. Maduras, agnósticas al framework, sin tipado y entregadas completas a la página.
- **Bibliotecas de mensajes en tiempo de compilación**: `Lingui`, `Paraglide`, y `next-intl` o `react-intl` con un paso de extracción. Mejor comportamiento de bundle y tipado parcial, pero siguen siendo un catálogo centralizado.
- **Bibliotecas de capa de contenido**: `Intlayer`. El contenido se declara y se compila por componente, así que el tipado, el tree shaking, las herramientas de edición y la traducción con IA proceden de las mismas declaraciones.

</Question>
<Question title="¿Cuánto añade la i18n al tamaño de mi bundle?">

Mucho menos que una configuración basada en namespaces: una página nunca descarga un catálogo que no renderiza. El markup renderizado en servidor resuelve su contenido en el servidor, y el compilador sustituye en el build las llamadas a `useIntlayer` por las entradas exactas que usa el componente, eliminando claves e idiomas sin usar. Los [diccionarios dinámicos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dynamic_dictionaries/index.md) dividen el resto por locale. Frente a las alternativas habituales, el bundle y las páginas se reducen hasta en un 50%. Consulta la [optimización del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/bundle_optimization.md) y el [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/index.md).

- [diccionarios dinámicos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dynamic_dictionaries/index.md)
- [optimización del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/index.md)

</Question>
<Question title="¿Puedo migrar desde `i18next`, `next-intl` o `react-i18next` sin reescribir mis componentes?">

Sí, de dos formas. Migra el contenido progresivamente con la [guía de migración de i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_i18next_to_intlayer.md) o la [guía de migración de next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_next-intl_to_intlayer.md). O conserva tu API actual: los [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/index.md) replican la de `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` y `Lingui`, alimentados por diccionarios de Intlayer. Cambian los imports, no el código de los componentes.

- [guía de migración de i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_i18next_to_intlayer.md)
- [guía de migración de next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_next-intl_to_intlayer.md)
- [adaptadores de compatibilidad](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/index.md)

</Question>
<Question title="¿Puedo conservar mis archivos de traducción JSON existentes?">

Sí. Apunta a ellos con una [regla de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md), por ejemplo `content: { format: "i18next", content: "/messages/{{locale}}/{{key}}.json" }`. Tus archivos siguen siendo la fuente de verdad y las traducciones se escriben en ellos. Los catálogos gettext `.po` funcionan igual, y los [archivos por locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/per_locale_file.md) permiten separar el contenido por idioma en lugar de agrupar los locales en un solo archivo. El [plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/plugins/sync-json.md) y el [plugin sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/plugins/sync-po.md) siguen funcionando en v10, pero están obsoletos y se eliminarán en una versión futura.

- [reglas de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md)
- [plugin de sincronización JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/plugins/sync-json.md)
- [plugin de sincronización PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/plugins/sync-po.md)
- [archivos por idioma](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/per_locale_file.md)

</Question>
<Question title="¿Tengo que trasladar mi contenido clave por clave?">

No. `npx intlayer extract` saca los strings visibles para el usuario de tus archivos fuente a un archivo `.content` junto a cada uno, así revisas un diff en vez de copiar strings a mano. Consulta el [comando extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/extract.md).

- [comando extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/extract.md)

Para automatizarlo del todo, el [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compiler.md) hace lo mismo en el build sobre JSX, TSX, Vue y Svelte, regenerando los diccionarios con cada cambio, sin claves que mantener. Se basa en análisis estático, así que los strings que solo existen en runtime quedan fuera de su alcance, y necesita algunas anotaciones para distinguir el texto visible de la lógica de la aplicación.

- [compilador de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compiler.md)

</Question>
<Question title="¿Qué herramientas para editores y agentes de IA están disponibles?">

Cinco piezas, todas opcionales:

- **[Extensión de VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md)**: salta de una clave `useIntlayer` al archivo de contenido que la declara, extrae contenido de un componente y ejecuta build, fill, test, push y pull desde la paleta de comandos o desde una pestaña de Intlayer dedicada.
- **[Servidor LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/lsp.md)**: el mismo conocimiento en cualquier editor que hable LSP, con ir a la definición, buscar todas las referencias, vistas previas al pasar el cursor de un valor traducido, autocompletado de claves y campos, y un aviso cuando una clave no está declarada en ninguna parte. También resuelve las llamadas a `i18next`, `react-i18next`, `next-intl` y `use-intl`, lo que ayuda durante la migración.
- **[Servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/mcp_server.md)**: expone la documentación y la CLI de Intlayer a Cursor, VS Code, Claude Desktop, Claude Code y ChatGPT, para que un asistente responda a partir de la documentación actual en lugar de adivinar, y pueda ejecutar comandos como `intlayer fill` por sí mismo.
- **[Habilidades para agentes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/agent_skills.md)**: habilidades específicas como `intlayer-config`, `intlayer-cli` e `intlayer-content`, además de una por framework, que enseñan a un agente tu configuración de enrutamiento y los tipos de nodo de contenido.
- **[Plugin de ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/eslint.md)**: `no-raw-text` marca las cadenas codificadas de forma fija, con reglas adicionales para claves de diccionario estáticas y contenido sin usar.

</Question>
<Question title="¿En qué se diferencia Intlayer de next-intl?">

`next-intl` es una capa de mensajes para Next.js: archivos JSON por locale, leídos con `useTranslations`. Intlayer es una capa de contenido: las declaraciones viven junto al componente, se tipan a partir de la propia declaración y se compilan por componente, así que una página solo envía lo que renderiza. También cubre lo que `next-intl` te deja a ti: traducción con IA, editor visual, Intlayer Studio y comprobación de traducciones faltantes en CI. Para conservar la API de `next-intl`, usa el [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/index.md).

- [adaptador de compatibilidad](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/index.md)

</Question>
<Question title="¿En qué se diferencia Intlayer de i18next y react-i18next?">

`i18next` resuelve claves de texto contra namespaces en runtime: una clave renombrada o mal escrita falla en silencio, y cada namespace que toca una página se descarga entero. Intlayer resuelve el contenido en el build contra tipos generados: una clave errónea es un error de compilación, y solo las entradas renderizadas llegan al bundle. `i18next` tiene más plugins y más trayectoria; Intlayer tiene tipado, tamaño de bundle y herramientas de edición y automatización. Consulta la [guía de migración de i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_i18next_to_intlayer.md) o el [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/index.md).

- [guía de migración de i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_i18next_to_intlayer.md)
- [adaptador de compatibilidad](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/index.md)

</Question>
<Question title="¿Es Intlayer más rápido o más ligero que las alternativas?">

En tamaño de bundle y de página, sí: hasta un 50% menos que las configuraciones con namespaces. El [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/index.md) publica el método y las cifras por framework, incluidos [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/nextjs.md), [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/tanstack.md), [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/vue.md) y [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/svelte.md), para que puedas reproducirlas.

- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/index.md)
- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/nextjs.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/tanstack.md)
- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/vue.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/svelte.md)

</Question>
<Question title="¿Merece la pena migrar una aplicación existente?">

Depende de lo que te duela hoy. Con problemas de tamaño de bundle, traducciones que faltan sin avisar o traductores que necesitan a un desarrollador, la migración compensa. Con catálogos pequeños y estables, la ganancia es menor. No hace falta reescribir: los [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/index.md) conservan tu API, y las [reglas de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md) mantienen tus archivos JSON como fuente de verdad mientras conviven ambas capas (el [plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/plugins/sync-json.md) está obsoleto en v10).

- [reglas de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md)
- [adaptadores de compatibilidad](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/index.md)
- [plugin de sincronización JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/plugins/sync-json.md)

</Question>
<Question title="¿Qué ofrece Intlayer que otras bibliotecas de i18n no ofrecen?">

[Contenido Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/markdown.md), [contenido obtenido de una fuente externa](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/content_file.md), carga de contenido de archivos, [actualizaciones de contenido en vivo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/live.md), un [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md), un [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md), un [compilador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compiler.md) que extrae contenido de componentes existentes, [variantes de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dynamic_dictionaries/variants.md) para pruebas A/B, [analíticas](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/analytics.md) sobre la exposición del contenido, un [servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/mcp_server.md), un [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/lsp.md) y [habilidades para agentes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/agent_skills.md).

- [Contenido Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/markdown.md)
- [contenido obtenido de una fuente externa](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/content_file.md)
- [actualizaciones de contenido en vivo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/live.md)
- [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)
- [compilador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compiler.md)
- [variantes de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dynamic_dictionaries/variants.md)
- [analíticas](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/analytics.md)
- [servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/mcp_server.md)
- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/lsp.md)
- [habilidades para agentes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/agent_skills.md)

</Question>
<Question title="¿Puedo usar Intlayer solo como gestor de traducciones y mantener mi biblioteca actual?">

Sí. Intlayer puede generar tus espacios de nombres en el formato y la ubicación que espera tu biblioteca actual, por ejemplo `/messages/{locale}/{namespace}.json`, así que obtienes la traducción con IA, el editor y las comprobaciones de CI mientras el código de tu aplicación sigue usando su biblioteca de i18n existente.

</Question>
<Question title="¿Es Intlayer gratuito y de código abierto?">

Sí, bajo la licencia Apache 2.0, uso comercial incluido. Studio alojado es un servicio de pago opcional que también puede [autoalojarse](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/self_hosting.md).

- [autoalojarse](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/self_hosting.md)

</Question>

</FAQ>
