---
createdAt: 2026-12-16
updatedAt: 2026-12-20
priority: 8
title: "Feature flags: flags tipados que activas desde Studio, sin rebuild"
description: "Declara feature flags booleanos y string tipados en intlayer.config.ts, léelos con useFlag en React, Next.js, Vue, Svelte, Solid, Preact, Angular, Lit o vanilla JS, y cámbialos desde Intlayer Studio sin rebuild."
keywords:
  - Feature Flags
  - Feature Toggles
  - useFlag
  - Kill Switch
  - A/B Testing
  - Progressive Rollout
  - Live Content
  - Studio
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
    date: 2026-12-19
    changes: "`experiment` de una regla toma por defecto la clave de su experimento; `intlayer build` incluye los valores y reglas del CMS cuando tiene una clave de acceso"
  - version: 10.0.0
    date: 2026-12-17
    changes: "Añadido `experiments`: reglas de segmentación, despliegues progresivos y tests A/B sobre un flag, y los diccionarios y tablas cuya variante lo sigue"
  - version: 10.0.0
    date: 2026-12-17
    changes: "Añade useFlag para Next.js, Vue, Svelte, Solid, Preact, Angular, Lit y vanilla JS; valores escritos en un módulo JS; flags.json solo contiene los valores que defines"
  - version: 10.0.0
    date: 2026-12-16
    changes: "Historial inicial"
author: aymericzip
---

# Feature flags de Intlayer

Los feature flags te permiten activar o desactivar una funcionalidad, o elegir una variante, sin cambiar tu código. Declaras cada flag en `intlayer.config.ts`, lo lees con `useFlag` y lo cambias desde [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md). Las aplicaciones en ejecución reciben el nuevo valor en pocos segundos a través de [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/live-sync.md).

> Los feature flags están en versión preliminar: su API todavía puede cambiar.

## Tabla de contenidos

<TOC />

## ¿Por qué usar los feature flags de Intlayer?

<AccordionGroup>
<Accordion header="Tipados desde tu configuración">

Un flag booleano devuelve un `boolean`. Un flag string devuelve la unión de sus valores declarados, así que `useFlag("pricing-layout")` está tipado como `"grid" | "list"`. Una clave o un valor mal escritos fallan en tiempo de compilación.

</Accordion>
<Accordion header="Cambiados sin rebuild">

Cambia un valor en Studio y cada aplicación que se ejecuta con `intlayer live` lo aplica en pocos segundos. Úsalo para desplegar una funcionalidad gradualmente, o para desactivar una defectuosa en producción.

</Accordion>
<Accordion header="Funcionan sin Studio">

Los valores viven en un archivo JSON de tu proyecto. Sin una clave de acceso, edita ese archivo y tu aplicación lo lee. Studio solo añade la edición remota y las actualizaciones en vivo.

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
<Step number={3} title="Envía los flags a Studio">

Crea una clave de acceso en [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) (las claves nuevas pueden leer y escribir flags por defecto), añádela a tu `.env` y luego envía la configuración:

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

Los flags aparecen en la página **Feature flags** de Studio, con su valor por defecto. Cada entorno de Studio tiene sus propios valores.

</Step>
<Step number={4} title="Aplica los cambios en vivo">

Activa Live Content y luego inicia tu aplicación junto a `intlayer live`:

