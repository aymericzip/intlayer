---
createdAt: 2024-08-11
updatedAt: 2026-12-27
priority: 5
title: "intlayer fill: traducir diccionarios con IA"
description: "Completa las traducciones que faltan, audita las existentes y traduce tus diccionarios de Intlayer con IA desde la CLI, en local o en CI."
keywords:
  - Rellenar
  - Auditar
  - Traducir
  - Diccionarios
  - CLI
  - Intlayer
  - IA
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - cli
  - fill
author: aymericzip
---

# Rellenar / auditar / traducir diccionarios

```bash packageManager="npm"
npx intlayer fill
```

```bash packageManager="yarn"
yarn intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer fill
```

```bash packageManager="bun"
bun x intlayer fill
```

`intlayer fill` busca en tus archivos de declaración de contenido traducciones faltantes, inconsistencias estructurales e incompatibilidades de tipo, y escribe las actualizaciones que mantienen tus diccionarios consistentes y completos.

<iframe title="Tus archivos JSON de i18n, revisados y completados por la IA" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Puntos clave:

- Divide archivos JSON grandes en chunks para mantenerse dentro de los límites de la ventana de contexto del modelo de IA.
- Reintenta la traducción si el formato de salida es incorrecto.
- Incorpora contexto específico de la aplicación y del archivo para una precisión de traducción mejorada.
- Para el contenido extraído por el compilador, envía el componente fuente junto con los strings, para que cada uno se traduzca sabiendo dónde se muestra (botón, título, placeholder…).
- En modo `complete`, nunca sobrescribe las traducciones existentes.
- Procesa archivos, chunks y locales en paralelo usando un sistema de cola para aumentar la velocidad.

## Alias:

- `fill` no tiene alias: `intlayer dictionary` (`dictionaries`, `dic`) solo agrupa `build`, `watch`, `pull` y `push`.

## Ejemplos de salida:

```bash
npx intlayer fill

Preparing Intlayer (v7.5.14)
Done 76ms
@intlayer/ai found - Run process locally
Provider: (default) - Model: (default) - API Key: ✓
Affected dictionary keys for processing: app, comp-test, hello-world, lang-switcher
 - [comp-test]      No locales to fill, Skipping comp-test.content.json
 - [app]            Processing app.content.tsx
 - [app]            Filling missing metadata for app.content.tsx
 - [hello-world]    Processing test.content.ts
 - [hello-world]   [French (fr)]      Preparing test.content.ts
 - [hello-world]   [Spanish (es)]     Preparing test.content.ts
 - [lang-switcher]  Processing langSwitcher.content.ts
 - [lang-switcher]  Filling missing metadata for langSwitcher.content.ts
 - [hello-world]    Translation completed successfully for test.content.ts
 - [lang-switcher] [Spanish (es)]     Preparing langSwitcher.content.ts
 - [app]           [French (fr)]      Preparing app.content.tsx
 - [app]           [Spanish (es)]     Preparing app.content.tsx
 - [hello-world]    Content declaration written to test.content.ts
 - [app]            Translation completed successfully for app.content.tsx
 - [app]            Content declaration written to app.content.tsx
 - [lang-switcher]  Translation completed successfully for langSwitcher.content.ts
 - [lang-switcher]  Content declaration written to langSwitcher.content.ts
```

## Argumentos:

**Opciones de lista de archivos:**

- **`-f, --file [files...]`**: Una lista de archivos específicos de declaración de contenido para auditar. Si no se proporciona, se auditarán todos los archivos `*.content.{ts,js,mjs,cjs,tsx,jsx,json,json5,jsonc,md,mdx,yaml,yml}` descubiertos según la configuración de tu archivo.

  > Ejemplo: `npx intlayer fill -f src/home/app.content.ts`

- **`-k, --keys [keys...]`**: Filtrar diccionarios basados en claves. Si no se proporciona, se auditarán todos los diccionarios.

  > Ejemplo: `npx intlayer fill -k key1 key2`

