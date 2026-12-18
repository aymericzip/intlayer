---
createdAt: 2026-12-16
updatedAt: 2026-12-17
priority: 8
title: "Feature flags: flags tipados que activas desde el CMS, sin rebuild"
description: "Declara feature flags booleanos y string tipados en intlayer.config.ts, léelos con useFlag en React, Next.js, Vue, Svelte, Solid, Preact, Angular, Lit o vanilla JS, y cámbialos desde el CMS de Intlayer sin rebuild."
keywords:
  - Feature Flags
  - Feature Toggles
  - useFlag
  - Kill Switch
  - Live Sync
  - CMS
  - React
  - Next.js
  - Vue
  - Svelte
  - Angular
  - Intlayer
slugs:
  - doc
  - concept
  - feature-flags
history:
  - version: 10.0.0
    date: 2026-12-17
    changes: "Añade useFlag para Next.js, Vue, Svelte, Solid, Preact, Angular, Lit y vanilla JS; valores escritos en un módulo JS; flags.json solo contiene los valores que defines"
  - version: 10.0.0
    date: 2026-12-16
    changes: "Historial inicial"
author: aymericzip
---

# Feature flags de Intlayer

Los feature flags te permiten activar o desactivar una funcionalidad, o elegir una variante, sin cambiar tu código. Declaras cada flag en `intlayer.config.ts`, lo lees con `useFlag` y lo cambias desde el [CMS de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_CMS.md). Las aplicaciones en ejecución reciben el nuevo valor en pocos segundos a través de [Live Sync](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/live-sync.md).

> Los feature flags están en versión preliminar: su API todavía puede cambiar.

## Tabla de contenidos

<TOC />

## ¿Por qué usar los feature flags de Intlayer?

<AccordionGroup>
<Accordion header="Tipados desde tu configuración">

Un flag booleano devuelve un `boolean`. Un flag string devuelve la unión de sus valores declarados, así que `useFlag("pricing-layout")` está tipado como `"grid" | "list"`. Una clave o un valor mal escritos fallan en tiempo de compilación.

</Accordion>
<Accordion header="Cambiados sin rebuild">

Cambia un valor en el CMS y cada aplicación que se ejecuta con `intlayer live` lo aplica en pocos segundos. Úsalo para desplegar una funcionalidad gradualmente, o para desactivar una defectuosa en producción.

</Accordion>
<Accordion header="Funcionan sin el CMS">

Los valores viven en un archivo JSON de tu proyecto. Sin una clave de acceso, edita ese archivo y tu aplicación lo lee. El CMS solo añade la edición remota y las actualizaciones en vivo.

</Accordion>
</AccordionGroup>

## Configuración

<Steps>
<Step number={1} title="Declara tus flags">

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... other configuration settings
  flags: {
    "new-checkout": { type: "boolean", default: false },
    "pricing-layout": {
      type: "string",
      values: ["grid", "list"],
      default: "grid",
      description: "Layout of the pricing page",
    },
  },
};

export default config;
```

Reinicia tu servidor de desarrollo o ejecuta `npx intlayer build`. Intlayer genera los tipos de los flags y crea un `.intlayer/flag/flags.json` vacío, donde puedes sobrescribir un valor localmente.

</Step>
<Step number={2} title="Lee un flag">

<Tabs group="framework">
  <Tab label="React" value="react">

```tsx fileName="src/Checkout.tsx"
import { useFlag } from "react-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return isNewCheckout ? <NewCheckout /> : <LegacyCheckout />;
};
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

```tsx fileName="src/app/checkout/page.tsx"
import { getFlag } from "next-intlayer/flags";

// Server component: read the value once per render
const CheckoutPage = () =>
  getFlag("new-checkout") ? <NewCheckout /> : <LegacyCheckout />;

export default CheckoutPage;
```

```tsx fileName="src/components/CheckoutButton.tsx"
"use client";

import { useFlag } from "next-intlayer/flags";

export const CheckoutButton = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return <button>{isNewCheckout ? "Pay now" : "Checkout"}</button>;
};
```

  </Tab>
  <Tab label="Vue" value="vue">

```vue fileName="src/components/Checkout.vue"
<script setup lang="ts">
import { useFlag } from "vue-intlayer/flags";

const isNewCheckout = useFlag("new-checkout"); // Ref<boolean>
</script>

<template>
  <NewCheckout v-if="isNewCheckout" />
  <LegacyCheckout v-else />
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

```svelte fileName="src/lib/Checkout.svelte"
<script lang="ts">
  import { useFlag } from "svelte-intlayer/flags";

  const isNewCheckout = useFlag("new-checkout"); // store of a boolean
</script>

