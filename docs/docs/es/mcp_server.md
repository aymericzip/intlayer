---
createdAt: 2025-06-07
updatedAt: 2026-12-29
priority: 6
title: "Servidor MCP de Intlayer para asistentes de IA"
description: "Conecta el servidor MCP de Intlayer a Cursor, VS Code o Claude Desktop para que tu asistente de IA lea la documentación y ayude a configurar Intlayer."
keywords:
  - Servidor MCP
  - Gestión de Servidor
  - Optimización
  - Intlayer
  - Documentación
  - Configuración
  - Características
slugs:
  - doc
  - mcp-server
history:
  - version: 10.0.0
    date: 2026-12-29
    changes: "Las herramientas de Studio solo se listan una vez conectado a Intlayer Studio. Se añaden herramientas de administración de la plataforma"
  - version: 9.13.0
    date: 2026-12-22
    changes: "Se añaden las herramientas de inicio de sesión, claves de acceso y publicación de la configuración"
  - version: 9.7.3
    date: 2026-11-10
    changes: "Se añaden las herramientas de analítica y la autenticación por clave de acceso en el servidor remoto"
  - version: 9.3.3
    date: 2026-08-21
    changes: "Group the platform setup sections into tabs"
  - version: 5.5.12
    date: 2025-07-11
    changes: "Añadida configuración de ChatGPT. Añadida configuración de Claude Desktop. Añadido transporte Streamable HTTP y servidor remoto"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historial inicial"
author: aymericzip
---

# Servidor MCP de Intlayer

El **Servidor MCP (Model Context Protocol) de Intlayer** proporciona asistencia para IDE potenciada por IA, adaptada al ecosistema Intlayer.

## Configuración a través de la CLI de Intlayer (recomendado)

Intlayer proporciona un comando de la CLI para configurar automáticamente el servidor MCP en tu proyecto.

```bash packageManager="npm"
npx intlayer init mcp
```

```bash packageManager="yarn"
yarn intlayer init mcp
```

```bash packageManager="pnpm"
pnpm intlayer init mcp
```

```bash packageManager="bun"
bun x intlayer init mcp
```

Este comando hará lo siguiente:

1. Te preguntará qué plataforma estás usando (Cursor, VS Code, Claude Code, etc.).
2. Te preguntará qué método de transporte quieres usar (Servidor local (stdio) o Servidor remoto (Streamable HTTP)).
3. Actualizará tu archivo de configuración (p. ej. `.cursor/mcp.json`, `.vscode/mcp.json` o `.mcp.json` para Claude Code).

## ¿Dónde puedo usarlo?

- En entornos modernos de desarrollo como **Cursor**, **VS Code** y cualquier IDE que soporte el protocolo MCP.
- En tu asistente de IA favorito como **Claude Desktop**, **Gemini**, **ChatGPT**, etc.

## ¿Por qué usar el Servidor MCP de Intlayer?

Al habilitar el Servidor MCP de Intlayer en tu IDE, desbloqueas:

- **Documentación Contextualizada**
  El servidor MCP carga y expone la documentación de Intlayer. Para acelerar tu configuración, tus migraciones, etc.
  Esto asegura que las sugerencias de código, las opciones de comandos y las explicaciones estén siempre actualizadas y sean relevantes.

- **Integración Inteligente de CLI**
  Accede y ejecuta comandos de la CLI de Intlayer directamente desde la interfaz de tu IDE. Usando el servidor MCP, puedes permitir que tu asistente de IA ejecute comandos como `intlayer dictionaries build` para actualizar tus diccionarios, o `intlayer dictionaries fill` para completar tus traducciones faltantes.

  > Consulta la lista completa de comandos y opciones en la [documentación de la CLI de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/index.md).

- **Acceso a Studio y a la analítica**
  Una vez iniciada la sesión, tu asistente puede configurar tu proyecto de Intlayer Studio, gestionar sus diccionarios y analizar su audiencia: tráfico por locale y página, exposición de contenido, conversiones y tests A/B.

## Servidor local (stdio) vs Servidor remoto (Streamable HTTP)

El servidor MCP se puede usar de dos maneras:

- Servidor local (stdio)
- Servidor remoto (Streamable HTTP)

### Servidor local (stdio) (recomendado)

Intlayer proporciona un paquete NPM que puede instalarse localmente en tu máquina. Puede instalarse en tu IDE favorito, como VS Code, Cursor, así como en tu aplicación de asistente local, como ChatGPT, Claude Desktop, etc.

Este servidor es la forma recomendada de usar el servidor MCP, ya que integra todas las funcionalidades del servidor MCP, incluyendo las herramientas CLI.

### Servidor remoto (Streamable HTTP)