```ts fileName="intlayer.config.ts"
const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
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

Cambia un flag en Studio: la página se actualiza sin recargar.

`intlayer live 3000:4143` sirve tu aplicación en el puerto `3000` y las rutas live bajo `/_intlayer`. Consulta [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/live-sync.md) para Next.js y otros servidores.

</Step>
</Steps>

## Declarar flags

Cada clave de `flags` es un flag. Las claves usan letras, dígitos, `.`, `_` y `-`, hasta 100 caracteres.

| Campo         | Tipo                    | Descripción                                                                                   |
| ------------- | ----------------------- | --------------------------------------------------------------------------------------------- |
| `type`        | `"boolean" \| "string"` | Obligatorio.                                                                                  |
| `values`      | `string[]`              | Obligatorio para un flag `string`: los valores que puede tomar, al menos uno, sin duplicados. |
| `default`     | `boolean \| string`     | Valor usado hasta que alguien lo cambie. Por defecto `false`, o el primero de `values`.       |
| `description` | `string`                | Se muestra en Studio.                                                                         |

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

## Segmentación y experimentos

Por defecto, todos los visitantes reciben el valor del entorno. Los `experiments` sirven otro valor a algunos visitantes y pueden elegir el contenido que sigue al flag. Un flag solo declara sus valores: todo lo demás está en sus experimentos.

```ts fileName="intlayer.config.ts"
flags: {
  "new-checkout": { type: "boolean", default: false },
  "pricing-layout": { type: "string", values: ["grid", "list"], default: "grid" },
},
experiments: {
  "new-checkout": {
    flag: "new-checkout",
    rules: [
      // Todos los visitantes francófonos
      { kind: "target", when: { locales: ["fr"] }, value: true },
      // Después, el 10 % de los visitantes móviles
      { kind: "rollout", percentage: 10, value: true, when: { devices: ["mobile"] } },
    ],
  },
  "pricing-layout": {
    flag: "pricing-layout",
    rules: [
      {
        kind: "experiment",
        allocation: 20, // participa el 20 % de los visitantes
        arms: [{ value: "grid" }, { value: "list", weight: 1 }],
      },
    ],
  },
},
```

| Campo          | Descripción                                                                                                   |
| -------------- | ------------------------------------------------------------------------------------------------------------- |
| `flag`         | Obligatorio. Clave del flag que sirve el experimento.                                                         |
| `rules`        | Reglas que deciden qué visitante recibe qué valor.                                                            |
| `dictionaries` | Diccionarios cuya variante sigue al flag. Consulta [Flags que eligen contenido](#flags-que-eligen-contenido). |
| `database`     | Tablas de la base de datos cuya variante sigue al flag.                                                       |
| `description`  | Propósito del experimento.                                                                                    |

Intlayer lee las reglas en orden, las del primer experimento de un flag antes que las del siguiente. Decide la primera regla que se aplica, y un visitante al que no se le aplica ninguna recibe el valor del entorno.

| Regla        | Se aplica a                                                                                                                                               |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `target`     | Todos los visitantes que cumplen `when`.                                                                                                                  |
| `rollout`    | El `percentage` % de los visitantes que cumplen `when`. Aumentar el porcentaje conserva a los visitantes ya incluidos.                                    |
| `experiment` | El `allocation` % de los visitantes que cumplen `when` (todos por defecto), repartidos entre los `arms` según su `weight`. El primer brazo es el control. |

`when` limita una regla a una audiencia. Deben cumplirse todos los campos que definas:

| Campo         | Coincide con                                                                |
| ------------- | --------------------------------------------------------------------------- |
| `locales`     | El locale del visitante. `"fr"` también coincide con `"fr-CA"`.             |
| `countries`   | El país del visitante (código ISO), cuando tu servidor lo proporciona.      |
| `urlPatterns` | El pathname de la página. `*` coincide con cualquier carácter: `"/blog/*"`. |
| `devices`     | `"mobile"`, `"tablet"` o `"desktop"`.                                       |

Un visitante conserva el mismo valor en cada visita. Intlayer guarda un id anónimo en la cookie `INTLAYER_VISITOR` y deduce el valor a partir de él: sin peticiones ni almacenamiento por flag. Los rollouts y los experimentos necesitan este id, así que una lectura sin visitante (un build, un script) solo aplica las reglas `target`.

Para comprobar un valor, fuérzalo con la URL. Queda forzado durante el resto de la visita:

```
https://example.com/?intlayer_force=pricing-layout:list,new-checkout:true
```

`useFlag` y `getFlag` devuelven el valor servido al visitante. `getFlagDecision` indica además qué regla o experimento lo eligió:

```ts
import { getFlagDecision } from "@intlayer/core/flags";

