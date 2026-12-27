---
createdAt: 2025-12-30
updatedAt: 2026-12-27
priority: 5
title: "intlayer init: instalar Intlayer en tu proyecto"
description: "Ejecuta intlayer init para añadir Intlayer a un proyecto existente: detecta tu framework o tu librería de i18n actual, instala los paquetes, escribe la configuración y conecta tu bundler."
keywords:
  - Inicializar
  - CLI
  - Intlayer
  - AI
slugs:
  - doc
  - concept
  - cli
  - init
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "init ci genera pipelines de GitLab CI, Bitbucket Pipelines y Codeberg"
  - version: 10.0.0
    date: 2026-12-19
    changes: "Escribir reglas de contenido en lugar de `compiler.output` y los plugins sync"
  - version: 9.12.1
    date: 2026-12-18
    changes: "Se añade init editor. Se añade init database. Se añade init analytics"
  - version: 9.11.0
    date: 2026-12-09
    changes: "Documentación de la configuración de frameworks, la detección de librerías i18n, las preguntas interactivas e init repository"
  - version: 9.8.1
    date: 2026-11-13
    changes: "init también registra los plugins de lint / Prettier; se añade init ai; se ignoran los archivos .content en las rutas de TanStack"
  - version: 9.5.13
    date: 2026-09-29
    changes: "init solo instala los paquetes y configura el framework; se añade un subcomando por paso; --interactive falla sin terminal"
  - version: 9.5.6
    date: 2026-09-21
    changes: "Agregar el subcomando init infra"
  - version: 8.6.4
    date: 2026-03-31
    changes: "Agregar opción --no-gitignore"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Agregar comando init"
author: aymericzip
---

# Inicializar Intlayer

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

`intlayer init` añade Intlayer a un proyecto existente. Detecta tu framework, tu gestor de paquetes y la librería de i18n que ya usas, y luego instala los paquetes y escribe la configuración por ti. Cuando termine, sigue la guía de tu framework para declarar tu contenido.

