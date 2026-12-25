---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer live: sincronizar contenido de Studio"
description: "Usa Live Content de Intlayer para aplicar los cambios hechos en Studio a tu aplicación en ejecución, sin reconstruirla ni redesplegarla."
keywords:
  - Live Content
  - Studio
  - Tiempo de ejecución
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - live
author: aymericzip
---

# Comandos de Live Content

Live Content aplica los cambios de contenido de Studio a su aplicación en tiempo de ejecución, sin reconstruir ni volver a desplegar. Las actualizaciones se envían a un servidor Live Content, que actualiza los diccionarios que lee la aplicación. Consulte [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)

```json fileName="package.json"
"scripts": {
  "intlayer:live:start": "npx intlayer live --with 'next dev --turbopack'"
}
```

`intlayer live` se ejecuta delante de su aplicación (`npx intlayer live 3000:4143 --with 'next start'`) o en su propio puerto (`npx intlayer live --with 'next start'`). Consulte los [esquemas de ambas configuraciones](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/live-sync.md) y [cómo comprobar que funciona](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/live-sync.md).

## Argumentos:

- **`[ports]`**: Puerto público y puerto de su aplicación, como `3000:4143`. `intlayer live` sirve su aplicación y las rutas live en el primer puerto. Consulte [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/live-sync.md).

- **`--with`**: Comando que inicia su aplicación. `intlayer live` se detiene cuando ella se detiene, con el mismo código de salida.

  > Ejemplo: `npx intlayer live 3000:4143 --with 'next start'`

- **`--snapshot <path>`**: Archivo que conserva el contenido de Studio entre dos ejecuciones. Se sirve al arrancar mientras no se pueda acceder a Studio, y se ignora si es más antiguo que la compilación.

  > Ejemplo: `npx intlayer live 3000:4143 --snapshot /data/live.json --with 'next start'`

**Opciones de configuración:**

- **`--base-dir`**: Especifica el directorio base del proyecto. Para obtener la configuración de intlayer, el comando buscará el archivo `intlayer.config.{ts,js,json,cjs,mjs}` en el directorio base.

- **`--no-cache`**: Desactiva la caché.

  > Ejemplo: `npx intlayer live --no-cache`

- **`--ci`**: Ejecuta el comando en cada proyecto Intlayer del monorepo (o solo en el actual si se ejecuta desde un directorio de proyecto). Se pueden inyectar credenciales por proyecto mediante `INTLAYER_PROJECT_CREDENTIALS`, un objeto JSON que asocia cada ruta de proyecto a `{ "clientId", "clientSecret" }`.

  > Ejemplo: `npx intlayer live --ci`

**Opciones de registro:**

- **`--verbose`**: Habilita el registro detallado para depuración. (por defecto está activado usando CLI)
