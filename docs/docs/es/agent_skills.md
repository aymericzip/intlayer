---
createdAt: 2026-02-09
updatedAt: 2026-12-26
priority: 6
title: "Agent Skills de Intlayer para agentes de código IA"
description: "Dale a tu agente de código IA las skills de Intlayer: guías de configuración para contenido, metadatos, sitemaps y server actions."
keywords:
  - Intlayer
  - Agent Skills
  - Agente de IA
  - Internacionalización
  - Documentación
slugs:
  - doc
  - agent_skills
history:
  - version: 8.1.0
    date: 2026-02-09
    changes: "Init history"
author: aymericzip
---

# Agent Skills

## Configuración

### Usando la CLI

`intlayer init skills` es la forma más fácil de configurar las Agent Skills. Detecta su entorno e instala los archivos de configuración que necesitan sus plataformas.

```bash packageManager="npm"
npx intlayer init skills
```

```bash packageManager="yarn"
yarn intlayer init skills
```

```bash packageManager="pnpm"
pnpm intlayer init skills
```

```bash packageManager="bun"
bun x intlayer init skills
```

### Usando el SDK de Vercel Skill

```bash
npx skills add aymericzip/intlayer-skills
```

### Usando la extensión de VS Code

1. Abra la Paleta de Comandos (Ctrl+Shift+P o Cmd+Shift+P).
2. Escriba `Intlayer: Setup AI Agent Skills`
3. Elija la plataforma que usa (por ejemplo, `VS Code`, `Cursor`, `Windsurf`, `OpenCode`, `Claude Code`, `GitHub Copilot Workspace`, etc.).
4. Elija las Agent Skills que desea instalar (por ejemplo, `Next.js`, `React`, `Content`, `Compiler`, `Configuration`).
5. Presione Enter.

## Lista de Agent Skills

**intlayer-config**

- Enseña al agente los ajustes i18n de su proyecto para configurar con precisión locales, patrones de enrutamiento y estrategias de respaldo.

**intlayer-cli**

- Permite al agente gestionar solo las traducciones desde la línea de comandos: auditar traducciones faltantes, compilar diccionarios y sincronizar contenido.

**intlayer-angular**

- Enseña al agente a implementar patrones i18n reactivos y señales según las mejores prácticas de Angular.

**intlayer-astro**

- Cubre las traducciones del lado del servidor y los patrones de enrutamiento localizado propios de Astro.

**intlayer-content**

- Enseña al agente a construir diccionarios ricos, dinámicos y localizados con nodos de contenido como pluralización, condiciones y markdown.

**intlayer-next-js**

- Cubre i18n en componentes de servidor y cliente de Next.js, con optimización SEO y enrutamiento localizado.

**intlayer-react**

- Cubre componentes y hooks i18n declarativos en cualquier entorno basado en React.

**intlayer-preact**

- Enseña al agente a escribir componentes Preact ligeros y localizados con el hook `useIntlayer`.

**intlayer-solid**

- Aprovecha la reactividad de grano fino de SolidJS para un contenido localizado de alto rendimiento.

**intlayer-svelte**

- Enseña al agente a usar stores de Svelte y sintaxis idiomática para contenido localizado reactivo y con tipado seguro en aplicaciones Svelte y SvelteKit.

**intlayer-remote-content**

- Permite al agente integrar y gestionar contenido remoto, incluida la sincronización en vivo y la traducción remota mediante Intlayer Studio.

**intlayer-usage**

- Enseña al agente la estructura de proyecto y los flujos de declaración de contenido más eficientes para i18n.

**intlayer-vue**

- Cubre los patrones de Vue, incluidos Composables y soporte para Nuxt, para aplicaciones web localizadas.

**intlayer-compiler**

- El agente escribe las strings traducibles directamente en su código: el contenido se extrae automáticamente, sin archivos de diccionario manuales.

**intlayer-bundle-optimization**

- Enseña al agente a reducir el tamaño del bundle eliminando campos de diccionario que no se usan con `build.purge`, acortando las claves con `build.minify` y eligiendo cómo cargar los diccionarios con `importMode`.

**intlayer-dynamic-dictionaries**