Todo lo demás (traducción con IA, workflows de CI, skills para agentes, servidor MCP, herramientas del editor, Studio, editor visual, analítica, base de datos, infraestructura) es opcional: elígelo en la [checklist de `--interactive`](#modo-interactivo) o ejecuta su [subcomando dedicado](#configurar-un-paso-a-la-vez).

## Tabla de contenidos

<TOC/>

## Qué hace

Ejecutado desde la raíz del proyecto, `intlayer init`:

1. **Instala los paquetes** de tu stack (p. ej. `intlayer`, `react-intlayer`, `vite-intlayer`) y actualiza los paquetes de Intlayer desactualizados.
2. **Crea el archivo de configuración**: `intlayer.config.ts`, o `intlayer.config.mjs` en un proyecto JavaScript. Nunca sobrescribe un archivo de configuración existente.
3. **Configura TypeScript**: añade los tipos de Intlayer (`.intlayer/**/*.ts`) a cada `tsconfig.json`.
4. **Actualiza `.gitignore`**: añade la carpeta generada `.intlayer` a un archivo existente (omítelo con `--no-gitignore`).
5. **Conecta tu framework**, consulta la [tabla de abajo](#configuracion-del-framework).
6. **Registra los plugins de lint y formato**: si el proyecto usa ESLint (9+) u oxlint, o formatea con Prettier, instala `eslint-plugin-intlayer` / `prettier-plugin-intlayer` y los añade a tu configuración. Si no puede editar una configuración de forma segura, muestra el snippet que debes pegar.

La configuración generada solo declara el inglés, o los locales de los archivos de mensajes JSON que encuentre. Añade los tuyos en `internationalization.locales` ([referencia de configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md)).

### Configuración del framework

| Framework                                                                         | Qué cambia `init`                                                                                                                                                                          |
| --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Next.js App Router                                                                | Envuelve `next.config.ts` con `withIntlayer()`, crea `proxy.ts` (`middleware.ts` antes de Next.js 16), mueve tus páginas a `app/[locale]` y envuelve el layout raíz con `IntlayerProvider` |
| Next.js Pages Router                                                              | Envuelve `next.config.ts` con `withIntlayer()`                                                                                                                                             |
| TanStack Start (React)                                                            | Añade `intlayer()` a `vite.config.ts`, ignora los archivos `.content` en `routes/`, mueve tus rutas a `{-$locale}` y envuelve el documento raíz con `IntlayerProvider`                     |
| Apps de Vite (React, Vue, Svelte, Solid, Preact, Lit, React Router, SvelteKit, …) | Añade el plugin `intlayer()` a `vite.config.ts` e ignora los archivos `.content` en `routes/` con TanStack Router                                                                          |
| Nuxt                                                                              | Añade el módulo `nuxt-intlayer` a `nuxt.config.ts`                                                                                                                                         |
| Astro                                                                             | Añade la integración `intlayer()` a `astro.config.mjs`                                                                                                                                     |
| React Native / Expo                                                               | Añade el plugin de Metro de Intlayer a `metro.config.js`, o crea el archivo                                                                                                                |
| Express, Fastify, Hono, Elysia, NestJS (sobre Express)                            | Registra el middleware de Intlayer en el archivo de entrada de tu servidor                                                                                                                 |

- Las páginas y las rutas solo se mueven bajo un segmento de locale cuando el locale forma parte de la URL ([routing](#opciones) `prefix-no-default` o `prefix-all`).
- El código que no se puede transformar de forma segura queda intacto: el comando muestra lo que debes añadir a mano.
- `--no-framework-setup` omite la configuración del proyecto: archivo de configuración, `tsconfig.json`, `.gitignore` y archivos del framework.

### Migrar desde otra librería de i18n

Si el proyecto ya usa una librería de i18n (i18next, react-i18next, next-intl, next-i18next, vue-i18n, `@nuxtjs/i18n`, react-intl, Lingui, svelte-i18n, ngx-translate, …), `init` conecta Intlayer detrás de ella:

- instala el adaptador de compatibilidad `@intlayer/*` correspondiente
- mueve la librería original a `devDependencies`, ya que el adaptador ocupa su lugar en el bundle
- crea `intlayer.config.ts` con los locales encontrados y una [regla de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md) que apunta a tus archivos de mensajes, como `{ format: 'next-intl' }`
- añade el plugin del adaptador a `vite.config.ts`, `astro.config.mjs`, `next.config.ts` o `nuxt.config.ts`
- deja intactos tus rutas, providers y layouts

Tus llamadas de traducción siguen funcionando tal cual. Consulta la [guía de migración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration.md) de cada librería.

## Modo interactivo

```bash
npx intlayer init --interactive
```

`--interactive` (`-i`) te deja elegir qué configurar:

1. **Una checklist de pasos de configuración**, preseleccionados salvo la GitHub App, la extensión de Chrome, el editor visual, la analítica, la base de datos y la infraestructura (lint y Prettier solo si el proyecto ya los usa):
   - **Codebase**: paquetes, configuración del proyecto, traducción con IA, pipelines de CI, GitHub App
   - **DevTools**: extensión de VS Code, reglas de lint, plugin de Prettier, extensión de Chrome
   - **Asistente de código**: skills de IA, servidor MCP, LSP del editor
   - **Studio**: inicio de sesión en Studio, editor visual local, analítica, base de datos, repositorio git, infraestructura (app de escritorio o self-hosting)
2. **El routing por locale** de las apps web, como con `--routing`.
3. **Cómo declaras tu contenido**, como con `--content`: la organización, su formato y, para los catálogos JSON, la sintaxis de los mensajes.

Las preguntas de routing y contenido se omiten cuando se detecta una librería de i18n existente, ya que conserva su propio routing y sus catálogos.

`--interactive` necesita un terminal. Sin él (agente de IA, job de CI), el comando falla y lista los [subcomandos](#configurar-un-paso-a-la-vez) que debes ejecutar en su lugar.

## Opciones

- `--project-root [projectRoot]`: la raíz del proyecto. Por defecto, la carpeta más cercana con un `package.json`, empezando por el directorio de trabajo.
- `-i, --interactive`: elegir los pasos de configuración en una checklist, consulta [Modo interactivo](#modo-interactivo).
- `--routing <routing>`: cómo aparece el locale en tus URLs:
  - `prefix-no-default` (por defecto): `/about`, `/fr/about`
  - `prefix-all`: `/en/about`, `/fr/about`
  - `no-prefix`: `/about`, el locale viene de una cookie o de un header
  - `search-params`: `/about?locale=fr`
  - `none`: sin proxy ni segmento de locale, gestionas el locale tú mismo
- `--content <layout>`: cómo declaras tu contenido:
  - `multilingual`: `{fileName}.content.{ts,json}` junto al componente, todos los locales en un archivo (por defecto para `ts`, una regla de contenido para `json`)
  - `per-locale`: `{fileName}.{locale}.content.{ts,json}` junto al componente (añade una regla de contenido)
  - `centralized`: un archivo `/locales/{locale}.{json,po}` por locale (añade una regla de contenido)
  - `namespaces`: archivos `/locales/{locale}/{namespace}.{json,po}` (añade una regla de contenido)
- `--content-format <format>`: con `--content`. `ts` o `json` para `multilingual` / `per-locale`, `json` o `po` para `centralized` / `namespaces`. Por defecto, el primero.
- `--message-format <format>`: con `--content centralized` o `namespaces` en JSON. La sintaxis de mensajes de los archivos, escrita en el `format` de la regla: `icu` (por defecto), `i18next`, `vue-i18n` o `intlayer`.
- `--no-gitignore`: no añadir `.intlayer` a `.gitignore`.
- `--no-framework-setup`: omitir la configuración del proyecto.
- `--no-eslint`: no activar las reglas de lint de Intlayer.
- `--no-prettier`: no añadir el plugin de Prettier de Intlayer.
- `--no-github-actions`: con `--interactive`, no generar nunca los pipelines de CI, aunque estén seleccionados.

## Configurar un paso a la vez

Cada paso de la checklist de `--interactive` tiene su propio subcomando. Nunca hacen preguntas cuando sus valores se pasan como flags, así que puedes ejecutarlos desde un agente de IA o un job de CI (`studio` y `repository` siguen esperando a tu navegador).

| Comando                                                                        | Qué configura                                                                                                                                                                                                       |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `intlayer init packages`                                                       | Instala los paquetes de Intlayer que faltan y actualiza los desactualizados                                                                                                                                         |
| `intlayer init project [--routing <routing>] [--content <layout>]`             | Archivo de configuración, TypeScript, `.gitignore` y la [configuración del framework](#configuracion-del-framework)                                                                                                 |
| `intlayer init ai [--provider <provider>] [--model <model>] [--api-key <key>]` | Instala el SDK del proveedor de IA, lista sus modelos y guarda la API key en `.env`                                                                                                                                 |
| `intlayer init ci [--provider <provider>]`                                     | Los pipelines `fill` y `test`, para `github`, `gitlab`, `bitbucket` o `codeberg`. Por defecto, el host de tu remoto `origin`                                                                                        |
| `intlayer init github-app`                                                     | Abre la página de instalación de la [GitHub App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/github_app.md), que añade los mismos pipelines en una pull request. Solo para repositorios de GitHub |
| `intlayer init vscode-extension`                                               | Recomienda la extensión de Intlayer en `.vscode/extensions.json`                                                                                                                                                    |
| `intlayer init lsp`                                                            | El servidor de lenguaje de Intlayer en `.vscode/settings.json`                                                                                                                                                      |
| `intlayer init eslint`                                                         | Las reglas de lint de Intlayer (ESLint / oxlint), si el proyecto ya usa un linter                                                                                                                                   |
| `intlayer init prettier`                                                       | El plugin de Prettier de Intlayer, si el proyecto ya formatea con Prettier                                                                                                                                          |
| `intlayer init skills [--platform <platform>] [--skills <skills…>]`            | La documentación de Intlayer como skills para agentes de IA                                                                                                                                                         |
| `intlayer init mcp [--platform <platform>] [--transport <stdio/sse>]`          | El servidor MCP de Intlayer                                                                                                                                                                                         |
| `intlayer init extension [--browser <chrome/firefox>]`                         | Abre la página de la tienda de la extensión de navegador de Intlayer                                                                                                                                                |
| `intlayer init studio`                                                         | Inicia sesión en Intlayer Studio desde tu navegador y guarda las credenciales en `.env`                                                                                                                             |
| `intlayer init editor`                                                         | Instala `intlayer-editor` como dependencia de desarrollo y activa el editor en tu configuración                                                                                                                     |
| `intlayer init analytics`                                                      | Instala `@intlayer/analytics` para medir qué contenido se muestra y hacer tests A/B sobre él                                                                                                                        |
| `intlayer init database`                                                       | Instala `@intlayer/db` y `zod` para almacenar los datos de la aplicación en tablas multilingües                                                                                                                     |
| `intlayer init repository`                                                     | Conecta tu repositorio git al proyecto de Studio y define su configuración de build, desde tu navegador                                                                                                             |
| `intlayer init infra --mode <desktop/docker/compose>`                          | La app de escritorio o un stack self-hosted                                                                                                                                                                         |

### Desde un agente de IA o un job de CI

El shell de un agente de IA no tiene terminal, así que no puede responder a los prompts. Usa el comando por defecto y luego los subcomandos que necesites:

```bash
npx intlayer init
npx intlayer init skills --platform Claude
npx intlayer init mcp --platform Claude --transport stdio
```

Sin terminal:

- `init skills` instala las skills que corresponden a tu stack, salvo que se defina `--skills` (p. ej. `--skills Usage Content React`).
- `init skills` e `init mcp` usan la plataforma de IA detectada (Claude Code, Cursor, VS Code, Windsurf, …), salvo que se defina `--platform`, y fallan con la lista de plataformas si no detectan ninguna.
- `init mcp` usa el transporte `stdio`, salvo que se defina `--transport`.
- `init infra` requiere `--mode`, e `init extension` solo muestra los enlaces a las tiendas, salvo que se defina `--browser`.

El servidor MCP siempre se configura dentro del proyecto (para Claude Code, en `.mcp.json`).

## Ejemplos

```bash
# Prefijar cada URL con el locale
npx intlayer init --routing prefix-all

# Un archivo .content.ts por componente, con todos los locales
npx intlayer init --content multilingual --content-format ts

# Catálogos JSON centralizados escritos con la sintaxis de i18next
npx intlayer init --content centralized --message-format i18next

# Un paquete de un monorepo
npx intlayer init --project-root ./apps/web

# Dejar .gitignore como está
npx intlayer init --no-gitignore
```

### Configurar la infraestructura (app de escritorio o self-hosting)

```bash
npx intlayer init infra
```

Pregunta cómo quieres ejecutar Intlayer y luego descarga y ejecuta el instalador alojado (`https://intlayer.org/install.sh`, o `install.ps1` en Windows):

- **App de escritorio**: instala el dashboard nativo en tu máquina, conectado a Intlayer Cloud.
- **Docker todo en uno**: dashboard + API + MongoDB + Redis + MinIO en un solo contenedor.
- **Docker Compose**: un contenedor por servicio, para un self-hosting escalable.

Sáltate el menú con `--mode`:

```bash
npx intlayer init infra --mode compose
```

Consulta la [referencia de `init infra`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/infra.md) para los ajustes del instalador, y la [guía de self-hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/self_hosting.md) para ver qué configura cada modo.

## Ejemplo de salida

En un proyecto Vite + React:

```bash
npx intlayer init
Checking Intlayer configuration...
Installing missing Intlayer dependencies...
✓ Installed: intlayer, react-intlayer, vite-intlayer
✓ Added .intlayer to .gitignore
✓ Updated tsconfig.json to include intlayer types
✓ Created intlayer.config.ts
✓ Updated vite.config.ts to include Intlayer plugin
✓ Intlayer init setup complete.
Next → Follow the instructions in the documentation to complete the setup:
https://intlayer.org/doc/environment/vite-and-react
```

## Preguntas frecuentes

<FAQ>

<Question title="¿Cómo añado i18n a un proyecto Next.js, Vite o Nuxt existente?">

Ejecuta `npx intlayer init` desde la raíz del proyecto. Detecta el framework y el gestor de paquetes, instala los paquetes, crea `intlayer.config.ts`, actualiza `tsconfig.json` y `.gitignore`, y conecta el bundler o el módulo. Después añade tus idiomas a `internationalization.locales` y declara tu contenido. El código que no puede modificar con seguridad se deja como está y se te muestran las instrucciones.

</Question>

<Question title="¿Es seguro ejecutar intlayer init dos veces?">

Sí. El comando es idempotente: una segunda ejecución omite lo que ya está configurado y nunca sobrescribe un archivo de configuración existente. Sí actualiza los paquetes de Intlayer obsoletos. Si quieres instalar los paquetes sin cambios en tus archivos de configuración, `tsconfig.json`, `.gitignore` o archivos del framework, pasa `--no-framework-setup`.

</Question>

<Question title="¿Por qué falla intlayer init --interactive en CI o en un agente de IA?">

La lista interactiva de `--interactive` necesita un terminal para leer tus respuestas, y los jobs de CI y los shells de los agentes no lo tienen. Ejecuta `npx intlayer init` sin el flag y añade los pasos que quieras con sus subcomandos, como `intlayer init ci` o `intlayer init mcp --platform Claude`. Nunca se pregunta por los valores pasados como flags.

</Question>

</FAQ>

## Notas

- El comando es idempotente: puedes volver a ejecutarlo sin riesgo, omite lo que ya está configurado.
- Nunca se sobrescribe un archivo de configuración existente.
- Se omiten los archivos `tsconfig.json` sin array `include` (configuraciones de tipo solución con references).
- El comando termina con un error si no encuentra ningún `package.json` en la raíz del proyecto.
