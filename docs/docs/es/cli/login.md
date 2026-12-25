---
createdAt: 2025-12-16
updatedAt: 2026-12-25
priority: 5
title: "intlayer login: autenticarse en Studio"
description: Aprende a usar el comando login del CLI de Intlayer para autenticarte con Intlayer Studio y obtener credenciales de acceso.
keywords:
  - CLI
  - Login
  - Authentication
  - Studio
  - Intlayer
  - Credentials
slugs:
  - doc
  - concept
  - cli
  - login
author: aymericzip
---

# Comando 'login' del CLI de Intlayer

## Descripción

El comando `login` autentica la CLI con Intlayer Studio. Abre tu navegador por defecto, donde generas un token de sesión de 2 h o eliges una clave de acceso (Client ID y Client Secret).

## Uso

```bash packageManager="npm"
npx intlayer login [options]
```

```bash packageManager="yarn"
yarn intlayer login [options]
```

```bash packageManager="pnpm"
pnpm intlayer login [options]
```

```bash packageManager="bun"
bun x intlayer login [options]
```

o

```bash
intlayer login [options]
```

## Opciones

### `--studio-url <url>`

Especifica la URL de Intlayer Studio con la que conectarse para la autenticación.

- **Tipo**: `string`
- **Por defecto**: El valor configurado en `studio.url` o `https://studio.intlayer.org`
- **Ejemplo**:

```bash packageManager="npm"
npx intlayer login --studio-url https://studio.intlayer.org
```

```bash packageManager="yarn"
yarn intlayer login --studio-url https://studio.intlayer.org
```

```bash packageManager="pnpm"
pnpm intlayer login --studio-url https://studio.intlayer.org
```

```bash packageManager="bun"
bun x intlayer login --studio-url https://studio.intlayer.org
```

### Opciones de configuración

También puedes usar las opciones de configuración comunes:

- `--env-file <path>`: Ruta al archivo de entorno
- `-e, --env <env>`: Entorno de ejecución
- `--base-dir <dir>`: Directorio base del proyecto
- `--verbose`: Habilitar salida detallada (por defecto: true)
- `--prefix <prefix>`: Prefijo para los logs

## Cómo funciona

1. **Inicio del servidor local**: El comando inicia un servidor HTTP local en un puerto aleatorio para recibir credenciales de Studio
2. **Apertura del navegador**: El comando abre automáticamente tu navegador predeterminado en la URL de inicio de sesión de Studio
3. **Autenticación**: Inicia sesión con tu cuenta de Intlayer, elige tu organización y tu proyecto, y después un token de sesión de 2 h o una clave de acceso
4. **Recepción de credenciales**: El servidor local recibe tu elección desde Studio. El token de sesión se guarda en `.intlayer/tmp/cli-session.json` hasta que caduca
5. **Instrucciones**: Con una clave de acceso, el terminal y la página del navegador muestran qué añadir a tu proyecto

## Salida

Con un token de sesión, el comando muestra su fecha de caducidad. Con una clave de acceso, muestra:

1. **Las credenciales recibidas** (Client ID y Client Secret)
2. **Instrucciones para el archivo `.env`**:

```bash
INTLAYER_CLIENT_ID=your_client_id
INTLAYER_CLIENT_SECRET=your_client_secret
```

3. **Instrucciones para el archivo de configuración de Intlayer**:

```typescript
{
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  editor: {
    enabled: true,
  },
  studio: {
    url: 'https://studio.intlayer.org',
  },
}
```

## Mantener la clave de acceso segura

Una **clave de acceso** es un par `clientId` / `clientSecret` que cada comando autenticado (`push`, `pull`, `fill`, `configuration push`, `live`, …) utiliza para autenticarse. La creas o la eliges durante `intlayer login`.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
};

export default config;
```

> **`clientSecret` es una credencial del lado del servidor.** Otorga acceso completo a la API con alcance de proyecto, lectura y escritura de tus diccionarios, tu proyecto y tu organización. Mantenlo en `.env` (ignorado por git) o en tu almacén de secretos de CI, y nunca lo incluyas en línea en el archivo de configuración.

Intlayer lo impone en lugar de solo documentarlo:

- `clientSecret` es **eliminado de la configuración que tu bundler incluye**, por lo que no puede llegar a un bundle del navegador sin importar qué integración de framework utilices. Solo se lee del lado del servidor, en tiempo de ejecución, desde el entorno.
- `clientId` es diferente: es la **clave pública** del proyecto, segura para distribuir, y utilizada por [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/analytics.md#configuration) para obtener un token de corta duración, solo para ingesta.

Comentar `clientId` es suficiente para desactivar cada comportamiento autenticado (obtención remota de diccionarios, acceso a Studio, análisis) incluso cuando las variables de entorno aún están definidas.

Para pipelines de CI, prefiere el flag `--ci`, que inyecta las credenciales durante la duración de una única ejecución en lugar de persistirlas.

## Configuración manual

Si el navegador no se abre automáticamente, puedes visitar manualmente la URL que se muestra en el terminal.

## Ejemplos

### Iniciar sesión con URL de Studio personalizada

```bash packageManager="npm"
npx intlayer login --studio-url https://custom-cms.example.com
```

```bash packageManager="yarn"
yarn intlayer login --studio-url https://custom-cms.example.com
```

```bash packageManager="pnpm"
pnpm intlayer login --studio-url https://custom-cms.example.com
```

```bash packageManager="bun"
bun x intlayer login --studio-url https://custom-cms.example.com
```

### Iniciar sesión con archivo de entorno específico

```bash packageManager="npm"
npx intlayer login --env-file .env.production
```

```bash packageManager="yarn"
yarn intlayer login --env-file .env.production
```

```bash packageManager="pnpm"
pnpm intlayer login --env-file .env.production
```

```bash packageManager="bun"
bun x intlayer login --env-file .env.production
```

### Iniciar sesión en modo verbose

```bash packageManager="npm"
npx intlayer login --verbose
```

```bash packageManager="yarn"
yarn intlayer login --verbose
```

```bash packageManager="pnpm"
pnpm intlayer login --verbose
```

```bash packageManager="bun"
bun x intlayer login --verbose
```

## Solución de problemas

### El navegador no se abre

Si el navegador no se abre automáticamente, copia la URL que se muestra en el terminal y ábrela manualmente en tu navegador.

### Problemas de conexión

Si encuentras problemas de conexión, verifica:

1. Que la URL de Studio sea correcta
2. Que tu conexión a internet funcione correctamente
3. Que no haya firewalls que bloqueen la conexión

### Credenciales no recibidas

Si no se reciben las credenciales:

1. Asegúrate de haber completado el proceso de autenticación en el navegador
2. Verifica que el puerto local no esté bloqueado
3. Intenta ejecutar el comando de nuevo

## Próximos pasos

Después de completar el inicio de sesión:

1. Añade las credenciales a tu archivo `.env`
2. Configura tu archivo `intlayer.config.*` con las credenciales
3. Usa los comandos de la CLI para gestionar tus diccionarios:
   - [`npx intlayer push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/push.md)
   - [`npx intlayer pull`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/pull.md)
   - [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/fill.md)

## Véase también

- [Documentación del CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/index.md)
- [Configuración de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)