getFlagDecision("pricing-layout");
// { value: "list", ruleIndex: 0, experiment: "pricing-layout", isControl: false }
```

Para ver un test A/B paso a paso, desde la declaración hasta los resultados, consulta [Tests A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/ab_testing.md).

> Las reglas definidas en Studio se aplican antes que las de `intlayer.config.ts`. Llegan a tu aplicación mediante `intlayer live`, o con el siguiente `intlayer build` que tenga una clave de acceso.

## Flags que eligen contenido

Un experimento puede hacer que un diccionario siga a su flag. Tus componentes leen el diccionario como siempre: nunca leen el flag.

```ts fileName="intlayer.config.ts"
flags: {
  "cta-copy": { type: "string", values: ["default", "urgent"], default: "default" },
},
experiments: {
  "cta-copy": {
    flag: "cta-copy",
    dictionaries: ["cta"],
    rules: [
      {
        kind: "experiment",
        arms: [{ value: "default" }, { value: "urgent" }],
      },
    ],
  },
},
```

```ts fileName="cta.urgent.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  variant: "urgent",
  content: {
    label: t({
      es: "Solo quedan 3 plazas",
      en: "Only 3 spots left",
      fr: "Plus que 3 places",
    }),
  },
} satisfies Dictionary;
```

```tsx fileName="Cta.tsx"
const { label } = useIntlayer("cta"); // la variante del brazo del visitante
```

- Un flag de tipo string sirve la variante que se llama como su valor. `"default"` sirve la entrada por defecto, así que un flag que elige contenido debe declarar `"default"` entre sus `values`.
- Un flag booleano sirve la variante que se llama como el flag cuando vale `true` y la entrada por defecto cuando vale `false`.
- Si el diccionario no declara una variante, se usa la variante del provider y, si no, la entrada por defecto.
- Una variante pasada en la llamada (`useIntlayer("cta", { variant: "urgent" })`) siempre tiene prioridad.
- Un diccionario solo puede seguir a un flag.
- `intlayer build` avisa cuando a un diccionario le falta la variante de un valor de su flag: los visitantes que reciban ese valor verían la entrada por defecto.

### Renderizado en el servidor

El servidor aún no conoce al visitante: renderiza el valor que recibe un visitante sin id, y el navegador se hidrata con la misma salida. El valor del visitante se aplica justo después de la hidratación. Una single-page app lo muestra desde el primer render.

Para renderizar el valor del visitante en el servidor, indica a Intlayer quién es el visitante de la petición:

```ts
import { setFlagContextResolver } from "@intlayer/core/flags";

