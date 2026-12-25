---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer doc review: revisar docs traducidas"
description: Aprende cómo revisar archivos de documentación para calidad, consistencia y completitud en diferentes locales.
keywords:
  - Revisión
  - Documento
  - Documentación
  - IA
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - doc-review
history:
  - version: 9.5.2
    date: 2026-09-12
    changes: "Añadir el flag `--ci`"
  - version: 9.0.0
    date: 2026-06-17
    changes: "Añadir opción --log"
author: aymericzip
---

# Revisar Documento

El comando `doc review` analiza archivos de documentación para calidad, consistencia y completitud en diferentes locales.

## Puntos clave:

- Divide los archivos markdown grandes en chunks que caben en la ventana de contexto del modelo de IA.
- Omite los chunks ya traducidos y sin cambios.
- Procesa archivos y locales en paralelo con una cola.

```bash packageManager="npm"
npx intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="yarn"
yarn intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="pnpm"
pnpm intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="bun"
bun x intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

`--doc-pattern`, `--base-locale` y `--locales` son obligatorios. Los ejemplos siguientes los omiten para mostrar una opción cada vez.

Úselo para comprobar que los archivos ya traducidos son correctos. En la mayoría de los casos:

- Use `doc translate` cuando el archivo traducido todavía no exista.
- Use `doc review` cuando ya exista.

> Revisar un archivo completo consume más tokens de entrada que traducirlo, pero `doc review` omite las partes sin cambios.

## Argumentos:

**Opciones de lista de archivos:**

- **`--doc-pattern [docPattern...]`**: Patrones glob de los archivos a revisar.

  > Ejemplo: `npx intlayer doc review --doc-pattern "docs/**/*.md" "src/**/*.mdx"`

- **`--excluded-glob-pattern [excludedGlobPattern...]`**: Patrones glob de los archivos a excluir.

  > Ejemplo: `npx intlayer doc review --excluded-glob-pattern "docs/internal/**"`

- **`--skip-if-modified-before [skipIfModifiedBefore]`**: Omitir el archivo si ha sido modificado antes del tiempo dado.
  - Hora absoluta, como "2025-12-05" (string o Date)
  - Tiempo relativo en ms, como `1 * 60 * 60 * 1000` (1 hora)
  - Lee la fecha de actualización del archivo con `fs.stat`, por lo que Git u otras herramientas que modifiquen archivos pueden afectarla.

  > Ejemplo: `npx intlayer doc review --skip-if-modified-before "2025-12-05"`

- **`--skip-if-modified-after [skipIfModifiedAfter]`**: Omitir el archivo si ha sido modificado dentro del tiempo dado.
  - Hora absoluta, como "2025-12-05" (string o Date)
  - Tiempo relativo en ms, como `1 * 60 * 60 * 1000` (1 hora)
  - Lee la fecha de actualización del archivo con `fs.stat`, por lo que Git u otras herramientas que modifiquen archivos pueden afectarla.

  > Ejemplo: `npx intlayer doc review --skip-if-modified-after "2025-12-05"`

- **`--skip-if-exists`**: Omitir el archivo si ya existe.

  > Ejemplo: `npx intlayer doc review --skip-if-exists`

**Opciones de modo de revisión:**

- **`--mode [mode]`**: Cómo se ejecuta la revisión. Por defecto `apply`.

  - `apply`: traduce con IA los bloques divergentes y escribe los archivos.
  - `report`: sin llamadas a la IA. Registra los bloques que requieren atención (números de línea y contenido, locales base y destino), para que otro agente escriba las traducciones.
  - `synthesis`: sin llamadas a la IA ni salida por bloque. Solo registra el resumen final.

  > Ejemplo: `npx intlayer doc review --mode report`

  > Ejemplo: `npx intlayer doc review --mode synthesis`

Todos los modos terminan con una síntesis: los documentos alineados con su documento base y los que aún tienen bloques por editar.

**Opciones de salida de entrada:**

- **`--locales [locales...]`**: Locales de destino a revisar.

  > Ejemplo: `npx intlayer doc review --locales fr es de`

- **`--base-locale [baseLocale]`**: Locale de origen (documento base) contra el cual comparar.

  > Ejemplo: `npx intlayer doc review --base-locale en`

**Opciones de procesamiento de archivos:**

- **`--nb-simultaneous-file-processed [nbSimultaneousFileProcessed]`**: Número de revisiones (un archivo en un locale) ejecutadas simultáneamente. Por defecto: 3, máximo: 10.

  > Ejemplo: `npx intlayer doc review --nb-simultaneous-file-processed 5`

**Opciones de IA:**

- **`--model [model]`**: Modelo de IA (p. ej. `gpt-3.5-turbo`).
- **`--provider [provider]`**: Proveedor de IA.
- **`--temperature [temperature]`**: Temperatura del modelo de IA.
- **`--api-key [apiKey]`**: Su propia clave API para el servicio de IA.
- **`--application-context [applicationContext]`**: Contexto adicional para la IA.
- **`--data-serialization [dataSerialization]`**: Formato de datos de las funciones de IA: `json` (estándar, fiable), `toon` (menos tokens, menos consistente).
- **`--custom-prompt [prompt]`**: Personaliza el prompt base de revisión. En la mayoría de los casos, prefiera `--custom-instructions`.

  > Ejemplo: `npx intlayer doc review --model deepseek-chat --provider deepseek --temperature 0.5 --api-key sk-1234567890 --application-context "Mi aplicación es una tienda de gatos"`

**Opciones de variables de entorno:**

- **`--env`**: Especifica el entorno (por ejemplo, `development`, `production`).
- **`--env-file [envFile]`**: Proporciona un archivo de entorno personalizado para cargar variables.
- **`--base-dir`**: Especifica el directorio base para el proyecto.
- **`--no-cache`**: Desactiva la caché.

  > Ejemplo: `npx intlayer doc review --base-dir ./docs --env-file .env.production.local`

- **`--ci`**: Ejecuta el comando en cada proyecto Intlayer del monorepo (o solo en el actual si se ejecuta desde un directorio de proyecto). Se pueden inyectar credenciales por proyecto mediante `INTLAYER_PROJECT_CREDENTIALS`, un objeto JSON que asocia cada ruta de proyecto a `{ "clientId", "clientSecret" }`.

  > Ejemplo: `npx intlayer doc review --ci`

**Opciones de registro:**

- **`--verbose`**: Habilita el registro detallado para depuración. (por defecto es true usando CLI)

  > Ejemplo: `npx intlayer doc review --verbose`

**Opciones de instrucciones personalizadas:**

- **`--custom-instructions [customInstructions]`**: Instrucciones añadidas al prompt, como reglas de formato o de traducción de URLs.

  > Ejemplo: `npx intlayer doc review --custom-instructions "Evitar traducir URLs y mantener el formato markdown"`

  > Ejemplo: `npx intlayer doc review --custom-instructions "$(cat ./instructions.md)"`

**Opciones de Git:**

- **`--git-diff`**: Solo se ejecuta en los archivos modificados entre la base (por defecto `origin/main`) y la rama actual (por defecto `HEAD`).
- **`--git-diff-base`**: Especificar la referencia base para git diff (por defecto `origin/main`).
- **`--git-diff-current`**: Especificar la referencia actual para git diff (por defecto: `HEAD`).
- **`--uncommitted`**: Incluir cambios no confirmados.
- **`--unpushed`**: Incluir cambios no enviados.
- **`--untracked`**: Incluir archivos no rastreados.

  > Ejemplo: `npx intlayer doc review --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > Ejemplo: `npx intlayer doc review --uncommitted --unpushed --untracked`

> La ruta del archivo de salida se construye reemplazando estos patrones:
>
> - `/{{baseLocale}}/` por `/{{locale}}/` (Unix)
> - `\{{baseLocale}}\` por `\{{locale}}\` (Windows)
> - `_{{baseLocale}}.` por `_{{locale}}.`
> - `{{baseLocale}}_` por `{{locale}}_`
> - `.{{baseLocale}}.` por `.{{locale}}.`
>
> Si ningún patrón coincide, se añade `.{{locale}}` antes de la extensión del archivo: `./my/file.md` pasa a `./my/file.fr.md` para el francés.