Intlayer lo aloja en https://mcp.intlayer.org, con el transporte Streamable HTTP. Es público, gratuito y no requiere autenticación.

No tiene herramientas CLI, autocompletado con IA, etc. Sin credenciales, solo funcionan las herramientas de documentación. Envía una clave de acceso para usar también las herramientas de Studio y analítica, consulta [Herramientas de analítica](#herramientas-de-analitica).

> Debido a los costos de alojamiento del servidor, no se puede garantizar la disponibilidad del servidor remoto. Limitamos el número de conexiones simultáneas. Recomendamos usar el método de transporte del servidor local (stdio) para una experiencia más confiable.

## Configuración a través de la extensión de VS Code de Intlayer

1. Abre la paleta de comandos (Ctrl+Shift+P o Cmd+Shift+P).
2. Escribe `Intlayer: Setup MCP`
3. Elige la plataforma que usas (ej. `VS Code`, `Cursor`, `Windsurf`, `OpenCode`, `Claude Code`, `GitHub Copilot Workspace`, etc.).
4. Elige el MCP a instalar (stdio, Streamable HTTP)
5. Presiona Enter.

## Configuración manual

<Tabs defaultTab="cursor">
  <Tab label="Cursor" value="cursor">

### Configuración en Cursor

Sigue la [documentación oficial](https://docs.cursor.com/context/mcp) para configurar el servidor MCP en Cursor.

En la raíz de tu proyecto, agrega el siguiente archivo de configuración `.cursor/mcp.json`:

#### Servidor local (stdio) (recomendado)

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"]
    }
  }
}
```

#### Servidor remoto (Streamable HTTP)

Apunta tu cliente MCP al servicio alojado:

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer-sse": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.intlayer.org"]
    }
  }
}
```

Con `@latest`, `npx` obtiene la última versión publicada en cada arranque en lugar de reutilizar su copia en caché.

  </Tab>
  <Tab label="VS Code" value="vscode">

### Configuración en VS Code

Sigue la [documentación oficial](https://code.visualstudio.com/docs/copilot/chat/mcp-servers) para configurar el servidor MCP en VS Code.

Para usar el servidor Intlayer MCP con VS Code, necesitas configurarlo en los ajustes de tu espacio de trabajo o usuario.

#### Servidor local (stdio) (recomendado)

Crea un archivo `.vscode/mcp.json` en la raíz de tu proyecto:

```json fileName=".vscode/mcp.json"
{
  "servers": {
    "intlayer": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"]
    }
  }
}
```

#### Servidor remoto (Streamable HTTP)

Apunta tu cliente MCP al servicio alojado:

```json fileName=".vscode/mcp.json"
{
  "servers": {
    "intlayer-sse": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.intlayer.org"]
    }
  }
}
```

  </Tab>
  <Tab label="ChatGPT" value="chatgpt">

### Configuración en ChatGPT

#### Servidor remoto (Streamable HTTP)

Sigue la [documentación oficial](https://platform.openai.com/docs/mcp#test-and-connect-your-mcp-server) para configurar el servidor MCP en ChatGPT.

1. Ve al [panel de prompts](https://platform.openai.com/prompts)
2. Haz clic en `+ Create`
3. Haz clic en `Tools (Create or +)`
4. Selecciona `MCP Server`
5. Haz clic en `Add new`
6. Rellena los siguientes campos:
   - URL: `https://mcp.intlayer.org`
   - Label: `Intlayer MCP Server`
   - Name: `intlayer-mcp-server`
   - Authentication: `None`

7. Haz clic en `Save`

  </Tab>
  <Tab label="Claude Desktop" value="claude-desktop">

### Configuración en Claude Desktop

Sigue la [documentación oficial](https://modelcontextprotocol.io/quickstart/user#2-add-the-filesystem-mcp-server) para configurar el servidor MCP en Claude Desktop.

Ruta del archivo de configuración:

- macOS: `~/Library/Application\ Support/Claude/claude_desktop_config.json`
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`

#### Servidor local (stdio) (recomendado)

```json fileName="claude_desktop_config.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"]
    }
  }
}
```

#### Servidor remoto (Streamable HTTP)

```json fileName="claude_desktop_config.json"
{
  "mcpServers": {
    "intlayer-sse": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.intlayer.org"]
    }
  }
}
```

  </Tab>
  <Tab label="Claude Code (CLI)" value="claude-code">

### Configuración en Claude Code (CLI)

Sigue la [documentación oficial](https://modelcontextprotocol.io/quickstart/user) para configurar el servidor MCP en Claude Code.

#### Servidor local (stdio) (recomendado)

Para conectar el servidor MCP de Intlayer a Claude Code usando stdio:

```bash
claude mcp add intlayer -- npx -y @intlayer/mcp@latest
```

#### Servidor remoto (Streamable HTTP)

Para conectar el servidor MCP de Intlayer a Claude Code usando Streamable HTTP:

```bash
claude mcp add intlayer https://mcp.intlayer.org -t http
```

  </Tab>
</Tabs>

## Uso del Servidor MCP vía CLI

También puedes ejecutar el servidor MCP de Intlayer directamente desde la línea de comandos para pruebas, depuración o integración con otras herramientas.

```bash
# Instalar globalmente
npm install -g @intlayer/mcp