- Enseña al agente a agrupar varios archivos de contenido bajo una misma clave de diccionario y a usar `useIntlayer` para seleccionar un elemento de una colección con `item` o una variante del contenido con `variant`.

**intlayer-lit**

- Enseña al agente a traducir web components de Lit con los ReactiveControllers `useIntlayer` y `useLocale`.

**intlayer-vanilla**

- Permite al agente localizar páginas en JavaScript / TypeScript puro con `vanilla-intlayer`, con o sin bundler.

**intlayer-remix**

- Proporciona al agente el middleware de router de Remix 3 y los hooks `useIntlayer` / `useLocale` con ámbito de petición.

**intlayer-backend**

- Prepara al agente para traducir respuestas del servidor en Express, Fastify, Hono, NestJS, AdonisJS y Elysia mediante un patrón compartido de middleware + `t` / `getIntlayer`.

**intlayer-dev-tools**

- Permite al agente configurar las herramientas de Intlayer alrededor de su código: reglas de ESLint para cadenas codificadas, el Language Server, las extensiones de VS Code y Chrome, el servidor MCP y las comprobaciones de traducción en CI/CD.

**intlayer-markdown**

- Enseña al agente a declarar contenido Markdown (`md()`, archivos `.content.md`, archivos externos) y a renderizarlo con componentes MDX, un `MarkdownProvider` global, Suspense y parsing del lado del servidor.

**intlayer-compat**

- Guía al agente en la migración desde i18next, react-i18next, next-intl, next-i18next, react-intl, vue-i18n o Lingui con adaptadores de compatibilidad que mantienen la API original, de modo que no es necesario reescribir las llamadas de traducción.

**intlayer-database**

- Enseña al agente a declarar tablas multilingües con Zod, leer y escribir datos con `@intlayer/db`, traducir los campos con Auto Fill y permitir que los usuarios editen sus propios registros desde el navegador.

**intlayer-analytics**

- Enseña al agente a medir las páginas vistas y el contenido mostrado con `@intlayer/analytics`, registrar objetivos con `useTracker` y leer los resultados de los tests A/B por variante.

**intlayer-feature-flags**

- Enseña al agente a declarar feature flags tipados en `intlayer.config.ts`, leer sus valores con `useFlag` o `getFlag` en cualquier framework y cambiarlos desde Studio mediante Live Content sin volver a compilar la aplicación.

**intlayer-ab-testing**

- Enseña al agente a realizar un test A/B sobre contenido o código: declarar el experimento, escribir una variante por grupo, segmentar a los visitantes, medir los objetivos y terminar el test.

**intlayer-live-content**

- Enseña al agente a configurar, desplegar y depurar `intlayer live`, para que los cambios de Studio lleguen a una aplicación en ejecución sin volver a compilarla.

## Preguntas frecuentes

<FAQ>

<Question title="¿Qué agentes de IA para programar pueden usar las Agent Skills de Intlayer?">

`intlayer init skills` es compatible con Claude Code, Cursor, Windsurf, VS Code, GitHub Copilot, OpenCode, Cline, Continue, Roo Code, Kiro y otros. Detecta tu plataforma cuando puede. Si no, indícala tú:

```bash
npx intlayer init skills --platform Claude
```

</Question>

<Question title="¿Dónde se instalan las skills de Intlayer en mi proyecto?">

Cada skill es una carpeta con un archivo `SKILL.md`, colocada en el directorio de skills de tu agente: `.claude/skills` para Claude Code, `.cursor/skills` para Cursor, `.windsurf/skills` para Windsurf, `.github/skills` para GitHub Copilot. Haz commit de ellas si quieres que los agentes de tu equipo sigan las mismas instrucciones.

</Question>

<Question title="¿Cómo actualizo las Agent Skills de Intlayer después de actualizar Intlayer?">

Ejecuta `npx intlayer upgrade`. Además de migrar los paquetes y la configuración, actualiza las skills de Intlayer ya instaladas en tu proyecto y sus workspaces. También puedes volver a ejecutar `npx intlayer init skills` para añadir las skills que no elegiste la primera vez. Consulta el [comando upgrade](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/upgrade.md).

</Question>

</FAQ>