{#if $isNewCheckout}
  <NewCheckout />
{:else}
  <LegacyCheckout />
{/if}
```

  </Tab>
  <Tab label="Solid" value="solid">

```tsx fileName="src/Checkout.tsx"
import { Show } from "solid-js";
import { useFlag } from "solid-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // Accessor<boolean>

  return (
    <Show when={isNewCheckout()} fallback={<LegacyCheckout />}>
      <NewCheckout />
    </Show>
  );
};
```

  </Tab>
  <Tab label="Preact" value="preact">

```tsx fileName="src/Checkout.tsx"
import { useFlag } from "preact-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return isNewCheckout ? <NewCheckout /> : <LegacyCheckout />;
};
```

  </Tab>
  <Tab label="Angular" value="angular">

```ts fileName="src/app/checkout.component.ts"
import { Component } from "@angular/core";
import { useFlag } from "angular-intlayer/flags";

@Component({
  selector: "app-checkout",
  template: `
    @if (isNewCheckout()) {
      <p>New checkout</p>
    } @else {
      <p>Legacy checkout</p>
    }
  `,
})
export class CheckoutComponent {
  isNewCheckout = useFlag("new-checkout"); // Signal<boolean>
}
```

Llama a `useFlag` en un contexto de inyección: un inicializador de campo o el constructor.

  </Tab>
  <Tab label="Lit" value="lit">

```ts fileName="src/checkout-page.ts"
import { LitElement, html } from "lit";
import { customElement } from "lit/decorators.js";
import { useFlag } from "lit-intlayer/flags";

@customElement("checkout-page")
export class CheckoutPage extends LitElement {
  private newCheckout = useFlag(this, "new-checkout"); // .value: boolean

  render() {
    return this.newCheckout.value
      ? html`<new-checkout></new-checkout>`
      : html`<legacy-checkout></legacy-checkout>`;
  }
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

```ts fileName="src/main.ts"
import { useFlag } from "vanilla-intlayer/flags";

const newCheckout = useFlag("new-checkout");
const checkout = document.querySelector("#checkout");

const render = (isNewCheckout: boolean) => {
  checkout?.classList.toggle("checkout--new", isNewCheckout);
};

render(newCheckout.value);
newCheckout.subscribe(render);
```

  </Tab>
  <Tab label="Astro" value="astro">

```astro fileName="src/pages/checkout.astro"
---
import { getFlag } from "intlayer/flags";

const isNewCheckout = getFlag("new-checkout"); // boolean
---

{isNewCheckout ? <NewCheckout /> : <LegacyCheckout />}
```

En una isla, usa el `useFlag` de su framework.

