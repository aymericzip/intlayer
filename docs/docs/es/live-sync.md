---
createdAt: 2026-07-08
updatedAt: 2026-12-28
priority: 8
title: Live Content | Actualiza el contenido de tu app en producción sin rebuild
description: Actualiza el contenido de una aplicación en ejecución, también en producción, desde Intlayer Studio o el editor visual, sin reconstruirla ni volver a desplegarla.
keywords:
  - Sincronización en vivo
  - Live Content
  - Studio
  - Editor Visual
  - Internacionalización
  - Documentación
  - Intlayer
  - Next.js
  - Vite
  - Docker
  - nginx
slugs:
  - doc
  - concept
  - live-sync
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "TanStack Start, React Router, Nuxt, SvelteKit y SolidStart renderizan el contenido nuevo en el servidor, ruta `/_intlayer/health`, opción `--snapshot`, `intlayer live` se detiene con tu aplicación. Renombrado de la configuración `liveSync` a `liveContent`. Modo proxy (`intlayer live 3000:4143`), rutas live bajo `/_intlayer`, `liveSyncURL` opcional (solo origen), las páginas se actualizan sin recargar en todos los modos de importación, nada se escribe en `.intlayer`"
  - version: 9.0.0
    date: 2026-07-08
    changes: "Trasladado desde la documentación del CMS de Intlayer a su propia página"
  - version: 6.0.1
    date: 2025-09-22
    changes: "Añadida documentación de sincronización en vivo"
  - version: 6.0.0
    date: 2025-09-04
    changes: "Reemplazado el campo `hotReload` por `liveSync`"
author: aymericzip
---

# Intlayer Live Content

Live Content actualiza el contenido de una app en ejecución, también en producción, sin rebuild ni nuevo despliegue: los cambios hechos en [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md) o en el editor visual llegan a ella. Las páginas abiertas se actualizan sin recargar, y tu servidor renderiza el nuevo contenido.

Tu aplicación conserva el contenido de su build. `intlayer live` se ejecuta a su lado, guarda los cambios de Studio en memoria y solo sirve los diccionarios que cambiaron desde el build. Nunca escribe en `.intlayer`, por lo que funciona en contenedores de solo lectura.

## Tabla de contenidos

<TOC/>

## Activar Live Content

<Steps>
<Step number={1} title="Actívalo en tu configuración">

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    // Clave de acceso de tu proyecto, para recibir los cambios de Studio
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
};

export default config;
```

Vuelve a hacer un build de tu aplicación después de este cambio: cada diccionario lleva una revisión con la que Live Content compara. Live Content funciona con todos los `importMode`.

Las rutas live siempre están bajo `/_intlayer`. Sin `liveContent.url`, las páginas las buscan en el origen de tu aplicación: el modo proxy de abajo las sirve ahí, por lo que funciona en cualquier dominio sin cambios de CORS ni de CSP.

</Step>
<Step number={2} title="Inicia tu aplicación detrás de intlayer live">

`intlayer live 3000:4143` escucha en el puerto `3000`, inicia tu aplicación en el puerto `4143`, le reenvía cada petición y sirve las rutas live bajo `/_intlayer`. Tu aplicación recibe su puerto en la variable de entorno `PORT`.

<Tabs group="framework">
  <Tab label="Next.js" value="nextjs">

```json5 fileName="package.json"
{
  "scripts": {
    "build": "next build",
    "start": "npx intlayer live 3000:4143 --with 'next start'",
  },
}
```

  </Tab>
  <Tab label="Vite" value="vite">

```json5 fileName="package.json"
{
  "scripts": {
    "dev": "npx intlayer live 5173:5174 --with 'vite dev --port 5174 --strictPort'",
    "build": "vite build",
    "start": "npx intlayer live 3000:4143 --with 'vite preview --port 4143 --strictPort'",
  },
}
```

Vite no lee `PORT`: dale el segundo puerto con `--port`. Con `--strictPort`, Vite se detiene en lugar de pasar a otro puerto cuando este está ocupado.

  </Tab>
  <Tab label="Servidor Node" value="node">

Para un servidor generado por TanStack Start, React Router, Nuxt, SvelteKit, SolidStart o Astro que lee `PORT`:

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live 3000:4143 --with 'node .output/server/index.mjs'",
  },
}
```

  </Tab>
  <Tab label="React Native" value="react-native">

