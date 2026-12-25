---
createdAt: 2026-09-21
updatedAt: 2026-12-25
priority: 5
title: "intlayer init infra: autoalojar Intlayer Studio"
description: "Instala la app de escritorio de Intlayer o autoaloja Intlayer Studio con Docker, como contenedor todo en uno o stack de Docker Compose."
keywords:
  - CLI
  - Infraestructura
  - Autoalojamiento
  - Aplicación de escritorio
  - Docker
  - Docker Compose
  - Studio
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - infra
history:
  - version: 9.5.6
    date: 2026-09-21
    changes: "Agregar el comando init infra"
author: aymericzip
---

# Comando Intlayer CLI Init Infra

## Descripción

`init infra` configura Intlayer en su máquina: la aplicación de escritorio o un Studio autoalojado. Descarga el instalador alojado (`https://intlayer.org/install.sh` en macOS / Linux, `https://intlayer.org/install.ps1` en Windows) y lo ejecuta en su terminal, por lo que sus preguntas y su progreso se muestran sin cambios.

El comando pregunta cómo desea ejecutar Intlayer, o le permite omitir el paso:

- **Aplicación de escritorio**: descarga el panel de control nativo para su sistema operativo y CPU, y lo abre o instala. Se comunica con el backend de Intlayer Cloud.
- **Docker todo en uno**: panel de control + API + MongoDB + Redis + MinIO en un contenedor con un volumen. Escribe los secretos generados en `./intlayer.env` y descarga `intlayer/cms-all`.
- **Docker Compose**: un contenedor por servicio, para un autoalojamiento escalable. Escribe `docker-compose.yml` y `.env` en `./intlayer/` y descarga las imágenes.

La CLI ejecuta el instalador alojado en lugar de reimplementar sus pasos, por lo que `npx intlayer init infra` y `curl -fsSL https://intlayer.org/install.sh | sh` realizan la misma instalación.

## Uso

```bash packageManager="npm"
npx intlayer init infra [options]
```

```bash packageManager="yarn"
yarn intlayer init infra [options]
```

```bash packageManager="pnpm"
pnpm intlayer init infra [options]
```

```bash packageManager="bun"
bun x intlayer init infra [options]
```

El mismo paso se ofrece en la lista de verificación de `npx intlayer init --interactive`, en **Infraestructura (aplicación de escritorio / autoalojamiento)**.

## Opciones

- `-m, --mode <mode>` - Opcional, pero obligatorio sin terminal. Omite el menú: `desktop`, `docker` (todo en uno) o `compose`. Cualquier otro valor sale con un error que lista estos modos.

## Ejemplos

### Seleccionar el modo de forma interactiva

```bash
npx intlayer init infra
```

### Instalar la aplicación de escritorio

```bash
npx intlayer init infra --mode desktop
```

### Autoalojar con el contenedor todo en uno

```bash
npx intlayer init infra --mode docker
```

### Autoalojar con Docker Compose

```bash
npx intlayer init infra --mode compose
```

## Salida de ejemplo

```bash
npx intlayer init infra --mode compose
◇  Installer downloaded
▸ Fetching docker-compose.yml into ./intlayer
▸ Writing ./intlayer/.env

  Let's fill in .env. Press Enter to accept a suggestion;
  every value can be changed later in the file.

? Domain Intlayer will be served on (empty = localhost only):

  How should Intlayer send emails? The first account cannot be verified
  without a working mailer.

    1) Resend            API key from resend.com
    2) SMTP relay        Your own SMTP server
    3) Later             Fill in the file by hand before starting

? Choice [1-3]: 1
? Resend API key:
? Sender address [Intlayer <no-reply@example.com>]:
? OpenAI API key, enables AI translation (empty = skip):
▸ Pulling images

  Everything is installed.

  1. Start the stack:

       cd ./intlayer && docker compose up -d

  Then open http://localhost:3000
  First boot initialises the datastores, so give it a minute. The first
  account you create becomes the super admin.

    Logs      docker compose logs -f
    Stop      docker compose down
    Upgrade   docker compose pull && docker compose up -d
```