  </Tab>
</Tabs>

Los componentes que usan `useFlag` se vuelven a renderizar cuando cambia el valor.

</Step>
<Step number={3} title="Envía los flags al CMS">

Crea una clave de acceso en el [CMS de Intlayer](https://app.intlayer.org/projects#access-keys) (las claves nuevas pueden leer y escribir flags por defecto), añádela a tu `.env` y luego envía la configuración:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

```bash packageManager="npm"
npx intlayer config push
```

```bash packageManager="pnpm"
pnpm intlayer config push
```

```bash packageManager="yarn"
yarn intlayer config push
```

```bash packageManager="bun"
bun intlayer config push
```

Los flags aparecen en la página **Feature flags** del CMS, con su valor por defecto. Cada entorno del CMS tiene sus propios valores.

</Step>
<Step number={4} title="Aplica los cambios en vivo">

Activa Live Sync y luego inicia tu aplicación junto a `intlayer live`:

```ts fileName="intlayer.config.ts"
const config: IntlayerConfig = {
  editor: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
    liveSync: true,
  },
  // ... flags
};
```

```json5 fileName="package.json"
{
  "scripts": {
    "dev": "npx intlayer live 5173:5174 --with 'vite dev --port 5174 --strictPort'",
    "start": "npx intlayer live 3000:4143 --with 'vite preview --port 4143 --strictPort'",
  },
}
```

Cambia un flag en el CMS: la página se actualiza sin recargar.

`intlayer live 3000:4143` sirve tu aplicación en el puerto `3000` y las rutas live bajo `/_intlayer`. Consulta [Live Sync](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/live-sync.md) para Next.js y otros servidores.

</Step>
</Steps>

## Declarar flags

Cada clave de `flags` es un flag. Las claves usan letras, dígitos, `.`, `_` y `-`, hasta 100 caracteres.

| Campo         | Tipo                    | Descripción                                                                                   |
| ------------- | ----------------------- | --------------------------------------------------------------------------------------------- |
| `type`        | `"boolean" \| "string"` | Obligatorio.                                                                                  |
| `values`      | `string[]`              | Obligatorio para un flag `string`: los valores que puede tomar, al menos uno, sin duplicados. |
| `default`     | `boolean \| string`     | Valor usado hasta que alguien lo cambie. Por defecto `false`, o el primero de `values`.       |
| `description` | `string`                | Se muestra en el CMS.                                                                         |

Un flag string solo acepta sus valores declarados: no se admite texto libre, así que cada valor que maneja tu código se conoce de antemano.

## Leer flags

Fuera de un componente (server components, loaders, middleware, rutas de API, páginas de Astro, scripts de Node), lee el valor actual con `getFlag`:

```ts
import { getFlag, getFlags, subscribeFlags } from "intlayer/flags";

const layout = getFlag("pricing-layout"); // "grid" | "list"

const unsubscribe = subscribeFlags((flags) => {
  console.log(flags["pricing-layout"]);
});
```

Cada paquete de framework reexporta `getFlag`, `getFlags` y `subscribeFlags`. `subscribeFlags` te avisa en cada cambio.

## De dónde vienen los valores

Intlayer elige el primer valor válido, en este orden:

1. El valor del CMS para el entorno, mientras `intlayer live` se ejecuta con una clave de acceso. Se mantiene en memoria.
2. `.intlayer/flag/flags.json`, que puedes editar a mano.
3. El `default` de la declaración.

`flags.json` solo contiene los valores que defines. Intlayer nunca escribe un valor en él, así que un `default` cambiado en `intlayer.config.ts` se aplica a todos los flags que el archivo no define. Elimina una clave del archivo para volver al valor por defecto:

```json fileName=".intlayer/flag/flags.json"
{
  "pricing-layout": "list"
}
```

`intlayer build` solo lee el archivo y los valores por defecto. Un valor que no coincide con su declaración (un error tipográfico en el JSON, un valor string eliminado) se ignora con una advertencia en el terminal, y se aplica el valor por defecto. El archivo en sí se queda tal como lo escribiste.

Haz commit de `flags.json` si tu equipo debe compartir los mismos valores locales, o ignóralo para que cada desarrollador conserve los suyos. `npx intlayer build --clean` lo conserva.

## En producción

En el momento del build, Intlayer escribe los valores en `.intlayer/main/flags.mjs`, un módulo JavaScript simple incluido en tu aplicación. `flags.json` nunca se importa, y la aplicación desplegada no necesita la carpeta `.intlayer`.

> Mantén `.intlayer` intacto hasta que tu aplicación esté construida: el bundler resuelve los flags a través de ella. No la elimines ni la excluyas del contexto de build (`.dockerignore`, caché de CI) entre `intlayer build` y el build de tu aplicación.

Una aplicación empaquetada conserva los valores de su build. Para cambiar los flags sin rebuild, ejecútala con `intlayer live` y Live Sync activado ([paso 4](#configuracion)):

- **Los navegadores** escuchan a `intlayer live` y actualizan las páginas abiertas.
- **Tu servidor** (renderizado en el servidor, rutas de API) actualiza los valores en segundo plano, como máximo una vez por segundo.
- **Un servidor Node simple** (sin bundler) lee los valores generados en `.intlayer/main`: despliega esa carpeta con él.

En modo proxy (`intlayer live 3000:4143`), tu aplicación y Live Sync comparten un solo puerto: no hace falta ningún subdominio ni ruta adicional. Consulta [Desplegar Live Sync](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/live-sync.md#desplegar-live-sync).

## Cambiar flags desde el CMS

La página **Feature flags** del CMS lista los flags del entorno seleccionado. Cambia de entorno desde la barra superior.

- Un interruptor cambia un flag booleano, una lista cambia un flag string.
- Un cambio en producción pide una confirmación primero.
- **Restablecer al valor por defecto** aparece cuando un valor difiere de su valor por defecto.
- Un flag eliminado de `intlayer.config.ts` pasa a **Ya no declarados**. Tu aplicación lo ignora. Elimínalo cuando ninguna rama lo use.

Los administradores y miembros del proyecto pueden cambiar los flags. Los revisores solo pueden verlos.

## FAQ

<FAQ>

<Question title="¿Necesito el CMS de Intlayer?">

No. Sin una clave de acceso, edita `.intlayer/flag/flags.json` y tu aplicación lo lee. Con Live Sync activado y `npx intlayer live` en ejecución, editar el archivo también actualiza las páginas abiertas.

</Question>
<Question title="¿Puedo segmentar por usuario, locale o porcentaje de visitantes?">

Todavía no. Un flag tiene un valor por entorno. Las reglas de segmentación y los despliegues progresivos están previstos.

</Question>
<Question title="¿Un cambio de flag se aplica a una aplicación ya desplegada?">

Sí, si la aplicación se ejecuta con `intlayer live` y Live Sync está activado: las páginas abiertas y el renderizado en el servidor siguen el cambio. Una aplicación iniciada sin él conserva los valores de su build hasta el siguiente build. Consulta [En producción](#en-produccion).

</Question>
<Question title="¿Los flags hacen mi bundle más pesado?">

Apenas. Los valores son un objeto pequeño escrito en un módulo generado. La conexión live solo se abre cuando un componente lee un flag y Live Sync está activado.

</Question>
<Question title="¿Qué ocurre con el renderizado en el servidor?">

Los componentes se renderizan sin errores de hidratación. Con Next.js, el servidor renderiza los valores live y los envía con el HTML. Con otros frameworks, los componentes renderizan los valores del build en el servidor y durante la hidratación, y luego muestran los valores live. `getFlag` fuera de los componentes siempre devuelve el valor live.

</Question>

</FAQ>