La aplicación se ejecuta en un dispositivo, no detrás de un proxy: inicia `intlayer live` solo y apunta `liveContent.url` a la IP de tu ordenador.

```json5 fileName="package.json"
{
  "scripts": {
    "live": "npx intlayer live",
  },
}
```

```typescript fileName="intlayer.config.ts"
liveContent: {
  enabled: true,
  url: "http://192.168.1.20:4000", // 10.0.2.2 en el emulador de Android
},
```

  </Tab>
</Tabs>

Sin puertos, `intlayer live` se ejecuta solo y no sirve tu aplicación. Define `liveContent.url` con su origen, sin ruta: `intlayer live` escucha en el puerto de esta URL (`4000` si no tiene).

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live --with 'vite preview --port 3000 --strictPort'",
  },
}
```

```typescript fileName="intlayer.config.ts"
liveContent: {
  enabled: true,
  url: "http://localhost:4000",
},
```

`intlayer live` se detiene al iniciar cuando una `liveContent.url` local no apunta al puerto en el que escucha, como `http://localhost:4000` con `intlayer live 3000:4143`. Detrás de un reverse proxy, donde la URL pública tiene otro puerto, define `liveContent.port` con el puerto en el que escucha `intlayer live`.

</Step>
<Step number={3} title="Edita un diccionario en Studio">

Abre tu aplicación y guarda un cambio en Studio: los componentes que muestran este diccionario se actualizan en pocos segundos.

</Step>
</Steps>

## Dos formas de ejecutar intlayer live

|                               | Detrás de `intlayer live` (proxy)             | En su propio puerto                                                                      |
| ----------------------------- | --------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Comando                       | `intlayer live 3000:4143 --with 'next start'` | `intlayer live --with 'next start'`                                                      |
| `liveContent.url`             | Sin definir                                   | Origen público de `intlayer live`                                                        |
| Puertos públicos              | Uno                                           | Dos: tu aplicación e `intlayer live`                                                     |
| `connect-src` de tu CSP       | Sin cambios                                   | Debe permitir `liveContent.url`                                                          |
| Si `intlayer live` está caído | Tu sitio también                              | Tu sitio conserva el último contenido recibido                                           |
| Elígelo cuando                | Inicias tú el servidor de tu aplicación       | Tu aplicación es estática en un CDN, está en un dispositivo o ya está detrás de tu proxy |

### Detrás de intlayer live