- **`--key [keys...]`**: Filtrar diccionarios basados en claves (alias de --keys).

  > Ejemplo: `npx intlayer fill --key key1 key2`

- **`--excluded-keys [excludedKeys...]`**: Excluir diccionarios basados en claves. Si no se proporciona, se auditarán todos los diccionarios.

  > Ejemplo: `npx intlayer fill --excluded-keys key1 key2`

- **`--excluded-key [excludedKeys...]`**: Excluir diccionarios basados en claves (alias de --excluded-keys).

  > Ejemplo: `npx intlayer fill --excluded-key key1 key2`

- **`--path-filter [pathFilters...]`**: Filtrar diccionarios por ruta de archivo. La coincidencia es exacta, relativa al directorio base: los patrones glob no se expanden.

  > Ejemplo: `npx intlayer fill --path-filter "src/home/app.content.ts"`

**Opciones de salida de entradas:**

- **`--source-locale [sourceLocale]`**: La locale fuente desde la cual traducir. Si no se especifica, se usará la locale por defecto de tu configuración.

- **`--output-locales [outputLocales...]`**: Locales destino a las cuales traducir. Si no se especifica, se usarán todas las locales de tu configuración excepto la locale fuente.

- **`--mode [mode]`**: Modo de traducción: `complete`, `review`. Por defecto es `complete`. `complete` llenará todo el contenido faltante, `review` llenará el contenido faltante y revisará las claves existentes.

**Opciones de Git:**

- **`--git-diff`**: Ejecutar solo en diccionarios que incluyan cambios desde la base (por defecto `origin/main`) hasta la rama actual (por defecto: `HEAD`).
- **`--git-diff-base`**: Especificar la referencia base para el git diff (por defecto `origin/main`).
- **`--git-diff-current`**: Especificar la referencia actual para el git diff (por defecto `HEAD`).
- **`--uncommitted`**: Incluir cambios no confirmados.
- **`--unpushed`**: Incluir cambios no enviados.
- **`--untracked`**: Incluir archivos no rastreados.

  > Ejemplo: `npx intlayer fill --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > Ejemplo: `npx intlayer fill --uncommitted --unpushed --untracked`

**Opciones de IA:**

- **`--model [model]`**: El modelo de IA a usar para la traducción (por defecto: `claude-haiku-5-5`). Solo se aplica con tu propia clave API, o con `ollama` / `lmstudio`.
- **`--provider [provider]`**: El proveedor de IA a usar para la traducción. Por defecto, `ai.provider` de tu configuración; si no, `anthropic`.
- **`--temperature [temperature]`**: Configuración de temperatura para el modelo de IA.
- **`--api-key [apiKey]`**: Proporciona tu propia clave API para el servicio de IA.
- **`--custom-prompt [prompt]`**: Proporciona un prompt personalizado para tus instrucciones de traducción.
- **`--application-context [applicationContext]`**: Proporciona contexto adicional para la traducción por IA.
- **`--data-serialization [dataSerialization]`**: El formato de serialización de datos a utilizar para las funciones de IA de Intlayer. Opciones: `json` (estándar, confiable), `toon` (menos tokens, menos consistente).

  > Ejemplo: `npx intlayer fill --model gpt-3.5-turbo --provider openai --temperature 0.5 --api-key sk-1234567890 --application-context "Mi aplicación es una tienda de gatos"`

**Opciones de variables de entorno:**

- **`-e, --env`**: Especifica el entorno (por ejemplo, `development`, `production`).
- **`--env-file [envFile]`**: Proporciona un archivo de entorno personalizado desde el cual cargar las variables.

  > Ejemplo: `npx intlayer fill --env-file .env.production.local`

  > Ejemplo: `npx intlayer fill --env production`

**Opciones de configuración:**

- **`--base-dir`**: Especifica el directorio base para el proyecto.

  > Ejemplo: `npx intlayer fill --base-dir ./src`

- **`--no-cache`**: Deshabilita la caché.

  > Ejemplo: `npx intlayer fill --no-cache`

- **`--ci`**: Ejecuta el comando en cada proyecto Intlayer del monorepo (o solo en el actual si se ejecuta desde un directorio de proyecto). Se pueden inyectar credenciales por proyecto mediante `INTLAYER_PROJECT_CREDENTIALS`, un objeto JSON que asocia cada ruta de proyecto a `{ "clientId", "clientSecret" }`.

  > Ejemplo: `npx intlayer fill --ci`

**Opciones de preparación:**

- **`--build`**: Fuerza la construcción de los diccionarios antes del llenado, `--build false` la omite. Sin la opción, se usa la caché de construcción.

- **`--skip-metadata`**: Omitir el llenado de metadatos faltantes (descripción, título, etiquetas) para los diccionarios.

- **`--no-component-context`**: No enviar a la IA el componente fuente de los diccionarios extraídos por el compilador. Por defecto, el código del componente (truncado a 30.000 caracteres) se adjunta a la solicitud de traducción como contexto.

**Opciones de registro:**

- **`--verbose`**: Habilitar el registro detallado para depuración. (por defecto en true usando CLI)

## Traducir con Claude Code, Codex u OpenCode

Si ya has iniciado sesión en un agente de código, `intlayer fill` puede traducir con él. No necesitas ninguna clave API:

```bash
# claude-code | codex | opencode
npx intlayer fill --provider claude-code
```

Para usarlo por defecto, define el provider en tu configuración:

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

export default {
  ai: {
    provider: "claude-code",
  },
} satisfies IntlayerConfig;
```

