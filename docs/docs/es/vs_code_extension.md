---
createdAt: 2025-03-17
updatedAt: 2026-12-26
priority: 6
title: Extensión Oficial para VS Code
description: Aprende a usar la extensión Intlayer en VS Code para mejorar tu flujo de trabajo de desarrollo. Navega rápidamente entre contenido localizado y gestiona tus diccionarios de manera eficiente.
keywords:
  - Extensión VS Code
  - Intlayer
  - Localización
  - Herramientas de Desarrollo
  - React
  - Next.js
  - JavaScript
  - TypeScript
slugs:
  - doc
  - vs-code-extension
history:
  - version: 10.0.0
    date: 2026-12-25
    changes: "Añadidas las bibliotecas i18n compatibles y el comando para renombrar"
  - version: 10.0.0
    date: 2026-12-25
    changes: "Traducciones faltantes en la pestaña Intlayer y búsqueda por texto"
  - version: 10.0.0
    date: 2026-12-23
    changes: "Aviso cuando la versión de Intlayer instalada no es compatible con la extensión"
  - version: 7.3.0
    date: 2025-11-25
    changes: "Añadido el comando para extraer contenido"
  - version: 6.1.5
    date: 2025-09-30
    changes: "Añadido gif de demostración"
  - version: 6.1.0
    date: 2025-09-24
    changes: "Añadida sección de selección de entorno"
  - version: 6.0.0
    date: 2025-09-22
    changes: "Pestaña Intlayer / Comandos Rellenar y Probar"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historial inicial"
author: aymericzip
---

# Extensión Oficial para VS Code

## Descripción general

[**Intlayer**](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension) es la extensión oficial de Visual Studio Code para **Intlayer**, diseñada para mejorar la experiencia del desarrollador al trabajar con contenido localizado en tus proyectos.

- [Enlace de la extensión](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension)

![Extensión Intlayer para VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vs_code_extension_demo.webp?raw=true)

## Funcionalidades

### Extraer Contenido

Extrae contenido de tus componentes React / Vue / Svelte / Angular, todo a la vez o texto por texto con las indicaciones `Extract · Ignore` al final de cada línea.

![Extraer contenido](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_extract_content.webp?raw=true)

### Rellenar Diccionarios

Traduce con IA los idiomas que faltan en un archivo de contenido.

![Rellenar diccionarios](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_fill_active_dictionary.webp?raw=true)

### Navegación Instantánea

Pasa el cursor sobre una clave para leer sus traducciones y haz clic en ella para abrir su archivo de contenido.

![Navegar entre un componente y su archivo de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_navigation.webp?raw=true)

### Renombrar claves

Pulsa `F2` sobre una clave de diccionario para renombrarla en sus archivos de contenido y en todos los componentes que la usan.

![Renombrar una clave de diccionario](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_rename_key.webp?raw=true)

### Generador de declaración de contenido

Crea archivos de contenido de diccionario en varios formatos (TypeScript, ESM, CommonJS, JSON, JSONC, JSON5, Markdown, YAML).

![Crear archivo de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_create_content_file.webp?raw=true)

### Probar diccionarios

Prueba diccionarios para detectar traducciones faltantes.

![Probar diccionarios](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_test_missing_dictionary.webp?raw=true)

### Mantén tus diccionarios actualizados

Mantén tus diccionarios actualizados con el contenido más reciente de tu proyecto.

![Reconstruir diccionario](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_rebuild_dictionary.webp?raw=true)

### Análisis del proyecto

Lista los componentes cuyos textos siguen hardcodeados y los diccionarios que tu código nunca usa.

![Componentes sin extraer y contenido sin usar](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_not_extracted.webp?raw=true)

## Bibliotecas i18n compatibles

No tienes que reescribir tu código para usar la extensión. Intlayer ofrece un adaptador para cada una de estas bibliotecas: tus imports y tus llamadas de traducción no cambian, e Intlayer sirve el contenido.

![Pasar el cursor e ir a la definición de una clave de react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_compat.webp?raw=true)

En estas llamadas dispones de los textos al final de la línea, las vistas previas al pasar el cursor, el acceso a la definición, la lista **Active File** y la detección de contenido sin usar.

