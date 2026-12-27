---
createdAt: 2025-06-07
updatedAt: 2026-12-26
priority: 6
title: "Servidor de lenguaje de Intlayer (LSP) para tu IDE"
description: Descubra cómo el servidor de lenguaje de Intlayer aporta Go-to-Definition, búsqueda de referencias, vistas previas al pasar el cursor, autocompletado de claves y diagnósticos a su IDE y a su agente de IA.
keywords:
  - LSP
  - Servidor de lenguaje
  - Go to Definition
  - Autocompletado
  - Diagnósticos
  - IDE
  - Intlayer
  - VS Code
  - Neovim
  - TypeScript
slugs:
  - doc
  - lsp
history:
  - version: 9.9.4
    date: 2026-11-30
    changes: "Corrección de la configuración de Zed, vista previa de valores y soporte de Vue, Svelte y Astro"
  - version: 9.1.3
    date: 2026-08-10
    changes: "Se añaden búsqueda de referencias, hover, autocompletado y diagnósticos"
  - version: 8.12.0
    date: 2026-06-01
    changes: "Release LSP"
author: aymericzip
---

# Servidor LSP de Intlayer

El **servidor de lenguaje de Intlayer** conecta una llamada como `useIntlayer("home")` con el archivo `.content.ts` que la declara, en ambas direcciones. Implementa el [Language Server Protocol (LSP)](https://microsoft.github.io/language-server-protocol/), así que su IDE y su agente de IA pueden usarlo.

## Funcionalidades

| Funcionalidad                    | Atajo               | Qué hace                                                                                                                 |
| -------------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| **Ir a la definición**           | `F12` / `Cmd+Clic`  | Saltar desde una clave de diccionario o el uso de un campo a su declaración en el archivo de contenido                   |
| **Buscar todas las referencias** | `Mayús+F12`         | Desde un archivo de contenido, listar todos los puntos de llamada que usan esa clave o campo                             |
| **Hover**                        | pasar el cursor     | Previsualizar los campos de un diccionario, o el valor traducido de un campo, sin salir del archivo                      |
| **Autocompletado**               | `"` `'` `` ` `` `.` | Sugerir las claves de diccionario declaradas dentro de un getter, y los campos de contenido tras `.` o al desestructurar |
| **Diagnósticos**                 | automático          | Avisar cuando una clave no está declarada en ningún archivo de contenido                                                 |
| **Vista previa de valores**      | automático          | Mostrar el valor de cada campo en la locale por defecto al final de la línea                                             |
| **Contenido sin usar**           | automático          | Atenuar los diccionarios y campos que ningún componente lee                                                              |

- **Diccionarios fusionados**: una clave repartida entre varios archivos de contenido devuelve un resultado por archivo.
- **Compatible con monorepos**: el servidor resuelve el `intlayer.config.*` _más cercano_ a cada archivo, de modo que varios proyectos en un mismo espacio de trabajo tienen cada uno sus propios diccionarios.
- **En ambos sentidos**: en un archivo de contenido, Go-to-Definition lista los componentes que usan la clave o el campo.
- **Vue, Svelte y Astro**: los single-file components se analizan a través de sus bloques script.

### Llamadas compatibles

La clave se lee bien desde un argumento posicional de tipo cadena, bien desde un objeto de opciones (`{ namespace }`, `{ id }`).

| Biblioteca                  | Llamadas                                                 |
| --------------------------- | -------------------------------------------------------- |
| **Intlayer**                | `useIntlayer`, `getIntlayer`                             |
| **i18next / react-i18next** | `useTranslation`, `getFixedT`, `t`, `Trans`              |
| **next-intl / use-intl**    | `useTranslations`, `getTranslations`, `createTranslator` |
| **react-intl**              | `formatMessage`, `FormattedMessage`                      |
| **Lingui**                  | `useLingui`, `t`, `Trans`, `_`                           |
| **vue-i18n**                | `useI18n`                                                |

Paquetes compatibles: todos los paquetes `*-intlayer` (`next-intlayer`, `react-intlayer`, `vue-intlayer`, `svelte-intlayer`, `solid-intlayer`, `preact-intlayer`, `angular-intlayer`, `lit-intlayer`, `express-intlayer`, `hono-intlayer`, `fastify-intlayer`, `intlayer`) y los paquetes adaptadores de compatibilidad que conservan su sintaxis i18n actual.

> El servidor lee los diccionarios de la salida de compilación: ejecute `npx intlayer build` o mantenga su servidor de desarrollo en marcha.

## Instalación

El servidor se distribuye como el binario `intlayer-lsp` dentro de `@intlayer/lsp`:

```bash packageManager="npm"
npm install --save-dev @intlayer/lsp
```

```bash packageManager="yarn"
yarn add --dev @intlayer/lsp
```

```bash packageManager="pnpm"
pnpm add --save-dev @intlayer/lsp
```

```bash packageManager="bun"
bun add --dev @intlayer/lsp
```

Instálelo globalmente (`npm install -g @intlayer/lsp`) si su editor necesita `intlayer-lsp` en el `PATH`, como el plugin de Claude Code y las configuraciones de abajo que invocan el binario directamente.

## Configuración

<Tabs defaultTab="vscode">
  <Tab label="VS Code" value="vscode">

Instale la [extensión de VS Code de Intlayer](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension). El servidor de lenguaje va incluido desde la v8.12.0 y se inicia automáticamente, **no requiere configuración**.

Otras funcionalidades de la extensión:

- [documentación de la extensión de VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md)

  </Tab>
  <Tab label="Cursor / Windsurf" value="cursor">

[Cursor](https://www.cursor.com/) y [Windsurf](https://windsurf.com/) son forks de VS Code: instale la [extensión de VS Code de Intlayer](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension) una vez y el servidor se activa automáticamente, **no requiere configuración**.

  </Tab>
  <Tab label="Claude Code" value="claude-code">

El **plugin de Claude Code**, alojado en el repositorio de Intlayer, resuelve sus claves de diccionario como símbolos en lugar de recurrir a `grep`.

Ponga el binario en su `PATH`, luego registre el marketplace e instale el plugin:

```bash
npm install -g @intlayer/lsp

claude plugin marketplace add intlayer@github:aymericzip/intlayer
claude plugin install intlayer-lsp@intlayer
```

`install` también habilita el plugin. **Reinicie Claude Code**: los servidores de lenguaje se cargan al arrancar, así que el plugin no tiene efecto hasta entonces.

Claude Code inicia entonces el servidor en archivos `.ts`, `.tsx`, `.js`, `.jsx`, `.vue`, `.astro` y `.svelte`, y usa `goToDefinition`, `findReferences` y `hover` al navegar por su código.

Si Go-to-Definition sigue sin hacer nada, puede que su versión de Claude Code limite la herramienta LSP tras una bandera:

```json fileName="~/.claude/settings.json"
{
  "env": {
    "ENABLE_LSP_TOOL": "1"
  }
}
```

  </Tab>
  <Tab label="Zed" value="zed">

Zed solo inicia los servidores de lenguaje que registra el propio Zed o una extensión, por lo que `@intlayer/lsp` necesita la extensión **Intlayer**. Una entrada `lsp.intlayer-lsp.binary` solo en los ajustes (como `npx --yes @intlayer/lsp`) no inicia nada por sí sola.

Instale **Intlayer** desde la página de extensiones de Zed. Hasta que se publique allí, instale [`apps/zed-extension`](https://github.com/aymericzip/intlayer/tree/main/apps/zed-extension) con `zed: install dev extension`. Una instalación de desarrollo compila la extensión, por lo que necesita Rust instalado mediante [rustup](https://rustup.rs) con el target `wasm32-wasip2` (`rustup target add wasm32-wasip2`).

La extensión instala `@intlayer/lsp` desde npm, lo mantiene actualizado y lo inicia con el binario de Node.js propio de Zed, junto a los demás servidores de lenguaje de Zed: no hace falta ninguna configuración. Para ver los valores de los campos en el código, active los inlay hints:

```json fileName="~/.config/zed/settings.json"
{
  "inlay_hints": {
    "enabled": true,
    "show_type_hints": false,
    "show_parameter_hints": false
  }
}
```

`show_type_hints` y `show_parameter_hints` se aplican a todos los servidores de lenguaje. Ponerlos en `false` oculta los hints de tipos y parámetros de TypeScript y mantiene los valores de Intlayer.

La extensión también registra el [servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/mcp_server.md) de Intlayer, para que el agente de Zed pueda leer la documentación de Intlayer y ejecutar la CLI. Actívelo en los ajustes del Agent Panel.

Para ejecutar otra build del servidor, como un checkout local, defina `lsp.intlayer-lsp.binary`. La extensión inicia entonces ese comando en lugar del paquete npm; `arguments` toma por defecto el valor `["--stdio"]`:

```json fileName="~/.config/zed/settings.json"
{
  "lsp": {
    "intlayer-lsp": {
      "binary": {
        "path": "/usr/local/bin/node",
        "arguments": [
          "/path/to/intlayer/packages/@intlayer/lsp/dist/esm/index.mjs",
          "--stdio"
        ]
      }
    }
  }
}
```

  </Tab>
  <Tab label="Neovim" value="neovim">

Con [nvim-lspconfig](https://github.com/neovim/nvim-lspconfig), registre una configuración de servidor personalizada:

```lua fileName="~/.config/nvim/init.lua"
local lspconfig = require('lspconfig')
local configs = require('lspconfig.configs')

if not configs.intlayer_lsp then
  configs.intlayer_lsp = {
    default_config = {
      -- Iniciar el servidor con npx para no necesitar una instalación global
      cmd = { 'npx', '--yes', '@intlayer/lsp' },
      filetypes = {
        'typescript',
        'typescriptreact',
        'javascript',
        'javascriptreact',
        'vue',
        'svelte',
      },
      root_dir = lspconfig.util.root_pattern(
        'intlayer.config.ts',
        'intlayer.config.js',
        'package.json'
      ),
    },
  }
end

lspconfig.intlayer_lsp.setup({})
```

Tras reiniciar Neovim, `gd` sobre una clave de diccionario ejecuta Ir a la definición y `gr` ejecuta Buscar referencias.

  </Tab>
  <Tab label="coc.nvim" value="coc">

```json fileName="~/.config/nvim/coc-settings.json"
{
  "languageserver": {
    "intlayer": {
      "command": "npx",
      "args": ["@intlayer/lsp"],
      "filetypes": [
        "typescript",
        "typescriptreact",
        "javascript",
        "javascriptreact",
        "vue",
        "svelte"
      ],
      "rootPatterns": [
        "intlayer.config.ts",
        "intlayer.config.js",
        "package.json"
      ]
    }
  }
}
```

  </Tab>
  <Tab label="Helix" value="helix">

```toml fileName="~/.config/helix/languages.toml"
[language-server.intlayer-lsp]
command = "npx"
args = ["@intlayer/lsp"]

[[language]]
name = "typescript"
language-servers = ["intlayer-lsp", "typescript-language-server"]

[[language]]
name = "tsx"
language-servers = ["intlayer-lsp", "typescript-language-server"]
```

  </Tab>
  <Tab label="Otros editores" value="other">

Cualquier editor compatible con LSP puede ejecutar `@intlayer/lsp`. Apúntelo a:

- **Ejecutable**: `npx @intlayer/lsp`, o el binario `intlayer-lsp`
- **Transporte**: stdio (estándar)
- **Capacidades**: `definitionProvider`, `referencesProvider`, `hoverProvider`, `completionProvider` (caracteres desencadenantes `"` `'` `` ` `` `.`), diagnósticos push, `textDocumentSync: Incremental`
- **Patrones de raíz**: `intlayer.config.ts`, `intlayer.config.js`, `package.json`

Consulte la documentación LSP de su editor para el formato de configuración exacto.

  </Tab>
</Tabs>

## Nota sobre los agentes de IA en terminal

**Claude Code** actúa como un cliente LSP real, vea la pestaña anterior.

**OpenAI Codex** y la mayoría de las demás herramientas de terminal no son clientes LSP: leen y escriben archivos directamente. Ejecutar el servidor por sí solo no les ayuda; el valor viene de tenerlo activo en un editor acompañante cuyo índice el agente pueda consultar (Cursor Composer, Windsurf Cascade, Copilot Chat).

## Cómo funciona

El servidor carga el `intlayer.config.*` más cercano a cada archivo para encontrar los diccionarios compilados. La configuración, los diccionarios y la lista de archivos fuente se cachean con TTL cortos, y se invalidan cuando cambia un archivo vigilado (contenido, configuración o diccionario compilado).

En cada petición, el servidor analiza el documento (mediante [oxc](https://oxc.rs/)) e inspecciona la posición del cursor:

1. **Sobre una cadena de clave** (`useIntlayer("home")`) → devuelve todos los archivos de contenido que declaran esa clave, situados en su línea `key:`.
2. **Sobre el uso de un campo** (`content.title`, una propiedad desestructurada, `t('path.to.field')`, `<Trans>`, …) → resuelve la variable hasta su diccionario y devuelve el campo correspondiente dentro de los archivos de contenido.
3. **Desde un archivo de contenido** → ejecuta la búsqueda inversa, recorriendo las fuentes del proyecto en busca de los puntos de llamada de esa clave o campo.

## Solución de problemas

| Síntoma                                      | Causa probable                                 | Solución                                                                         |
| -------------------------------------------- | ---------------------------------------------- | -------------------------------------------------------------------------------- |
| No ocurre absolutamente nada                 | El servidor no está en ejecución               | Compruebe que `@intlayer/lsp` está instalado y que su editor lo lanza            |
| Funciona en el editor, no en Claude Code     | Plugin instalado a mitad de sesión             | Reinicie Claude Code, los servidores de lenguaje se cargan al arrancar           |
| No se encuentran definiciones para una clave | Diccionarios sin compilar                      | Ejecute `npx intlayer build`, o inicie su servidor de desarrollo                 |
| Todas las claves marcadas como no declaradas | Configuración no resuelta                      | Verifique que existe un `intlayer.config.ts` (o `.js`) en la raíz de su proyecto |
| Se usa el proyecto equivocado en un monorepo | Falta configuración por paquete                | Añada un `intlayer.config.*` a cada paquete que declare su propio contenido      |
| El servidor falla al arrancar                | Versión de Node.js demasiado antigua           | Requiere Node.js ^20.19 o ≥ 22.12                                                |
| No hay vista previa de valores en Zed        | Los inlay hints están desactivados por defecto | Defina `inlay_hints.enabled` como `true`                                         |

En VS Code, el servidor registra en **Ver → Salida → «Intlayer LSP»**, útil para confirmar qué configuración se resolvió y cuántos diccionarios se encontraron.

## Preguntas frecuentes

<FAQ>

<Question title="¿El language server de Intlayer sustituye al language server de TypeScript?">

No. Ambos funcionan en paralelo sobre los mismos archivos. TypeScript sigue encargándose de los tipos, los errores y los imports, mientras `intlayer-lsp` añade lo que depende de tus diccionarios: saltar de una clave a su archivo `.content`, encontrar los componentes que leen un campo, previsualizar traducciones y marcar claves no declaradas.

</Question>

<Question title="¿Puedo usar el Intlayer LSP con llamadas de `react-i18next` o `next-intl`?">

Sí, reconoce llamadas como `useTranslation`, `useTranslations` y `getTranslations`. Las resuelve contra los diccionarios de Intlayer, así que tu proyecto necesita una configuración de Intlayer y contenido construido, normalmente mediante un [adaptador de compatibilidad](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/react-i18next.md). Por sí solo no indexa una instalación independiente de i18next o next-intl.

</Question>

<Question title="¿Qué diferencia hay entre el Intlayer LSP y el servidor MCP?">

El LSP sirve para navegar por el código: definiciones, referencias, hover, autocompletado y diagnósticos en la posición del cursor. El [servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/mcp_server.md) da a un asistente de IA herramientas que puede llamar, como leer la documentación de Intlayer o ejecutar build y fill. Puedes instalar ambos, ya que cubren necesidades distintas.

</Question>

</FAQ>