# O usar directamente con npx (recomendado)
npx @intlayer/mcp
```

## Configura Intlayer Studio desde tu asistente

En el servidor local, tu asistente puede iniciar sesión en tu nombre y conectar tu aplicación a Intlayer Studio. Pide, por ejemplo:

> Inicia mi sesión en Intlayer Studio, crea un proyecto para esta aplicación, conéctala y luego publica su configuración y contenido.

| Herramienta                                      | Para qué sirve                                                                         |
| ------------------------------------------------ | -------------------------------------------------------------------------------------- |
| `intlayer-login`                                 | Iniciar sesión desde el navegador. La sesión dura 2 horas y se comparte con la CLI     |
| `intlayer-session-get`                           | Mostrar el usuario conectado y la organización, el proyecto y el entorno seleccionados |
| `intlayer-organization-select`                   | Trabajar en otra organización                                                          |
| `intlayer-cms-project-create`, `-select`         | Crear o seleccionar el proyecto                                                        |
| `intlayer-cms-environment-create`, `-select`     | Crear o seleccionar un entorno                                                         |
| `intlayer-access-key-create`, `-list`, `-delete` | Gestionar las claves de acceso del proyecto                                            |
| `intlayer-config-push`                           | Publicar la configuración local: locales, editor, feature flags                        |
| `intlayer-push`                                  | Publicar el contenido local                                                            |
| `intlayer-logout`                                | Eliminar la sesión de tu máquina                                                       |

`intlayer-access-key-create` escribe `INTLAYER_CLIENT_ID` e `INTLAYER_CLIENT_SECRET` en el archivo de entorno de tu aplicación, añade ese archivo a `.gitignore` y activa las credenciales en `intlayer.config`. El secreto no se muestra en la conversación. Por defecto, la clave puede leer y escribir contenido, configuración y feature flags, pero no eliminarlos.

La organización, el proyecto y el entorno seleccionados así solo se aplican a la sesión: tu panel no cambia. La CLI comparte la sesión, así que `intlayer push` usa el último entorno seleccionado. Pasa `--env production` para volver a producción.

> La sesión tiene los mismos permisos que tu cuenta, excepto eliminar proyectos y organizaciones.

### Qué herramientas se listan

Para no sobrecargar el contexto de tu asistente, el servidor solo lista las herramientas que puede usar:

- **Sin conexión a Studio**: la documentación, las herramientas CLI locales y `intlayer-login` en el servidor local.
- **Conectado** con una sesión o una clave de acceso: también contenido, proyectos, claves de acceso, analítica, base de datos, feature flags, `intlayer-push` y `intlayer-pull`.

La lista se actualiza al iniciar o cerrar sesión. Si tu cliente no muestra las nuevas herramientas, vuelve a conectar el servidor MCP.

En el servidor remoto, `intlayer-login` no está disponible. Envía el token de sesión en una cabecera `Authorization: Bearer <session-token>` o usa una clave de acceso. En ese caso, `intlayer-access-key-create` devuelve el secreto en la conversación.

## Herramientas de administración de la plataforma

Estas herramientas son para los administradores de la plataforma, por ejemplo en una instancia autoalojada. Solo se listan en el servidor local, cuando un administrador ha iniciado sesión con `intlayer-login`. La clave de acceso de un administrador también sirve si tiene el permiso `user:admin`.

| Herramienta                           | Para qué sirve                                                                                |
| ------------------------------------- | --------------------------------------------------------------------------------------------- |
| `intlayer-admin-users-list`           | Listar las cuentas, con los registros más recientes primero                                   |
| `intlayer-admin-user-deletion-impact` | Ver las sesiones, espacios de trabajo y proyectos que se eliminan con una cuenta              |
| `intlayer-admin-user-sessions-revoke` | Cerrar la sesión de una cuenta en todos los navegadores y CLI                                 |
| `intlayer-admin-user-delete`          | Eliminar definitivamente una cuenta, sus sesiones y los espacios de trabajo que nadie más usa |

Cerrar sesiones y eliminar una cuenta requieren el correo de la cuenta y un motivo. El servidor los registra junto con el administrador que lo pidió. Tu propia cuenta, los demás administradores y las cuentas con una suscripción activa no se pueden eliminar de esta forma.

## Herramientas de analítica

El servidor responde preguntas como «¿qué locales crecieron este mes?», «¿a qué páginas llegan los visitantes franceses?» o «¿por qué bajaron las conversiones la semana pasada?» con la analítica recopilada por tu proyecto de Intlayer Studio.

| Herramienta                              | Para qué sirve                                                                                                         |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `intlayer-analytics-get-schema`          | Listar las dimensiones y métricas disponibles, la retención de datos, las locales y los experimentos A/B               |
| `intlayer-analytics-run-report`          | Páginas vistas, visitantes, páginas de entrada, exposición de contenido y conversiones por fecha, locale, página…      |
| `intlayer-analytics-run-realtime-report` | Actividad de los últimos 60 minutos                                                                                    |
| `intlayer-analytics-list-annotations`    | Eventos fechados que explican un cambio: ediciones de contenido, commits del repositorio, nuevas locales, experimentos |
| `intlayer-analytics-page-flow`           | Rutas de navegación desde una página                                                                                   |

Los informes solo contienen datos agregados y anónimos. Todas las fechas están en UTC.

### Funnels

Un funnel sigue las visitas a través de pasos ordenados; a cada uno se llega con una página o un objetivo `track()`.

| Herramienta               | Para qué sirve                                                       |
| ------------------------- | -------------------------------------------------------------------- |
| `intlayer-funnel-list`    | Listar los funnels guardados y sus pasos                             |
| `intlayer-funnel-targets` | Listar las páginas y los objetivos `track()` que puede usar un paso  |
| `intlayer-funnel-report`  | Conversión, tiempo mediano y salidas de cada paso, por idioma y país |
| `intlayer-funnel-create`  | Guardar un funnel, visible en la página **Analytics** del panel      |
| `intlayer-funnel-update`  | Renombrar un funnel o reemplazar sus pasos                           |
| `intlayer-funnel-delete`  | Eliminar un funnel guardado                                          |

Crear, modificar y eliminar un funnel requiere el permiso **ANALYTICS : WRITE**.

### Autenticación

En el servidor local, inicia sesión con `intlayer-login`. Para un acceso duradero, crea una clave de acceso en el panel de tu proyecto (**Project settings > Access keys**) y activa el permiso **ANALYTICS : READ**. Conserva solo los permisos que tu asistente necesita.

<Tabs>
  <Tab label="Servidor local (stdio)" value="local-server">

Define las credenciales como variables de entorno del servidor:

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"],
      "env": {
        "INTLAYER_CLIENT_ID": "<your-client-id>",
        "INTLAYER_CLIENT_SECRET": "<your-client-secret>"
      }
    }
  }
}
```

  </Tab>
  <Tab label="Servidor remoto (Streamable HTTP)" value="remote-server">