| Biblioteca                                                                                                  | Adaptador                 | Llamadas que entiende la extensión                                                                    |
| ----------------------------------------------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------- |
| [i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/i18next.md)                  | `@intlayer/i18next`       | `i18next.t('key')`, `i18next.getFixedT(lng, 'ns')`                                                    |
| [react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/react-i18next.md)      | `@intlayer/react-i18next` | `useTranslation('ns')`, `t('key')`, `<Trans i18nKey="key" />`                                         |
| [next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/next-i18next.md)        | `@intlayer/next-i18next`  | `useTranslation('ns')`, `t('key')`, `<Trans i18nKey="key" />`                                         |
| [next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/next-intl.md)              | `@intlayer/next-intl`     | `useTranslations('ns')`, `await getTranslations('ns')`, `t('key')`                                    |
| [use-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/next-intl.md)               | `@intlayer/use-intl`      | `useTranslations('ns')`, `createTranslator({ namespace })`, `t('key')`                                |
| [react-intl (FormatJS)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/react-intl.md) | `@intlayer/react-intl`    | `intl.formatMessage({ id })`, `<FormattedMessage id="key" />`                                         |
| [vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/vue-i18n.md)                | `@intlayer/vue-i18n`      | `useI18n()`, `t('key')`, `$t('key')`, también en los templates                                        |
| [@nuxtjs/i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/nuxtjs-i18n.md)         | `@intlayer/nuxtjs-i18n`   | `useI18n()`, `t('key')`                                                                               |
| [svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/svelte-i18n.md)          | `@intlayer/svelte-i18n`   | `$_('key')`, `$t('key')`, `$_({ id: 'key' })`                                                         |
| [ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/ngx-translate.md)      | `@intlayer/ngx-translate` | `translate.instant('key')`, `translate.get('key')`, `{{ 'key' \| translate }}`, `[translate]="'key'"` |
| [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/lingui.md)                    | `@intlayer/lingui`        | `useLingui()`, `` t`…` ``, `i18n._('id')`, `<Trans id="key" />`                                       |

Cuando abres un proyecto que usa una de estas bibliotecas sin Intlayer, la extensión te propone configurar el adaptador. Elige **Set up Intlayer** para ejecutar `intlayer init`.

## Uso

### Navegación rápida