![Modo proxy: el navegador solo habla con intlayer live, que reenvía sus peticiones a tu servidor web y recibe los cambios de Studio](https://github.com/aymericzip/intlayer/blob/main/docs/assets/live_content/proxy_mode.svg?raw=true)

1. `intlayer live` se conecta a Studio con tu clave de acceso y recibe cada cambio.
2. Reenvía cada petición a tu servidor web, salvo las que están bajo `/_intlayer`.
3. El navegador recibe las páginas y los cambios desde el mismo origen.

### En su propio puerto

![Puerto propio: el navegador recibe las páginas de tu servidor web y los cambios de intlayer live, que escucha en otro puerto](https://github.com/aymericzip/intlayer/blob/main/docs/assets/live_content/own_port_mode.svg?raw=true)

1. `intlayer live` se conecta a Studio con tu clave de acceso y recibe cada cambio.
2. Tu servidor web lee el contenido modificado desde `intlayer live` para renderizar las páginas.
3. El navegador recibe las páginas desde tu sitio y los cambios desde `liveContent.url`.

## Cómo se actualiza el contenido

```
Intlayer Studio ──▶ intlayer live (in memory)
                   ├── /_intlayer/events ──▶ browsers
                   └── /_intlayer/state ───▶ your server, React Native
```

- **Los navegadores** mantienen abierto un flujo de eventos mientras un componente muestra contenido. Cuando cambia un diccionario que muestran, cargan ese diccionario solo en el locale mostrado y luego vuelven a renderizar los componentes que lo leen.
- **Tu servidor** guarda en memoria los diccionarios modificados: renderizar una página nunca envía una petición. Iniciado por `intlayer live` (`--with`), arranca con el contenido actual y recibe los cambios en cuanto ocurren. Iniciado por separado, comprueba el estado como máximo una vez por segundo mientras renderiza, y mientras tanto sirve el contenido anterior.
- **React Native** comprueba el estado cada 10 segundos mientras la aplicación está en primer plano.

Cada framework renderiza el cambio de la siguiente manera:

| Framework                                                 | Renderizado en el servidor                                                                                  | Navegador                                                                 |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Next.js                                                   | Renderiza el nuevo contenido y lo envía con el HTML. Las páginas abiertas actualizan los Server Components. | Hidrata con el contenido que envió el servidor y luego sigue los cambios. |
| TanStack Start, React Router, Nuxt, SvelteKit, SolidStart | Renderiza el nuevo contenido y lo envía con el HTML.                                                        | Hidrata con el contenido que envió el servidor y luego sigue los cambios. |
| Otros servidores (Angular, Preact, Lit, Solid 2, Vue SSR) | Los componentes renderizan el contenido del build.                                                          | Hidratan con el contenido del build y luego muestran el nuevo contenido.  |
| Aplicaciones de una sola página con Vite                  | Ninguno.                                                                                                    | Muestra el nuevo contenido.                                               |
| Páginas de Astro, loaders, rutas de API (`getIntlayer`)   | Lee el nuevo contenido.                                                                                     | Las islas siguen a su framework de arriba.                                |
| React Native                                              | Ninguno.                                                                                                    | Muestra el nuevo contenido.                                               |

SvelteKit necesita un hook para enviar el contenido con el HTML. Sin él, los componentes renderizan en el servidor el contenido del build:

```typescript fileName="src/hooks.server.ts"
import { sequence } from "@sveltejs/kit/hooks";
import { handleLiveContent } from "svelte-intlayer/kit";

// `handleLocale` es tu hook existente, si tienes uno
export const handle = sequence(handleLiveContent, handleLocale);
```

Tras un cambio, las páginas Next.js abiertas actualizan sus Server Components en un momento aleatorio dentro de 3 segundos, para no llegar todas a la vez a tu servidor.

Los [feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/feature_flags.md) usan la misma conexión. Sin Live Content, `intlayer build` incluye los valores de los flags y los experimentos de Studio cuando hay una clave de acceso configurada.

## Con Intlayer Database

`intlayer live` también sirve [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_database.md):

- Las lecturas que hacen los navegadores en las tablas `publicRead` se guardan en memoria hasta que cambia una de sus tablas, durante 60 segundos como máximo. Si `intlayer live` no responde, el navegador consulta el backend de Intlayer.
- Con `database.exposeFunctions: true`, el navegador puede llamar a las [funciones `query` y `mutation`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_database.md#ejecutar-tu-propio-codigo-en-el-servidor) de tus archivos `.db`. Se ejecutan en `intlayer live`, con sus variables de entorno y tus archivos `.env`.

## Desplegar Live Content

<Steps>
<Step number={1} title="Expón un solo puerto">

En modo proxy, tu aplicación y las rutas live comparten el puerto público (`3000` arriba). Con Docker, publica solo este puerto. Detrás de un dominio, redirige todo el sitio hacia él: no hace falta ningún subdominio ni ruta adicional.

</Step>
<Step number={2} title="Mantén el flujo de eventos sin buffer">

`intlayer live` responde a `/_intlayer/events` con `X-Accel-Buffering: no`, que nginx respeta. Para otro reverse proxy o balanceador de carga, desactiva el buffering de respuestas para esta ruta y permite las conexiones que permanecen abiertas.

</Step>
<Step number={3} title="Permite que llegue al backend de Intlayer">

`intlayer live` mantiene abierta una conexión HTTPS con `studio.backendURL` (`https://back.intlayer.org` por defecto) para recibir los cambios de Studio. Permite esta conexión saliente.

</Step>
<Step number={4} title="Reiniciar sin Studio" isOptional={true}>

Al arrancar, `intlayer live` carga los cambios hechos en Studio desde el build y luego inicia tu aplicación. Espera 3 segundos como máximo: si Studio no responde a tiempo, tu aplicación arranca con el contenido de su build y se actualiza cuando Studio responde.

Para arrancar con el último contenido recibido, dale un archivo en un volumen que sobreviva a los reinicios:

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live 3000:4143 --snapshot /data/live.json --with 'next start'",
  },
}
```

Un archivo más antiguo que el build se ignora.

</Step>
</Steps>

## Comprobar que funciona

### Con la extensión del navegador

La [extensión de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/chrome_extension.md) prueba en tu sitio desplegado cada enlace de los esquemas anteriores. Primero envía tu configuración con `npx intlayer config push`, para que Studio sepa que el proyecto usa Live Content.

1. Abre tu sitio, luego la extensión, y haz clic en **Prueba del servidor live**.
2. Inicia sesión en Studio y haz clic en **Probar el servidor live** en la línea **Contenido live**.

Studio envía una prueba a `intlayer live` y la extensión comprueba que tu página puede leerla:

| Enlace                            | Cuando falla                                                                                                                                                  |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Studio a `intlayer live`          | Comprueba que `intlayer live` está en ejecución, que su clave de acceso pertenece a este proyecto y entorno, y que puede llegar a `studio.backendURL`.        |
| `intlayer live` y tu servidor web | Proxy: tu aplicación debe escuchar en el segundo puerto. Puerto propio: solo una advertencia, ya que un sitio estático no tiene servidor que lea los cambios. |
| `intlayer live` al navegador      | Comprueba `liveContent.url`, el `connect-src` de tu CSP, `auth.applicationURL` y que ningún reverse proxy almacene en búfer `/_intlayer/events`.              |

### Con una petición

`/_intlayer/health` responde con el estado de `intlayer live`. En modo proxy, llámalo en tu sitio. En su propio puerto, llámalo en `liveContent.url`:

```bash
curl https://example.com/_intlayer/health
```

```json
{
  "status": "ok",
  "mode": "proxy",
  "isStudioConnected": true,
  "lastCheckId": null,
  "isApplicationReachable": true,
  "isReadByServer": true
}
```

- `mode`: `proxy`, o `standalone` en su propio puerto.
- `isStudioConnected`: si la conexión con Studio está abierta.
- `lastCheckId`: última prueba enviada por Studio.
- `isApplicationReachable`: si tu aplicación responde en su puerto. `null` en su propio puerto.
- `isReadByServer`: si un servidor ha leído las rutas live desde que arrancó `intlayer live`.

## Notas y restricciones

- Una página renderizada en el build (estática) se sirve con el contenido de su build. Sus componentes muestran los cambios en el navegador, salvo los Server Components de Next.js: haz dinámica la página para actualizarlos.
- `intlayer live` se detiene cuando se detiene la aplicación iniciada con `--with`, con el mismo código de salida: tu contenedor o gestor de procesos reinicia ambos.
- Con una `liveContent.url` en un origen distinto al de tu sitio, solo las páginas de los dominios de `auth.applicationURL` y las páginas locales pueden leer las rutas live. Los demás orígenes reciben un `403`.
- Una `liveContent.url` en un origen distinto al de tu sitio debe permitirse en el `connect-src` de tu política de seguridad (CSP).
- Si no se puede alcanzar `intlayer live`, las páginas abiertas conservan el último contenido recibido y se reconectan por sí solas.
- Las rutas `/_intlayer` son públicas y de solo lectura. La única excepción son las funciones de tus archivos `.db`, cuando `database.exposeFunctions` está activado. El contenido y los flags solo cambian en Studio, con una cuenta o una clave de acceso con permiso de escritura. `clientSecret` nunca llega al navegador.
- Los visitantes pueden leer todos los flags y diccionarios servidos. Nunca pongas un secreto en ellos y comprueba los permisos en tu servidor, no con un flag.

## FAQ

<FAQ>

<Question title="¿intlayer live escribe en la carpeta .intlayer?">

No. Lee `.intlayer` al iniciar y guarda los cambios de Studio en memoria. Tu contenedor puede montarla en modo de solo lectura.

</Question>
<Question title="¿Live Content hace que mis páginas sean más lentas?">

No. Los componentes nunca esperan a Live Content: hasta que se carga un diccionario modificado, muestran el contenido anterior. Solo se cargan los diccionarios que cambiaron desde el build. Un build sin `liveContent` elimina el código de Live Content del bundle.

</Question>
<Question title="¿Necesito importMode: 'fetch'?">

No. Todos los modos de importación siguen los cambios de Studio.

</Question>

</FAQ>

## Enlaces útiles

- [Extensión del navegador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/chrome_extension.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)
- [Editor Visual de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)
- [Referencia de configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md)
- [Guía de Auto-alojamiento](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/self_hosting.md)