Envía las credenciales como cabeceras:

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "url": "https://mcp.intlayer.org",
      "headers": {
        "x-intlayer-client-id": "<your-client-id>",
        "x-intlayer-client-secret": "<your-client-secret>"
      }
    }
  }
}
```

  </Tab>
</Tabs>

> Evita pegar tu client secret en el chat: quedaría guardado en el historial de la conversación.

## Preguntas frecuentes

<FAQ>

<Question title="¿Necesito una cuenta de Intlayer para usar el servidor MCP?">

No para lo básico. Sin iniciar sesión puedes buscar en la documentación, y el servidor local también ejecuta herramientas de la CLI como build y content test. Las herramientas de Studio y de analítica necesitan `intlayer-login` o una clave de acceso. Traducir con `intlayer-fill` requiere acceso a IA, ya sea tu propia clave de API de un proveedor o una cuenta de Intlayer.

</Question>

<Question title="¿Puede mi asistente de IA traducir mi aplicación a través del servidor MCP de Intlayer?">

Sí, con el servidor local. La herramienta `intlayer-fill` traduce el contenido que falta, y puedes limitarla por clave de diccionario, archivo, idioma de salida o cambios de git. Escribe en tus archivos de contenido, así que revisa el diff después. Pide al asistente que ejecute `intlayer-content-test` para ver lo que aún falta. Consulta el [comando fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/fill.md).

</Question>

<Question title="¿Qué diferencia hay entre el servidor MCP de Intlayer y las Agent Skills?">

El servidor MCP es un proceso en ejecución que expone herramientas que tu asistente puede llamar: búsqueda en la documentación, comandos de la CLI y acciones de Studio. Las [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/agent_skills.md) son archivos de instrucciones copiados en tu proyecto que explican cómo escribir código de Intlayer para tu framework. Funcionan bien juntos.

</Question>

</FAQ>