1. Abre un proyecto que use Intlayer o una [biblioteca i18n compatible](#bibliotecas-i18n-compatibles).
2. Localiza una llamada a `useIntlayer()`, como:

   ```tsx
   const content = useIntlayer("app");
   ```

3. **Haz clic con comando** (`⌘+Click` en macOS) o **Ctrl+Click** (en Windows/Linux) sobre la clave (por ejemplo, `"app"`).
4. VS Code abrirá automáticamente el archivo de diccionario correspondiente, por ejemplo, `src/app.content.ts`.

### Pestaña Intlayer (Barra de Actividad)

Consulta qué diccionarios tienen traducciones faltantes, rellénalos y busca tu contenido por clave o por texto desde una pestaña lateral dedicada.

![Pestaña Intlayer (Barra de Actividad)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_search_dictionary.webp?raw=true)

Usa la pestaña lateral para navegar y gestionar diccionarios:

- Abre el ícono de Intlayer en la Barra de Actividad. Su insignia cuenta los diccionarios con traducciones faltantes.
- **Actions** empieza con tu cuenta de Studio: haz clic en ella para iniciar sesión, abrir Studio o cerrar sesión. Debajo están todos los comandos de Intlayer: contenido (Fill, Review, Test, Build, Extract), Studio (Pull, Push), herramientas y configuración (proveedor de IA, servidor MCP, agent skills, servidor de lenguaje, reglas de lint, CI…).
- **Active File** lista los diccionarios usados o declarados por el archivo abierto, con el texto de cada campo. Haz clic en un campo para abrir su declaración. Si el archivo contiene textos hardcodeados, extráelos desde ahí.
- **Missing Translations** lista los diccionarios incompletos y los idiomas que les faltan. Un idioma que falta es una advertencia, o un error si está en tus `requiredLocales`.
- **All Dictionaries** lista todos los diccionarios con su estado. Pasa el cursor sobre una fila para previsualizar sus traducciones y haz clic en ella para abrir el archivo de contenido. El archivo de contenido abierto en el editor aparece seleccionado.
- **Not Extracted** lista los componentes cuyos textos siguen hardcodeados. Despliega la sección para analizar el proyecto y extrae un componente desde su fila.
- **Unused Content** lista los diccionarios que tu código nunca usa. Despliega la sección para analizar el proyecto.
- Usa la lupa de **All Dictionaries** (**Intlayer: Search Dictionaries**) para encontrar un diccionario por su clave, o un campo por el texto que muestra tu aplicación.
- Usa la varita de una fila para rellenar sus traducciones faltantes. Haz clic derecho en una fila para hacer pull o push.

### Acceso a los comandos

Construye, envía, descarga, rellena y prueba diccionarios de contenido con facilidad.

![Listar comandos](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_list_commands.webp?raw=true)

Puedes acceder a los comandos desde la **Paleta de Comandos**.

```sh
Cmd + Shift + P (macOS) / Ctrl + Shift + P (Windows/Linux)
```

- **Construir Diccionarios**
- **Enviar Diccionarios**
- **Obtener Diccionarios**
- **Rellenar Diccionarios**
- **Probar Diccionarios**
- **Crear Archivo de Diccionario**

### Compatibilidad de versiones

La extensión sigue la versión mayor de Intlayer. Si tu proyecto usa una versión mayor anterior (por ejemplo, Intlayer v9 con la extensión v10), el formato de los archivos de contenido, la configuración y el servidor de lenguaje son distintos, por lo que la extensión muestra una advertencia con dos acciones:

- **Run intlayer upgrade**: Ejecuta en una terminal el [comando `upgrade`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/upgrade.md) de la nueva versión. Actualiza los paquetes y luego migra la configuración y los archivos de contenido.
- **Migration guide**: Abre las notas de cada versión mayor por la que hay que pasar.

El comando solo migra archivos de la versión mayor anterior. Desde una versión más antigua, como la v6, sigue las guías de migración en orden. La extensión también las indica cuando la actualización no se completa.

### Carga de Variables de Entorno

Guarda tus claves API de IA, así como el ID y el secreto de cliente de Intlayer, en variables de entorno.

Cuando `intlayer.config` lee `process.env`, la extensión carga el primer archivo de entorno que encuentra en tu proyecto para ejecutar los comandos de Intlayer.

- **Orden de carga (por prioridad)**: `.env.<env>.local` → `.env.<env>` → `.env.local` → `.env`
- **No destructivo**: los valores existentes en `process.env` no son sobrescritos.
- **Alcance**: los archivos se leen desde el directorio del proyecto Intlayer. En un monorepo, cada proyecto usa sus propios archivos.

#### Selección del entorno activo

Abre la Paleta de Comandos y ejecuta `Intlayer: Select Environment`, luego elige el entorno (por ejemplo, `development`, `staging`, `production`). El valor por defecto es `development`.

## Preguntas frecuentes

<FAQ>

<Question title="¿Cómo encuentro las traducciones que faltan en VS Code?">

Abre el icono de Intlayer en la Activity Bar. La insignia cuenta los diccionarios incompletos, y **Missing Translations** lista cada uno con los idiomas que le faltan. Los idiomas listados en `requiredLocales` aparecen como errores y los demás como advertencias. La varita de una fila completa los huecos con IA.

</Question>

<Question title="¿Cómo extraigo strings hardcodeados a archivos de traducción en VS Code?">

Abre un componente de React, Vue, Svelte o Angular y usa la indicación `Extract · Ignore` al final de una línea para tratar un texto, o ejecuta la acción extract para moverlos todos a un archivo de contenido a la vez. Para encontrar los componentes que aún faltan, despliega **Not Extracted** en la pestaña de Intlayer.

</Question>

<Question title="¿Tengo que instalar el Intlayer LSP aparte de la extensión de VS Code?">

No. El [language server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/lsp.md) viene incluido en la extensión y arranca solo, así que ir a la definición, las vistas previas al pasar el cursor y el autocompletado de claves funcionan sin configuración adicional. Instala `@intlayer/lsp` tú mismo solo para otros editores o agentes, como Neovim, Helix o Claude Code.

</Question>

</FAQ>