- Instala la CLI del agente e inicia sesión. Después instala `@intlayer/ai` en tu proyecto.
- Intlayer ejecuta la CLI en tu máquina y nunca lee sus credenciales. El uso cuenta en tu propia cuenta y sus límites.
- `claude-code` usa el modelo `haiku` por defecto, `codex` y `opencode` eligen el suyo. Cámbialo con `--model`.
- Si `ANTHROPIC_API_KEY` está definida en tu entorno, Claude Code usa esa clave en lugar de tu suscripción.
- Estos providers solo funcionan en la CLI, no en Studio. `--temperature` no tiene efecto en ellos.

## Ejemplo:

```bash packageManager="npm"
npx intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="yarn"
yarn intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="pnpm"
pnpm intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="bun"
bun x intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

Este comando traducirá el contenido del inglés al francés y español para todos los archivos de declaración de contenido en el directorio `src/home/` usando el modelo Claude Haiku 5.5.

## Preguntas frecuentes

<FAQ>

<Question title="¿Necesito una cuenta de Intlayer para traducir con intlayer fill?">

No. Con tu propia clave de proveedor de IA (`--api-key` o `ai.apiKey` en la configuración) y el paquete `@intlayer/ai` instalado, la traducción se ejecuta en tu máquina y pagas a tu proveedor. Ollama no necesita clave. Sin una clave local, el comando pasa por el backend de Intlayer, que requiere credenciales de Studio (`npx intlayer login`).

</Question>

<Question title="¿Qué proveedores de IA admite intlayer fill?">

Anthropic es el predeterminado. También puedes poner `ai.provider` o `--provider` en OpenAI, Mistral, DeepSeek, Gemini, OpenRouter, Groq, Amazon Bedrock, Google Vertex, Together AI o un modelo local con Ollama, entre otros. La [referencia de configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md) enumera todos los valores aceptados. Elige el modelo con `ai.model` o `--model`.

</Question>

<Question title="¿Cómo traduzco solo el contenido modificado en una pull request?">

Ejecuta `fill` con `--git-diff`. Limita la ejecución a los diccionarios con cambios entre una referencia base y la actual, `origin/main` y `HEAD` por defecto:

```bash
npx intlayer fill --git-diff --git-diff-base origin/main
```

En CI, descarga suficiente historial de git para que la rama base esté disponible.

</Question>

</FAQ>
