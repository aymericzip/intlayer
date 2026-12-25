---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer doc translate: traducir docs Markdown"
description: Aprende cómo traducir automáticamente archivos de documentación usando servicios de traducción AI.
keywords:
  - Traducir
  - Documento
  - Documentación
  - AI
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - doc-translate
author: aymericzip
---

# Traducir Documento

El comando `doc translate` traduce automáticamente archivos de documentación desde un locale base a locales destino usando servicios de traducción AI.

## Puntos clave:

- Divide los archivos markdown grandes en fragmentos que caben en la ventana de contexto del modelo de IA.
- Reintenta un fragmento cuando el formato de salida es incorrecto.
- Envía el contexto de tu aplicación y los fragmentos vecinos para mejorar la precisión.
- Sobrescribe las traducciones existentes. Pasa `--skip-if-exists` para conservarlas.
- Procesa archivos, fragmentos y locales en paralelo con una cola.

```bash packageManager="npm"
npx intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="yarn"
yarn intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="pnpm"
pnpm intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="bun"
bun x intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

`--doc-pattern`, `--base-locale` y `--locales` son obligatorios. Los ejemplos siguientes los omiten para mostrar una opción cada vez.

## Argumentos:

**Opciones de lista de archivos:**

- **`--doc-pattern [docPattern...]`**: Patrones glob para coincidir con archivos de documentación a traducir.

  > Ejemplo: `npx intlayer doc translate --doc-pattern "docs/**/*.md" "src/**/*.mdx"`

- **`--excluded-glob-pattern [excludedGlobPattern...]`**: Patrones glob para excluir archivos de la traducción.

  > Ejemplo: `npx intlayer doc translate --excluded-glob-pattern "docs/internal/**"`

- **`--skip-if-modified-before [skipIfModifiedBefore]`**: Omitir el archivo si ha sido modificado antes del tiempo dado.
  - Tiempo absoluto, como "2025-12-05" (string o Date)
  - Tiempo relativo en ms, como `1 * 60 * 60 * 1000` (1 hora)
  - Lee la hora de actualización del archivo traducido con `fs.stat`, así que Git u otras herramientas que modifican archivos pueden afectarla.

  > Ejemplo: `npx intlayer doc translate --skip-if-modified-before "2025-12-05"`

- **`--skip-if-modified-after [skipIfModifiedAfter]`**: Omitir el archivo si ha sido modificado dentro del tiempo dado.
  - Tiempo absoluto, como "2025-12-05" (string o Date)
  - Tiempo relativo en ms, como `1 * 60 * 60 * 1000` (1 hora)
  - Lee la hora de actualización del archivo traducido con `fs.stat`, así que Git u otras herramientas que modifican archivos pueden afectarla.

  > Ejemplo: `npx intlayer doc translate --skip-if-modified-after "2025-12-05"`

- **`--skip-if-exists`**: Omitir el archivo si ya existe.

  > Ejemplo: `npx intlayer doc translate --skip-if-exists`

**Opciones de salida de entrada:**

- **`--locales [locales...]`**: Locales de destino para traducir la documentación.

  > Ejemplo: `npx intlayer doc translate --locales fr es de`

- **`--base-locale [baseLocale]`**: Locale de origen desde el cual traducir.

  > Ejemplo: `npx intlayer doc translate --base-locale en`

**Opciones de procesamiento de archivos:**

- **`--nb-simultaneous-file-processed [nbSimultaneousFileProcessed]`**: Número de fragmentos traducidos simultáneamente, entre todos los archivos y locales. Por defecto: 20.

  > Ejemplo: `npx intlayer doc translate --nb-simultaneous-file-processed 5`

**Opciones de IA:**

- **`--model [model]`**: El modelo de IA a usar para la traducción (por ejemplo, `gpt-3.5-turbo`).
- **`--provider [provider]`**: El proveedor de IA a usar para la traducción.
- **`--temperature [temperature]`**: Configuración de temperatura para el modelo de IA.
- **`--api-key [apiKey]`**: Proporciona tu propia clave API para el servicio de IA.
- **`--application-context [applicationContext]`**: Proporciona contexto adicional para la traducción de IA.
- **`--data-serialization [dataSerialization]`**: El formato de serialización de datos a utilizar para las funciones de IA de Intlayer. Opciones: `json` (estándar, confiable), `toon` (menos tokens, menos consistente).
- **`--custom-prompt [prompt]`**: Personaliza el prompt base de traducción. En la mayoría de los casos, es preferible `--custom-instructions`.

  > Ejemplo: `npx intlayer doc translate --model deepseek-chat --provider deepseek --temperature 0.5 --api-key sk-1234567890 --application-context "Mi aplicación es una tienda de gatos"`

**Opciones de variables de entorno:**

- **`--env`**: Especifica el entorno (por ejemplo, `development`, `production`).
- **`--env-file [envFile]`**: Proporciona un archivo de entorno personalizado para cargar variables.
- **`--base-dir`**: Especifica el directorio base para el proyecto.
- **`--no-cache`**: Desactiva la caché.

  > Ejemplo: `npx intlayer doc translate --base-dir ./docs --env-file .env.production.local`

- **`--ci`**: Ejecuta el comando en cada proyecto Intlayer del monorepo (o solo en el actual si se ejecuta desde un directorio de proyecto). Se pueden inyectar credenciales por proyecto mediante `INTLAYER_PROJECT_CREDENTIALS`, un objeto JSON que asocia cada ruta de proyecto a `{ "clientId", "clientSecret" }`.

  > Ejemplo: `npx intlayer doc translate --ci`

**Opciones de registro:**

- **`--verbose`**: Habilita el registro detallado para depuración. (por defecto es true usando CLI)

  > Ejemplo: `npx intlayer doc translate --verbose`

**Opciones de instrucciones personalizadas:**

- **`--custom-instructions [customInstructions]`**: Instrucciones añadidas al prompt, como reglas de formato o de traducción de URLs.

  > Ejemplo: `npx intlayer doc translate --custom-instructions "Evitar traducir URLs y mantener el formato markdown"`

  > Ejemplo: `npx intlayer doc translate --custom-instructions "$(cat ./instructions.md)"`

**Opciones de Git:**

- **`--git-diff`**: Ejecutar solo en los archivos modificados entre la base (por defecto `origin/main`) y la rama actual (por defecto `HEAD`).
- **`--git-diff-base`**: Especificar la referencia base para git diff (por defecto `origin/main`).
- **`--git-diff-current`**: Especificar la referencia actual para git diff (por defecto: `HEAD`).
- **`--uncommitted`**: Incluir cambios no confirmados.
- **`--unpushed`**: Incluir cambios no enviados.
- **`--untracked`**: Incluir archivos no rastreados.

  > Ejemplo: `npx intlayer doc translate --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > Ejemplo: `npx intlayer doc translate --uncommitted --unpushed --untracked`

> La ruta del archivo de salida se construye reemplazando estos patrones:
>
> - `/{{baseLocale}}/` por `/{{locale}}/` (Unix)
> - `\{{baseLocale}}\` por `\{{locale}}\` (Windows)
> - `_{{baseLocale}}.` por `_{{locale}}.`
> - `{{baseLocale}}_` por `{{locale}}_`
> - `.{{baseLocale}}.` por `.{{locale}}.`
>
> Si ningún patrón coincide, `.{{locale}}` se añade antes de la extensión del archivo: `./my/file.md` pasa a ser `./my/file.fr.md` para el francés.
