---
createdAt: 2026-07-08
updatedAt: 2026-12-24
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
    date: 2026-12-20
    changes: "Renombrada la configuración `liveSync` a `liveContent`. Modo proxy (`intlayer live 3000:4143`), rutas live bajo `/_intlayer`, `liveSyncURL` opcional (solo origen), las páginas se actualizan sin recargar en todos los modos de importación, no se escribe nada en `.intlayer`"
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

## Cómo se actualiza el contenido

```
Intlayer Studio ──▶ intlayer live (in memory)
                   ├── /_intlayer/events ──▶ browsers
                   └── /_intlayer/state ───▶ your server, React Native
```

- **Los navegadores** mantienen abierto un flujo de eventos mientras un componente muestra contenido. Cuando cambia un diccionario que muestran, cargan ese diccionario solo en el locale mostrado y luego vuelven a renderizar los componentes que lo leen.
- **Tu servidor** comprueba el estado como máximo una vez por segundo mientras renderiza, y mientras tanto sirve el contenido anterior. Si lo inicia `intlayer live`, recibe los cambios en cuanto ocurren.
- **React Native** comprueba el estado cada 10 segundos mientras la aplicación está en primer plano.

Cada framework renderiza el cambio de la siguiente manera:

| Framework                                                 | Renderizado en el servidor                                                                                  | Navegador                                                                 |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Next.js                                                   | Renderiza el nuevo contenido y lo envía con el HTML. Las páginas abiertas actualizan los Server Components. | Hidrata con el contenido que envió el servidor y luego sigue los cambios. |
| TanStack Start, React Router, Nuxt, SvelteKit, SolidStart | Los componentes renderizan el contenido del build.                                                          | Hidratan con el contenido del build y luego muestran el nuevo contenido.  |
| Aplicaciones de una sola página con Vite                  | Ninguno.                                                                                                    | Muestra el nuevo contenido.                                               |
| Páginas de Astro, loaders, rutas de API (`getIntlayer`)   | Lee el nuevo contenido.                                                                                     | Las islas siguen a su framework de arriba.                                |
| React Native                                              | Ninguno.                                                                                                    | Muestra el nuevo contenido.                                               |

Los [feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/feature_flags.md) usan la misma conexión. Sin Live Content, `intlayer build` incluye los valores de los flags y los experimentos de Studio cuando hay una clave de acceso configurada.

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
</Steps>

## Notas y restricciones

- Una página de Next.js renderizada en el build (estática) conserva el contenido de su build en los Server Components: hazla dinámica para mostrar los cambios. Los componentes de cliente se actualizan en todas las páginas.
- Con una `liveContent.url` en un origen distinto al de tu sitio, solo las páginas de los dominios de `auth.applicationURL` y las páginas locales pueden leer las rutas live. Los demás orígenes reciben un `403`.
- Una `liveContent.url` en un origen distinto al de tu sitio debe permitirse en el `connect-src` de tu política de seguridad (CSP).
- Si no se puede alcanzar `intlayer live`, las páginas abiertas conservan el último contenido recibido y se reconectan por sí solas.
- Las rutas `/_intlayer` son públicas y de solo lectura. El contenido y los flags solo cambian en Studio, con una cuenta o una clave de acceso con permiso de escritura. `clientSecret` nunca llega al navegador.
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

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)
- [Editor Visual de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)
- [Referencia de configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md)
- [Guía de Auto-alojamiento](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/self_hosting.md)
