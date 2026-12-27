---
createdAt: 2026-06-30
updatedAt: 2026-12-27
priority: 8
title: "Autoalojar Intlayer con Docker"
description: "Ejecuta Intlayer en tu propia infraestructura: app de escritorio, contenedor Docker todo en uno o stack de Docker Compose, sin cuenta en la nube."
keywords:
  - Autoalojamiento
  - Docker
  - Docker Compose
  - Aplicación de escritorio
  - Intlayer
  - Studio
  - Instalación
  - Infraestructura
slugs:
  - doc
  - self-hosting
author: aymericzip
---

# Autoalojamiento de Intlayer

Intlayer puede ejecutarse en su propia infraestructura, sin necesidad de una cuenta de Intlayer Cloud. Hay tres configuraciones disponibles, todas gestionadas por el mismo instalador (`install.sh`, `install.ps1` en Windows o `npx intlayer init infra`):

| Setup                        | What it is                                                                             | Pick it for                                          |
| ---------------------------- | -------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| **Aplicación de escritorio** | Panel nativo para macOS, Linux y Windows                                               | Un cliente local, nada que alojar                    |
| **Docker todo en uno**       | Panel, API, MongoDB, Redis y MinIO en un **solo contenedor**                           | Pruebas e instalaciones pequeñas en una sola máquina |
| **Docker Compose**           | **Un contenedor por servicio**, cada almacén reemplazable por un servicio administrado | Producción, escalado, bases de datos gestionadas     |

## Table of Contents

<TOC/>

## Imágenes y paquetes publicados