Dado un dominio (por ejemplo `example.org`), el instalador sugiere `https://studio.example.org` para el panel y `https://back.example.org` para la API, y los escribe en el archivo de entorno. Como la imagen publicada del panel solo funciona en `localhost`, después le hace compilar desde el repositorio.

- [Dominio personalizado](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/self_hosting.md#custom-domain)

## Configuración del instalador

La CLI pasa estas variables de entorno al instalador. Defínalas antes de ejecutar el comando:

```bash
INTLAYER_COMPOSE_DIR=./cms npx intlayer init infra --mode compose
```

| Variable                  | Predeterminado            | Aplica a | Descripción                                                                |
| ------------------------- | ------------------------- | -------- | -------------------------------------------------------------------------- |
| `INTLAYER_MODE`           | _(solicitado)_            | todos    | `desktop`, `docker` o `compose`, al ejecutar el instalador (CLI: `--mode`) |
| `INTLAYER_DOWNLOAD_DIR`   | `~/Downloads`             | desktop  | Dónde se guarda el instalador de la app                                    |
| `INTLAYER_IMAGE`          | `intlayer/cms-all:latest` | docker   | Imagen todo en uno a descargar                                             |
| `INTLAYER_ENV_FILE`       | `./intlayer.env`          | docker   | Dónde escribir el archivo de entorno                                       |
| `INTLAYER_CONTAINER_NAME` | `intlayer`                | docker   | Nombre del contenedor                                                      |
| `INTLAYER_DATA_VOLUME`    | `intlayer-data`           | docker   | Volumen con nombre montado en `/data`                                      |
| `INTLAYER_APP_PORT`       | `3000`                    | docker   | Puerto del host para el panel                                              |
| `INTLAYER_API_PORT`       | `3100`                    | docker   | Puerto del host para la API                                                |
| `INTLAYER_CONSOLE_PORT`   | `9001`                    | docker   | Puerto del host para la consola MinIO                                      |
| `INTLAYER_COMPOSE_DIR`    | `./intlayer`              | compose  | Dónde se escriben `docker-compose.yml` y `.env`                            |
| `INTLAYER_SELFHOST_REF`   | `main`                    | ambos    | Referencia Git de la cual se obtienen el compose y la plantilla de env     |

> Las variables de puerto solo cambian el lado del **host** del mapeo. Las imágenes publicadas tienen `http://localhost:3000` y `http://localhost:3100` compilados en el bundle del panel, así que mantenga los valores predeterminados a menos que compile sus propias imágenes.

- [guía de autoalojamiento](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/self_hosting.md#limitations)

## Requisitos

- **La aplicación de escritorio** necesita [Node.js](https://nodejs.org): la app incorpora el servidor del panel y lo inicia con el binario `node` de la máquina.
- **Los modos Docker** necesitan [Docker](https://docs.docker.com/get-docker/) (Docker Desktop con backend WSL 2 en Windows). El modo Compose también necesita el plugin `docker compose`.

## Notas

- Volver a ejecutar es seguro y sirve como actualización: el instalador nunca sobrescribe un archivo de entorno existente, descarga las últimas imágenes y conserva sus secretos.
- El instalador se descarga en un directorio temporal y se elimina al salir, sea cual sea el resultado.
- El comando sale con el código del instalador. Si la descarga falla, la CLI imprime el comando `curl … | sh` (o `irm … | iex`) para ejecutar el instalador directamente.
- Los modos Docker necesitan un servicio de correo para enviar los correos de inicio de sesión. El instalador lo solicita. Si omite la pregunta, o ejecuta sin terminal (se omiten todas las preguntas), configure Resend o SMTP en el archivo de entorno generado: consulte [Servicio de correo global](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/self_hosting.md#global-mailer).

## Relacionado

- [Guía de autoalojamiento](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/self_hosting.md)
- [Inicializar Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/init.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)