setFlagContextResolver(() => ({
  visitorId: readCookie("INTLAYER_VISITOR"),
  country: readHeader("cf-ipcountry"),
}));
```

Tu aplicación solo paga por estas funciones cuando las usa: un proyecto sin `experiments` no incluye nada de este código.

## De dónde vienen los valores

Intlayer elige el primer valor válido, en este orden:

1. El valor de Studio para el entorno, mientras `intlayer live` se ejecuta con una clave de acceso, o tal como lo obtiene `intlayer build` con una clave de acceso.
2. `.intlayer/flag/flags.json`, que puedes editar a mano.
3. El `default` de la declaración.

`flags.json` solo contiene los valores que defines. Intlayer nunca escribe un valor en él, así que un `default` cambiado en `intlayer.config.ts` se aplica a todos los flags que el archivo no define. Elimina una clave del archivo para volver al valor por defecto:

```json fileName=".intlayer/flag/flags.json"
{
  "pricing-layout": "list"
}
```

Sin clave de acceso, `intlayer build` solo lee el archivo y los valores por defecto. Con una, también obtiene los valores y las reglas definidas en Studio y los escribe en el build, nunca en `flags.json`. Un valor que no coincide con su declaración (una errata en el JSON, un valor string eliminado) se ignora con una advertencia en la terminal, y se aplica el valor por defecto. El archivo queda tal como lo escribiste.

Haz commit de `flags.json` si tu equipo debe compartir los mismos valores locales, o ignóralo para que cada desarrollador conserve los suyos. `npx intlayer build --clean` lo conserva.

## En producción

En el momento del build, Intlayer escribe los valores en `.intlayer/main/flags.mjs`, un módulo JavaScript simple incluido en tu aplicación. `flags.json` nunca se importa, y la aplicación desplegada no necesita la carpeta `.intlayer`.

> Mantén `.intlayer` intacto hasta que tu aplicación esté construida: el bundler resuelve los flags a través de ella. No la elimines ni la excluyas del contexto de build (`.dockerignore`, caché de CI) entre `intlayer build` y el build de tu aplicación.

Una aplicación empaquetada conserva los valores de su build. Para cambiar los flags sin rebuild, ejecútala con `intlayer live` y Live Content activado ([paso 4](#configuracion)):

- **Los navegadores** escuchan a `intlayer live` y actualizan las páginas abiertas.
- **Tu servidor** (renderizado en el servidor, rutas de API) actualiza los valores en segundo plano, como máximo una vez por segundo.
- **Un servidor Node simple** (sin bundler) lee los valores generados en `.intlayer/main`: despliega esa carpeta con él.

En modo proxy (`intlayer live 3000:4143`), tu aplicación y Live Content comparten un solo puerto: no hace falta ningún subdominio ni ruta adicional. Consulta [Desplegar Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/live-sync.md#desplegar-live-content).

## Cambiar flags desde Studio

La página **Feature flags** de Studio lista los flags del entorno seleccionado. Cambia de entorno desde la barra superior.

- Un interruptor cambia un flag booleano, una lista cambia un flag string.
- Un cambio en producción pide una confirmación primero.
- **Restablecer al valor por defecto** aparece cuando un valor difiere de su valor por defecto.
- Un flag eliminado de `intlayer.config.ts` pasa a **Ya no declarados**. Tu aplicación lo ignora. Elimínalo cuando ninguna rama lo use.

Los administradores y miembros del proyecto pueden cambiar los flags. Los revisores solo pueden verlos.

## FAQ

<FAQ>

<Question title="¿Necesito Intlayer Studio?">

No. Sin una clave de acceso, edita `.intlayer/flag/flags.json` y tu aplicación lo lee. Con Live Content activado y `npx intlayer live` en ejecución, editar el archivo también actualiza las páginas abiertas.

</Question>
<Question title="¿Puedo segmentar por usuario, locale o porcentaje de visitantes?">

Sí, con `experiments`: un locale, un país, una URL, un dispositivo, un porcentaje de visitantes o un test A/B. Consulta [Segmentación y experimentos](#segmentacion-y-experimentos). También puedes lanzar un test A/B desde Studio: consulta [Tests A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/ab_testing.md).

</Question>
<Question title="¿Un cambio de flag se aplica a una aplicación ya desplegada?">

Sí, si la aplicación se ejecuta con `intlayer live` y Live Content está activado: las páginas abiertas y el renderizado en el servidor siguen el cambio. Una aplicación iniciada sin él conserva los valores de su build hasta el siguiente build. Consulta [En producción](#en-produccion).

</Question>
<Question title="¿Los flags hacen mi bundle más pesado?">

Apenas. Los valores son un objeto pequeño escrito en un módulo generado. La conexión live solo se abre cuando un componente lee un flag y Live Content está activado.

</Question>
<Question title="¿Qué ocurre con el renderizado en el servidor?">

Los componentes se renderizan sin errores de hidratación. Con Next.js, el servidor renderiza los valores live y los envía con el HTML. Con otros frameworks, los componentes renderizan los valores del build en el servidor y durante la hidratación, y luego muestran los valores live. `getFlag` fuera de los componentes siempre devuelve el valor live.

</Question>

</FAQ>