| Artifact             | Docker Hub                                                                | GHCR mirror                                | Contents                                                                         |
| -------------------- | ------------------------------------------------------------------------- | ------------------------------------------ | -------------------------------------------------------------------------------- |
| All-in-one container | [`intlayer/cms-all`](https://hub.docker.com/r/intlayer/cms-all)           | `ghcr.io/aymericzip/intlayer/cms-all`      | app + backend + MongoDB 8 + Redis + MinIO + Chromium                             |
| Dashboard (frontend) | [`intlayer/cms-frontend`](https://hub.docker.com/r/intlayer/cms-frontend) | `ghcr.io/aymericzip/intlayer/cms-frontend` | TanStack Start dashboard on Bun                                                  |
| API (backend)        | [`intlayer/cms-backend`](https://hub.docker.com/r/intlayer/cms-backend)   | `ghcr.io/aymericzip/intlayer/cms-backend`  | Fastify REST API on Bun + Chromium                                               |
| Desktop app          | [GitHub releases](https://github.com/aymericzip/intlayer/releases/latest) | n/a                                        | `.dmg` (macOS), `.deb` / `.rpm` / `.AppImage` (Linux), `.exe` / `.msi` (Windows) |

Las tres imágenes se compilan a partir del mismo [`docker/selfhost/Dockerfile`](https://github.com/aymericzip/intlayer/tree/main/docker/selfhost) y se publican con cada versión. El stack de Compose también descarga las imágenes oficiales `mongo:8`, `redis:8-alpine` y `quay.io/minio/minio`.

## Configuración

El instalador pregunta qué configuración desea, verifica los requisitos previos (ofreciendo instalar Docker), escribe el archivo de entorno con los secretos ya generados y descarga las imágenes.

```bash packageManager="npm"
npx intlayer init infra
```

```bash packageManager="yarn"
yarn dlx intlayer init infra
```

```bash packageManager="pnpm"
pnpm dlx intlayer init infra
```

```bash packageManager="bun"
bunx intlayer init infra
```

Nunca inicia nada por sí solo: los modos Docker necesitan primero un servicio de correo, por lo que finaliza mostrando el comando a ejecutar. Volver a ejecutarlo es seguro: un archivo de entorno existente nunca se sobrescribe, por lo que también es la vía de actualización.

<Tabs group="mode">
<Tab label="Aplicación de escritorio" value="desktop">

Intlayer Studio como aplicación nativa, construida con Tauri. Inicia sesión en Intlayer Cloud (`https://studio.intlayer.org`), por lo que no hay nada que alojar. Es la opción ideal cuando prefiere un cliente local en lugar de una pestaña del navegador.

### Instalación

El instalador descarga el paquete correspondiente a su sistema operativo y CPU y luego lo abre (macOS), lo instala (`dpkg` / `rpm` en Linux) o ejecuta el asistente de instalación (Windows). También puede descargarlo manualmente desde la [página de releases](https://github.com/aymericzip/intlayer/releases/latest).

<Tabs group="os">
<Tab label="macOS / Linux" value="unix">

```sh
curl -fsSL https://intlayer.org/install.sh | sh -s -- --mode desktop
```

</Tab>
<Tab label="Windows" value="windows">

In PowerShell:

```powershell
$env:INTLAYER_MODE = "desktop"; irm https://intlayer.org/install.ps1 | iex
```

</Tab>
<Tab label="Intlayer CLI" value="cli">

```bash
npx intlayer init infra --mode desktop
```

</Tab>
</Tabs>

### Requisitos

- **Node.js**: la aplicación incorpora el servidor del panel y lo inicia con el binario `node` de la máquina. Instálelo desde [nodejs.org](https://nodejs.org) si la aplicación no se inicia.

> La compilación de escritorio publicada se comunica con el backend de Intlayer Cloud. Apuntarla a un backend autoalojado requiere reconstruir la aplicación con `VITE_BACKEND_URL` configurado en su API, consulte [Limitaciones](#limitaciones).

</Tab>
<Tab label="Docker todo en uno" value="docker">

Todo se ejecuta dentro de un único contenedor `intlayer/cms-all`, supervisado por [s6-overlay](https://github.com/just-containers/s6-overlay), con cada almacén de datos persistido en un solo volumen.

```
                ┌─────────────────────────────┐
 browser ──────▶ │  app  (TanStack Start)  :3000│ ──┐
 (localhost)    └─────────────────────────────┘   │ VITE_BACKEND_URL (baked at build)
                ┌─────────────────────────────┐   │
                │  backend (Fastify/Bun)  :3100│ ◀─┘
                └──────────────┬──────────────┘
          ┌──────────┬─────────┼──────────────┐
          ▼          ▼         ▼               ▼
      mongo:27017  redis:6379  minio:9000   Chromium
      /data/mongo  /data/redis /data/minio  (in-image)
      (1-node RS)              minio:9001
```

| Servicio    | Puerto(s) del host | Propósito                                                                    |
| ----------- | ------------------ | ---------------------------------------------------------------------------- |
| **app**     | `3000`             | Panel de control (interfaz de usuario Studio)                                |
| **backend** | `3100`             | API REST (endpoint `/health`), también sirve los archivos subidos en `/s3/…` |
| **mongo**   | interno            | MongoDB 8, conjunto de réplicas de un solo nodo `rs0`                        |
| **redis**   | interno            | Colas de trabajo (BullMQ) y almacenamiento en caché                          |
| **minio**   | `9001` (consola)   | Almacenamiento de objetos compatible con S3 para avatares, capturas y assets |
| **mailpit** | `8025`             | Mail catcher para pruebas, desactivado salvo con `MAIL_CATCHER=true`         |

El orden de inicio está regulado por las dependencias de s6 (`mongod` → inicio de replica-set, `minio` → creación del bucket, luego `backend`, luego `app`), y los servicios se reinician si fallan, por lo que el primer inicio se recupera solo.

El navegador nunca accede a MinIO: los avatares, capturas de pantalla y assets se cargan desde la API (`BACKEND_URL/s3/…`).

### Requisitos previos

- **Docker** ≥ 24: el instalador ofrece instalarlo (mediante [get.docker.com](https://get.docker.com) en Linux, Homebrew en macOS). En Windows, instale primero [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/) (backend WSL 2).
- Puertos `3000`, `3100` y `9001` libres en el host.
- Un servicio de correo: una clave API de [Resend](https://resend.com) o un relay SMTP. Para una prueba, el [mail catcher integrado](#servicio-de-correo-global) puede sustituirlo.

### 1. Instalación

Escribe `./intlayer.env` con `BETTER_AUTH_SECRET` y `S3_SECRET_ACCESS_KEY` generados, hace algunas preguntas para completar el resto, y descarga `intlayer/cms-all:latest`.

<Tabs group="os">
<Tab label="macOS / Linux" value="unix">

```sh
curl -fsSL https://intlayer.org/install.sh | sh -s -- --mode docker
```

</Tab>
<Tab label="Windows" value="windows">

In PowerShell:

```powershell
$env:INTLAYER_MODE = "docker"; irm https://intlayer.org/install.ps1 | iex
```

</Tab>
<Tab label="Intlayer CLI" value="cli">

```bash
npx intlayer init infra --mode docker
```

</Tab>
</Tabs>

### 2. Responder a las preguntas de configuración

El instalador solicita (pulse Intro para aceptar una sugerencia; cada respuesta puede modificarse en el archivo más adelante):

- **El dominio** en el que se sirve Intlayer. Déjelo vacío para quedarse en `localhost`. Con un dominio como `example.org`, sugiere `https://studio.example.org` para el panel y `https://back.example.org` para la API, y escribe `DOMAIN`, `STUDIO_URL` y `BACKEND_URL`. Consulte [Dominio personalizado](#dominio-personalizado) para los pasos siguientes.
- **El servicio de correo**: Resend (clave de API) o un relé SMTP (host, puerto, credenciales), además de la dirección del remitente. Este paso puede omitirse y hacerse a mano más tarde.
- Una **clave de API de OpenAI** opcional para las funcionalidades de IA.

Sin terminal (por ejemplo, cuando el script se ejecuta desde la CI), las preguntas se omiten y solo se generan los secretos. Abra `intlayer.env` y configure Resend **o** SMTP a mano (detalles en [Servicio de correo global](#servicio-de-correo-global)).

### 3. Iniciar

Este es el comando que imprime el instalador (con un dominio personalizado, va precedido del `docker build` que produce `intlayer/cms-all:custom`, consulte [Dominio personalizado](#dominio-personalizado)):

<Tabs group="os">
<Tab label="macOS / Linux" value="unix">

```sh
docker run -d --name intlayer \
  --restart unless-stopped \
  -p 3000:3000 -p 3100:3100 -p 9001:9001 \
  -v intlayer-data:/data \
  --env-file ./intlayer.env \
  intlayer/cms-all:latest
```

</Tab>
<Tab label="Windows" value="windows">

```powershell
docker run -d --name intlayer `
  --restart unless-stopped `
  -p 3000:3000 -p 3100:3100 -p 9001:9001 `
  -v intlayer-data:/data `
  --env-file ./intlayer.env `
  intlayer/cms-all:latest
```

</Tab>
<Tab label="Intlayer CLI" value="cli">

La CLI ejecuta el instalador, que muestra el comando `docker run …` visto en las otras pestañas. Cópielo en su terminal una vez configurado el servicio de correo.

</Tab>
</Tabs>

Abra **http://localhost:3000** (o la URL de su panel) y siga la [Configuración inicial](#configuracion-inicial). El primer inicio inicializa el conjunto de réplicas y el bucket, por lo que puede tardar un minuto.

Con `MAIL_CATCHER=true`, añada también `-p 8025:8025` para acceder al [mail catcher](#servicio-de-correo-global).

### Copia de seguridad y actualización

Todo el estado reside en el volumen `intlayer-data` (`/data/mongo`, `/data/redis`, `/data/minio`, `/data/mailpit`).

```sh
# Backup (stop the container first so MongoDB's files are consistent)
docker stop intlayer
docker run --rm -v intlayer-data:/data -v "$(pwd)":/backup busybox tar czf /backup/intlayer-data.tar.gz /data
docker start intlayer

# Restore
docker run --rm -v intlayer-data:/data -v "$(pwd)":/backup busybox tar xzf /backup/intlayer-data.tar.gz -C /
```

Para actualizar, vuelva a ejecutar el instalador (descarga la imagen más reciente y mantiene `intlayer.env`), luego ejecute `docker rm -f intlayer` y lance nuevamente el comando de inicio.

Para utilizar un MongoDB administrado en lugar del integrado, configure `MONGODB_URI` en `intlayer.env`.

</Tab>
<Tab label="Docker Compose" value="compose">

Un contenedor por servicio en una red privada de Compose. El panel y la API utilizan las imágenes publicadas `intlayer/cms-frontend` e `intlayer/cms-backend`; los almacenes de datos utilizan las imágenes oficiales `mongo`, `redis` y `minio`.

```
                ┌───────────────────┐
 browser ──────▶ │  app        :3000 │ ── SSR ──▶ http://localhost:3100
 (localhost)    └───────────────────┘
                ┌───────────────────┐
 browser ──────▶ │  backend    :3100 │
 (localhost)    └─────────┬─────────┘
          ┌───────────────┼───────────────┐
          ▼               ▼               ▼
     mongo:27017     redis:6379      minio:9000
     (1-node RS)                     minio:9001
```

| Servicio     | Imagen                  | Rol                                                                               |
| ------------ | ----------------------- | --------------------------------------------------------------------------------- |
| `app`        | `intlayer/cms-frontend` | Panel en `:3000`; espera a que el backend esté listo                              |
| `backend`    | `intlayer/cms-backend`  | API en `:3100` con Chromium; espera a Mongo, Redis y el bucket de MinIO           |
| `mongo`      | `mongo:8`               | Conjunto de réplicas de un solo nodo `rs0`, iniciado por su propio healthcheck    |
| `redis`      | `redis:8-alpine`        | Colas y caché, persistencia append-only                                           |
| `minio`      | `quay.io/minio/minio`   | Almacenamiento S3 interno (los archivos los sirve el backend); consola en `:9001` |
| `minio-init` | `quay.io/minio/mc`      | Tarea única: crea el bucket privado                                               |

Los datos se conservan en los volúmenes `intlayer_mongo-data`, `intlayer_redis-data` e `intlayer_minio-data`.

El archivo compose fija las conexiones entre servicios (`MONGODB_URI`, `REDIS_URL`, `S3_ENDPOINT`), que tienen prioridad sobre `.env`. `.env` contiene los secretos, las URL públicas y las integraciones opcionales.

### Requisitos previos

- **Docker** ≥ 24 con el plugin de Compose: el instalador ofrece instalarlo en Linux y macOS. En Windows, instale primero [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/) (backend WSL 2).
- Puertos `3000`, `3100` y `9001` libres en el host.
- Un servicio de correo: una clave API de [Resend](https://resend.com) o un relay SMTP.

### 1. Instalación

Escribe `docker-compose.yml` y un `.env` con los secretos generados en `./intlayer/`, hace las mismas preguntas de configuración que el modo todo en uno (dominio, servicio de correo, clave de OpenAI), y descarga las imágenes.

<Tabs group="os">
<Tab label="macOS / Linux" value="unix">

```sh
curl -fsSL https://intlayer.org/install.sh | sh -s -- --mode compose
```

Or by hand:

```sh
mkdir intlayer && cd intlayer
curl -fsSLO https://raw.githubusercontent.com/aymericzip/intlayer/main/docker/selfhost/docker-compose.yml
curl -fsSL  https://raw.githubusercontent.com/aymericzip/intlayer/main/docker/selfhost/.env.template -o .env
# fill in BETTER_AUTH_SECRET and S3_SECRET_ACCESS_KEY (openssl rand -hex 32)
```

</Tab>
<Tab label="Windows" value="windows">

In PowerShell:

```powershell
$env:INTLAYER_MODE = "compose"; irm https://intlayer.org/install.ps1 | iex
```

Or by hand:

```powershell
mkdir intlayer; cd intlayer
irm https://raw.githubusercontent.com/aymericzip/intlayer/main/docker/selfhost/docker-compose.yml -OutFile docker-compose.yml
irm https://raw.githubusercontent.com/aymericzip/intlayer/main/docker/selfhost/.env.template -OutFile .env
# fill in BETTER_AUTH_SECRET and S3_SECRET_ACCESS_KEY
```

</Tab>
<Tab label="Intlayer CLI" value="cli">

```bash
npx intlayer init infra --mode compose
```

</Tab>
</Tabs>

### 2. Configurar un servicio de correo

Si omitió la pregunta sobre el servicio de correo, complete Resend **o** SMTP en `intlayer/.env`, exactamente igual que para el contenedor todo en uno (consulte [Servicio de correo global](#servicio-de-correo-global)). El mail catcher integrado solo está disponible en la imagen todo en uno.

### 3. Iniciar

```sh
cd intlayer && docker compose up -d
```

Con un dominio personalizado, el instalador también descarga `docker-compose.build.yml` y el comando de inicio pasa a ser `docker compose -f docker-compose.yml -f docker-compose.build.yml up -d --build` (consulte [Dominio personalizado](#dominio-personalizado)).

Abra **http://localhost:3000** (o la URL de su panel) y siga la [Configuración inicial](#configuracion-inicial).

### Almacenes de datos gestionados

Elimine del archivo compose el servicio que desea reemplazar (así como su entrada en `depends_on` dentro de `backend`), y luego sobrescriba la variable correspondiente. Para reemplazar MinIO, elimine también `minio-init`, que es la entrada de la que depende `backend`:

```yaml fileName="docker-compose.yml"
services:
  backend:
    environment:
      MONGODB_URI: mongodb+srv://user:password@cluster0.xxxxx.mongodb.net/intlayer
      REDIS_URL: rediss://default:password@redis.example.com:6380
      S3_ENDPOINT: https://s3.eu-west-1.amazonaws.com
```

`S3_ACCESS_KEY_ID` / `S3_SECRET_ACCESS_KEY` / `S3_BUCKET_NAME` mantienen su significado frente a cualquier proveedor compatible con S3.

### Escalabilidad

`app` y `backend` son stateless (sin estado).

Detrás de un balanceador de carga, `docker compose up -d --scale backend=3` funciona una vez eliminados los mapeos fijos de puertos del host y cuando el proxy direcciona los servicios por nombre. Las tareas en segundo plano se coordinan a través de Redis (BullMQ), por lo que varias réplicas del backend comparten la cola de forma segura.

### Compilación desde el código fuente

Una configuración de anulación cambia los dos servicios de Intlayer de `image:` a `build:`. Desde una copia del repositorio:

```sh
cd docker/selfhost
docker compose -f docker-compose.yml -f docker-compose.build.yml up -d --build
```

Sin una copia, apunte el contexto de build al propio repositorio definiendo `INTLAYER_BUILD_CONTEXT=https://github.com/aymericzip/intlayer.git#main` en `.env`.

Los build args `VITE_*` del panel siguen `DOMAIN`, `STUDIO_URL` y `BACKEND_URL` del mismo archivo, que es como se aplica un [dominio personalizado](#dominio-personalizado).

### Copia de seguridad y actualización

```sh
# Backup one volume (repeat for intlayer_redis-data and intlayer_minio-data)
docker compose stop
docker run --rm -v intlayer_mongo-data:/data -v "$(pwd)":/backup busybox tar czf /backup/mongo-data.tar.gz /data
docker compose start

# Upgrade, volumes are kept
docker compose pull && docker compose up -d
```

</Tab>
</Tabs>

### Configuración del instalador

Sin `--mode` (o `INTLAYER_MODE`), el instalador muestra un menú: `desktop`, `docker` (todo en uno) o `compose`.

También lee algunas variables de entorno. Al pasarse por tubería a la shell, declárelas en la shell en lugar de pasarlas a `curl`:

```sh
curl -fsSL https://intlayer.org/install.sh | INTLAYER_COMPOSE_DIR=./cms sh -s -- --mode compose
```

```powershell
$env:INTLAYER_MODE = "compose"; $env:INTLAYER_COMPOSE_DIR = ".\cms"; irm https://intlayer.org/install.ps1 | iex
```

| Variable                  | Default                   | Applies to | Description                                                |
| ------------------------- | ------------------------- | ---------- | ---------------------------------------------------------- |
| `INTLAYER_MODE`           | _(asked)_                 | all        | `desktop`, `docker` or `compose`, same as `--mode`         |
| `INTLAYER_DOWNLOAD_DIR`   | `~/Downloads`             | desktop    | Where the app installer is saved                           |
| `INTLAYER_IMAGE`          | `intlayer/cms-all:latest` | docker     | All-in-one image to pull                                   |
| `INTLAYER_ENV_FILE`       | `./intlayer.env`          | docker     | Where to write the environment file                        |
| `INTLAYER_CONTAINER_NAME` | `intlayer`                | docker     | Container name                                             |
| `INTLAYER_DATA_VOLUME`    | `intlayer-data`           | docker     | Named volume mounted at `/data`                            |
| `INTLAYER_APP_PORT`       | `3000`                    | docker     | Host port for the dashboard                                |
| `INTLAYER_API_PORT`       | `3100`                    | docker     | Host port for the API                                      |
| `INTLAYER_CONSOLE_PORT`   | `9001`                    | docker     | Host port for the MinIO console                            |
| `INTLAYER_COMPOSE_DIR`    | `./intlayer`              | compose    | Where `docker-compose.yml` and `.env` are written          |
| `INTLAYER_SELFHOST_REF`   | `main`                    | both       | Git ref the compose file and env template are fetched from |
| `INTLAYER_BUILD_CONTEXT`  | `…/intlayer.git#main`     | both       | Build context used when a custom domain requires a rebuild |
| `INTLAYER_CUSTOM_IMAGE`   | `intlayer/cms-all:custom` | docker     | Tag of the all-in-one image built for a custom domain      |

> Las variables de puerto solo cambian el lado del **host** del mapeo. Las imágenes publicadas tienen `http://localhost:3000` y `http://localhost:3100` compiladas en el paquete del panel, por lo que mantenga los valores predeterminados a menos que construya sus propias imágenes, consulte [Limitaciones](#limitaciones).

## Configuración inicial

En una instancia nueva (base de datos vacía), al abrir el panel se le redirige a la página **`/init`**:

1. Cree la primera cuenta. Al estar vacía la colección de usuarios, esta cuenta se asciende automáticamente a **superadministrador**.
2. Se envía un correo electrónico de verificación a través de Resend o de su relay SMTP. La verificación del correo es **obligatoria**, por lo que se debe configurar un servicio de correo antes de comenzar. La pantalla de verificación muestra la dirección a la que se envió el correo. Sin servicio de correo, el registro se detiene con el error "Email delivery not configured".
3. Haga clic en el enlace del correo y luego inicie sesión.

Una vez que existe un administrador, `/init` redirige a la página de inicio de sesión estándar.

## Variables de entorno

Ambos modos Docker leen el mismo archivo (`intlayer.env` para el contenedor, `.env` para Compose), generado a partir de [`docker/selfhost/.env.template`](https://github.com/aymericzip/intlayer/blob/main/docker/selfhost/.env.template).

### Requeridas

| Variable               | Example       | Description                                                                                                                                               |
| ---------------------- | ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `BETTER_AUTH_SECRET`   | _(generated)_ | 32-byte secret for session signing                                                                                                                        |
| `S3_SECRET_ACCESS_KEY` | _(generated)_ | Secret for the bundled MinIO                                                                                                                              |
| `RESEND_API_KEY`       | _(your key)_  | Transactional email via Resend. Required for first-run setup unless an SMTP relay is configured instead (see [Global mailer](#servicio-de-correo-global)) |

> La imagen all-in-one también acepta un `S3_SECRET_ACCESS_KEY` vacío: genera uno en el primer arranque y lo guarda en `/data/.s3-secret-access-key`. Docker Compose sigue exigiéndolo.

### Fijadas por el despliegue

Estas las define la imagen (todo en uno) o el archivo compose, y solo es necesario sobrescribirlas para una topología no estándar.

`DOMAIN`, `STUDIO_URL` y `BACKEND_URL` son la excepción: si se definen en el archivo env, tienen prioridad en ambos modos (consulte [Dominio personalizado](#dominio-personalizado)).

| Variable           | All-in-one                                          | Docker Compose            | Description                                                                   |
| ------------------ | --------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------- |
| `PORT`             | `3100`                                              | `3100`                    | Backend listening port                                                        |
| `STUDIO_URL`       | `http://localhost:3000`                             | `http://localhost:3000`   | Public URL of the dashboard                                                   |
| `BACKEND_URL`      | `http://localhost:3100`                             | `http://localhost:3100`   | Public URL of the backend API                                                 |
| `DOMAIN`           | `localhost`                                         | `localhost`               | Cookie domain                                                                 |
| `SELF_HOSTED`      | `true`                                              | `true`                    | Disables the cloud-only API endpoints (billing, subscriptions, marketplace)   |
| `MONGODB_URI`      | `mongodb://127.0.0.1:27017/intlayer?replicaSet=rs0` | `mongodb://mongo:27017/…` | MongoDB connection string, any `mongodb://` or `mongodb+srv://` cluster works |
| `REDIS_URL`        | `redis://127.0.0.1:6379`                            | `redis://redis:6379`      | Redis                                                                         |
| `S3_ENDPOINT`      | `http://127.0.0.1:9000`                             | `http://minio:9000`       | MinIO (server-to-server)                                                      |
| `S3_BUCKET_NAME`   | `intlayer`                                          | `intlayer`                | Bucket name                                                                   |
| `S3_ACCESS_KEY_ID` | `intlayer`                                          | `intlayer`                | MinIO access key                                                              |

El servicio `app` de Compose comparte la red del servicio `backend` (`network_mode: service:backend`): el renderizado del lado del servidor accede a la API en `localhost:3100`, igual que el navegador.

Por eso el puerto del dashboard lo publica `backend`, y `app` debe recrearse cada vez que se recrea `backend` (`docker compose up -d --force-recreate app`).

### Dominio personalizado

El backend lee sus URLs públicas en tiempo de ejecución, pero el panel las tiene **compiladas**: las imágenes publicadas `intlayer/cms-frontend` e `intlayer/cms-all` solo funcionan en `http://localhost:3000`.

Servir Intlayer en su propio dominio requiere, por tanto, dos cosas, ambas preparadas por el instalador cuando responde a la pregunta del dominio:

1. **Tres variables en el archivo env**, leídas por el backend (cookies, enlaces de correo, callbacks de OAuth, URLs de recursos) y usadas como build args por `docker-compose.build.yml`:

   ```sh fileName="intlayer.env"
   DOMAIN=example.org                          # cookie domain, parent of the hosts below
   STUDIO_URL=https://studio.example.org
   BACKEND_URL=https://back.example.org
   ```

2. **Una imagen del panel compilada con esas URLs.** Docker la compila directamente desde el repositorio, sin necesidad de una copia local:

   ```sh
   # Docker Compose: the override reads the build args from .env
   docker compose -f docker-compose.yml -f docker-compose.build.yml up -d --build

   # All-in-one
   docker build -f docker/selfhost/Dockerfile \
     --build-arg VITE_DOMAIN=example.org \
     --build-arg VITE_STUDIO_URL=https://studio.example.org \
     --build-arg VITE_IDE_URL=https://studio.example.org \
     --build-arg VITE_BACKEND_URL=https://back.example.org \
     -t intlayer/cms-all:custom \
     https://github.com/aymericzip/intlayer.git#main
   ```

Después, coloque un reverse proxy con TLS delante del contenedor: `studio.example.org` → puerto `3000`, `back.example.org` → `3100`. Ambos hosts deben compartir el sufijo `DOMAIN`, ya que la cookie de sesión está limitada a él.

[Las claves de acceso restringidas a direcciones IP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/access_keys.md#restringir-las-direcciones-ip) leen la dirección del cliente en la cabecera `X-Forwarded-For` que define este proxy. Si delante de él hay otro proxy público o load balancer distinto de Cloudflare, la dirección que se comprueba es la de este último.

### Opcionales (las funciones se degradan suavemente si están ausentes)

| Variable                                         | Feature                                   |
| ------------------------------------------------ | ----------------------------------------- |
| `OPENAI_API_KEY`                                 | AI-assisted translation and content audit |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`       | GitHub OAuth login                        |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`       | Google OAuth login                        |
| `GITLAB_CLIENT_ID`, `GITLAB_CLIENT_SECRET`       | GitLab OAuth login                        |
| `MICROSOFT_CLIENT_ID`, `MICROSOFT_CLIENT_SECRET` | Microsoft OAuth login                     |

### Servicio de correo global

Todos los correos transaccionales, incluidos los restablecimientos de contraseña y los magic links, pasan por una configuración global:

<Tabs group="mailer">
<Tab label="Resend" value="resend">

```sh fileName="intlayer.env"
RESEND_API_KEY=<your-resend-key>
MAIL_FROM=Intlayer <no-reply@example.com>
```

`MAIL_FROM` debe usar un dominio verificado en su cuenta de Resend; de lo contrario, Resend rechaza el correo.

</Tab>
<Tab label="SMTP" value="smtp">

```sh fileName="intlayer.env"
MAIL_SMTP_HOST=smtp.example.com
MAIL_SMTP_PORT=587
MAIL_SMTP_USER=<user>
MAIL_SMTP_PASSWORD=<password>
MAIL_FROM=Intlayer <no-reply@example.com>
```

En cuanto se define `MAIL_SMTP_HOST`, se usa SMTP y se ignora `RESEND_API_KEY`. Defina `MAIL_SMTP_SECURE=true` para el puerto `465`.

</Tab>
<Tab label="Mail catcher (todo en uno)" value="mail-catcher">

La imagen todo en uno incluye [Mailpit](https://github.com/axllent/mailpit), desactivado por defecto. Sirve para probar Intlayer o completar la configuración inicial sin proveedor de correo: los correos se capturan y nunca se entregan.

```sh fileName="intlayer.env"
MAIL_CATCHER=true
# Optional: protect the web UI with basic auth
MP_UI_AUTH=admin:change-me
```

Añada `-p 8025:8025` al comando `docker run` y abra **http://localhost:8025** para leer cada correo (verificación, magic links, restablecimientos de contraseña, invitaciones) y hacer clic en sus enlaces.

- Mientras está activo, sustituye a `RESEND_API_KEY` y `MAIL_SMTP_*`. Los mensajes se guardan en `/data/mailpit`.
- Cualquiera que acceda al puerto `8025` puede leer los enlaces de restablecimiento de contraseña: no lo exponga en un host público o defina `MP_UI_AUTH`.
- Las demás [opciones de Mailpit](https://mailpit.axllent.org/docs/configuration/runtime-options/) (`MP_*`) se leen del mismo archivo de entorno.

</Tab>
</Tabs>

`MAIL_PROVIDER` solo es necesario para forzar un transporte cuando ambos están configurados (por ejemplo, `MAIL_PROVIDER=resend` para mantener Resend aunque esté presente un host SMTP).

| Variable             | Example                        | Description                                                                  |
| -------------------- | ------------------------------ | ---------------------------------------------------------------------------- |
| `MAIL_FROM`          | `Intlayer <no-reply@acme.com>` | Sender header for either transport. Accepts a bare address or `Name <email>` |
| `MAIL_SMTP_HOST`     | `smtp.acme.com`                | SMTP host. Setting it selects the SMTP transport                             |
| `MAIL_SMTP_PORT`     | `587`                          | SMTP port (defaults to `587`)                                                |
| `MAIL_SMTP_SECURE`   | `false`                        | Implicit TLS. Set `true` for port `465`                                      |
| `MAIL_SMTP_USER`     | _(your user)_                  | SMTP username (optional; omit for unauthenticated relays)                    |
| `MAIL_SMTP_PASSWORD` | _(your password)_              | SMTP password                                                                |
| `MAIL_PROVIDER`      | `resend`                       | Optional override: `smtp` or `resend`. Leave unset to auto-select            |

> Prioridad: el servicio de correo propio de una organización (configurado en el panel de **Organización**) tiene prioridad sobre el servicio de correo global, que a su vez tiene prioridad sobre la clave predeterminada de Resend.

## Conectar su proyecto Intlayer

Una vez que el stack esté funcionando, apunte su proyecto al backend y al panel autoalojados en lugar de `intlayer.org`.

<StudioView page="projects#access-keys" highlight="create" />

### Configuración del proyecto

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  studio: {
    /**
     * URL of the self-hosted Studio.
     * Default: https://studio.intlayer.org
     */
    url: process.env.INTLAYER_CMS_URL, // e.g. http://localhost:3000

    /**
     * URL of the self-hosted backend API.
     * Default: https://back.intlayer.org
     */
    backendURL: process.env.INTLAYER_BACKEND_URL, // e.g. http://localhost:3100
  },
};

export default config;
```

Set the environment variables in your project's `.env`:

```sh
INTLAYER_CMS_URL=http://localhost:3000
INTLAYER_BACKEND_URL=http://localhost:3100
INTLAYER_CLIENT_ID=<your-client-id>
INTLAYER_CLIENT_SECRET=<your-client-secret>
```

Cree credenciales de acceso en su panel autoalojado en **Proyectos → Claves de acceso** en `http://localhost:3000/projects`.

### SDK `@intlayer/api`

Al usar el SDK `@intlayer/api` de forma programática, pase `backendURL` explícitamente:

```typescript fileName="cms.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { dictionaryEndpoint } from "@intlayer/api/dictionary";

const cms = createIntlayerCMS({
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  studio: {
    backendURL: process.env.INTLAYER_BACKEND_URL, // http://localhost:3100
  },
});

const { data: dictionaries } = await dictionaryEndpoint(cms).getDictionaries();
```

## Limitaciones

- **Un dominio personalizado implica recompilar.** Todas las URLs `VITE_*` visibles para el navegador se integran en el panel durante la compilación, y las imágenes publicadas (y la aplicación de escritorio) se entregan con valores de `localhost` / Intlayer Cloud. Por defecto, se debe acceder al panel en `http://localhost:3000` y a la API en `:3100`; reasignar los puertos del host tiene el mismo efecto. El instalador prepara todo para una recompilación desde el repositorio cuando le indica un dominio (consulte [Dominio personalizado](#dominio-personalizado)), pero la compilación en sí tarda varios minutos. No se admite apuntar la aplicación de escritorio a un backend autoalojado.
- **El correo electrónico requiere un servicio funcional.** La configuración inicial exige la verificación por correo electrónico, por lo que se debe configurar `RESEND_API_KEY` o un [relay SMTP](#servicio-de-correo-global) (`MAIL_SMTP_*`). Después de que el primer administrador inicie sesión, cada organización puede configurar su propio servicio SMTP o Resend desde el panel. Para una prueba, la imagen todo en uno puede capturar los correos con su [mail catcher integrado](#servicio-de-correo-global).
- **La aplicación de escritorio necesita Node.js** en la máquina para iniciar su servidor integrado.
- **Sin asistente de documentación.** El asistente de documentación con IA de intlayer.org (`/api/ai/ask`, `/api/search/doc`) se basa en unos 130 MB de embeddings de documentación precalculados que las imágenes autoalojadas no incluyen; esas dos rutas no se registran en modo autoalojado. Las funcionalidades de IA propias del panel (traducción, auditoría, autocompletado, chat) no se ven afectadas y solo necesitan `OPENAI_API_KEY`.

## Preguntas frecuentes

<FAQ>

<Question title="¿Debo usar la imagen Docker all-in-one o Docker Compose para alojar Intlayer yo mismo?">

Usa la imagen all-in-one `intlayer/cms-all` para una prueba o una instalación pequeña en un solo servidor: el dashboard, la API, MongoDB, Redis y MinIO se ejecutan en un contenedor con un volumen. Usa Docker Compose para producción. Ejecuta un contenedor por servicio, te permite escalar el backend y cambiar cualquier almacén de datos por una oferta gestionada.

</Question>

<Question title="¿Puedo usar MongoDB Atlas y AWS S3 con una instancia de Intlayer autoalojada?">

Sí. Cualquier clúster `mongodb://` o `mongodb+srv://` funciona mediante `MONGODB_URI`, y cualquier almacenamiento compatible con S3 mediante `S3_ENDPOINT` y las credenciales `S3_*`. Con Docker Compose, quita el servicio que reemplazas y su entrada `depends_on`, y sobrescribe la variable en `backend`. Redis también puede ser externo, mediante `REDIS_URL`.

</Question>

<Question title="¿Por qué falla mi dashboard de Intlayer autoalojado en un dominio personalizado?">

Las imágenes publicadas del dashboard tienen compilados `http://localhost:3000` y `http://localhost:3100`. Un dominio personalizado requiere dos cambios: definir `DOMAIN`, `STUDIO_URL` y `BACKEND_URL` en el archivo env, y reconstruir la imagen del dashboard con los argumentos de build `VITE_*` correspondientes. El instalador prepara ambos cuando respondes a su pregunta sobre el dominio. Después añade un reverse proxy con TLS.

</Question>

<Question title="¿Por qué recibo el error Email delivery not configured al registrarme?">

La verificación del correo es obligatoria y tu instancia no tiene un servicio de envío que funcione. Define `RESEND_API_KEY`, o `MAIL_SMTP_HOST` con su puerto y credenciales, en el archivo env, además de una dirección `MAIL_FROM`. Para una prueba de la imagen all-in-one, pon `MAIL_CATCHER=true`, publica el puerto `8025` y abre el enlace de verificación desde la bandeja de Mailpit integrada.

</Question>

</FAQ>

## Enlaces útiles

- [Documentación de Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)
- [Referencia de configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md)
- [SDK de Studio: `@intlayer/api`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md#programmatic-access-with-the-intlayerapi-sdk)
- [Releases de la aplicación de escritorio](https://github.com/aymericzip/intlayer/releases/latest)
- Docker Hub: [`intlayer/cms-all`](https://hub.docker.com/r/intlayer/cms-all), [`intlayer/cms-frontend`](https://hub.docker.com/r/intlayer/cms-frontend), [`intlayer/cms-backend`](https://hub.docker.com/r/intlayer/cms-backend), alojado en GHCR bajo `ghcr.io/aymericzip/intlayer/`
- [`docker/selfhost/`](https://github.com/aymericzip/intlayer/tree/main/docker/selfhost): Dockerfile, `docker-compose.yml` y `.env.template`
