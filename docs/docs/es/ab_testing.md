---
createdAt: 2026-12-17
updatedAt: 2026-12-31
priority: 8
title: "Tests A/B: experimenta con tu contenido usando feature flags"
description: "Ejecuta tests A/B en tu contenido con Intlayer: declara un experimento en intlayer.config.ts y sirve una variante de diccionario por brazo en React, Next.js, Vue, Svelte, Solid, Preact, Angular, Lit o vanilla JS, sin parpadeos ni errores de hidratación."
keywords:
  - A/B Testing
  - Experiments
  - Split Testing
  - Feature Flags
  - Progressive Rollout
  - Content Variants
  - useFlag
  - React
  - Next.js
  - Vue
  - Svelte
  - Intlayer
slugs:
  - doc
  - concept
  - ab-testing
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`experiment` de una regla toma por defecto la clave de su experimento; los resultados cuentan cada visitante una vez"
author: aymericzip
---

# Tests A/B con Intlayer

Con Intlayer, un experimento es una regla de un [feature flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/feature_flags.md): el flag reparte a tus visitantes en brazos, y cada brazo puede servir su propia variante de un diccionario. Tus componentes siguen leyendo su contenido como siempre.

> Los tests A/B están en preview: su API todavía puede cambiar.

## Tabla de contenidos

<TOC />

## Cómo funciona

<AccordionGroup>
<Accordion header="Asignado en el navegador, sin peticiones">

Cada visitante recibe un id anónimo, guardado en la cookie `INTLAYER_VISITOR`. El brazo se calcula a partir de este id y del nombre del experimento: sin llamadas al servidor, sin almacenamiento por experimento y con el mismo brazo en cada visita. Analytics envía este id con las exposiciones y los objetivos, para que cada visitante cuente una sola vez. El backend solo almacena su hash SHA-256.

</Accordion>
<Accordion header="Tipado y traducido">

Los brazos son valores de un flag tipado, así que un brazo mal escrito falla en la comprobación de tipos de tu código, y la validación de la configuración señala un valor de regla que no está en `values`. Cada brazo puede ser una variante de diccionario, traducida a todos los locales como el resto de tu contenido.

</Accordion>
<Accordion header="Sin coste si no lo usas">

Un proyecto sin experimentos no incluye nada de este código en el bundle. Un experimento añade unos 2 KB gzip.

</Accordion>
</AccordionGroup>

## Configuración

<Steps>
<Step number={1} title="Declara el experimento">

Declara un flag de tipo string cuyos valores sean tus brazos y, después, un experimento sobre él. `dictionaries` y `database` listan los diccionarios y las tablas cuya variante sigue al flag.

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... otras opciones de configuración
  flags: {
    "cta-copy": {
      type: "string",
      values: ["default", "urgent"],
      default: "default",
    },
  },
  experiments: {
    "cta-copy": {
      flag: "cta-copy",
      dictionaries: ["cta"], // diccionarios que siguen al flag
      database: ["blog"], // tablas de la base de datos que siguen al flag
      rules: [
        {
          kind: "experiment",
          arms: [{ value: "default" }, { value: "urgent" }],
        },
      ],
    },
  },
};

export default config;
```

El primer brazo es el control. Sin `weight`, los brazos se reparten a los visitantes por igual.

Los resultados se registran con la clave del experimento (`cta-copy`). Define `experiment` en la regla para usar otro nombre, por ejemplo para compartir un mismo reparto entre varios flags.

</Step>
<Step number={2} title="Escribe una variante por brazo">

La entrada por defecto sirve el brazo `"default"`. Los demás brazos leen la variante que se llama como su valor.

```ts fileName="cta.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  content: {
    label: t({
      es: "Empieza tu prueba gratuita",
      en: "Start your free trial",
      fr: "Commencez votre essai gratuit",
    }),
  },
} satisfies Dictionary;
```

```ts fileName="cta.urgent.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  variant: "urgent",
  content: {
    label: t({
      es: "Solo quedan 3 plazas, empieza ya",
      en: "Only 3 spots left, start now",
      fr: "Plus que 3 places, commencez",
    }),
  },
} satisfies Dictionary;
```

Consulta [Variantes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dynamic_dictionaries/index.md) para ver cómo se declaran las variantes.

Las tablas listadas en `database` funcionan igual: `db.<table>.get()` y `list()` devuelven la variante del registro que se llama como el brazo, o el registro base para `"default"`. Una `variant` pasada en la llamada siempre tiene prioridad.

</Step>
<Step number={3} title="Lee el contenido">

Nada cambia en tus componentes: cada visitante recibe la variante de su brazo.

<Tabs group="framework">
  <Tab label="React" value="react">

```tsx fileName="src/Cta.tsx"
import { useIntlayer } from "react-intlayer";

export const Cta = () => {
  const { label } = useIntlayer("cta");

  return <button>{label}</button>;
};
```

  </Tab>
  <Tab label="Vue" value="vue">

```vue fileName="src/Cta.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { label } = useIntlayer("cta");
</script>

<template>
  <button>{{ label }}</button>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

```svelte fileName="src/Cta.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const cta = useIntlayer("cta");
</script>

<button>{$cta.label}</button>
```

  </Tab>
</Tabs>

Lo mismo se aplica a todos los paquetes de framework, incluidos Next.js, Solid, Preact, Angular, Lit y vanilla JS.

</Step>
</Steps>

## Probar código en lugar de contenido

Cuando los brazos cambian el comportamiento y no el texto, omite `dictionaries` y lee el flag:

```tsx fileName="src/Pricing.tsx"
import { useFlag } from "react-intlayer/flags";

export const Pricing = () => {
  const layout = useFlag("pricing-layout"); // "grid" | "list"

  return layout === "list" ? <PricingList /> : <PricingGrid />;
};
```

Consulta [Leer flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/feature_flags.md#leer-flags) para cada framework.

## Elegir quién participa

| Campo        | Efecto                                                                                                                |
| ------------ | --------------------------------------------------------------------------------------------------------------------- |
| `allocation` | Porcentaje de visitantes que participan (100 por defecto). Los demás reciben el valor del entorno.                    |
| `arms`       | Los valores que se comparan, cada uno con un `weight` opcional. `[{ weight: 1 }, { weight: 3 }]` reparte 25 % / 75 %. |
| `when`       | Limita el experimento a ciertos `locales`, `countries`, `urlPatterns` o `devices`.                                    |

Estos campos pertenecen a una regla de tipo `experiment`, dentro de las `rules` del experimento:

```ts fileName="intlayer.config.ts"
{
  kind: "experiment",
  allocation: 20, // 20 % de los visitantes móviles en Francia
  when: { countries: ["FR"], devices: ["mobile"] },
  arms: [{ value: "grid" }, { value: "list" }],
}
```

Las reglas se aplican en orden: una regla `target` o `rollout` colocada antes saca a sus visitantes del test. Consulta [Segmentación y experimentos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/feature_flags.md#segmentacion-y-experimentos) para ver todas las reglas.

## Comprobar cada brazo

Fuerza un brazo con la URL. Queda forzado durante el resto de la visita:

```
https://example.com/?intlayer_force=cta-copy:urgent
```

Separa varios flags con una coma: `?intlayer_force=cta-copy:urgent,new-checkout:true`.

La [extensión de navegador de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/chrome_extension.md#pruebas-a/b) muestra los brazos de tus experimentos y fuerza uno con un clic.

## Medir los resultados

Con [Intlayer Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/analytics.md) cada vista de página registra el brazo que se sirvió al visitante. Llama a `track()` donde el visitante alcanza el objetivo:

```tsx fileName="src/Cta.tsx"
import { useIntlayer } from "react-intlayer";
import { useTracker } from "react-intlayer/analytics";

export const Cta = () => {
  const { label } = useIntlayer("cta");
  const { track } = useTracker();

  return <button onClick={() => track("cta_click")}>{label}</button>;
};
```

Los resultados cuentan visitantes, no páginas vistas: un visitante que ve cinco páginas o hace dos clics cuenta una sola vez. Un objetivo cuenta para cada experimento en el que el visitante entró antes de alcanzarlo, en cualquier página. Los brazos forzados y los visitantes fuera del experimento quedan excluidos. Los resultados aparecen en la página del experimento del dashboard.

<StudioView page="experiments" />

Para usar otra herramienta de analytics, lee el brazo con `getFlagDecision` y envíalo con tus eventos:

```ts
import { getFlagDecision } from "@intlayer/core/flags";

getFlagDecision("cta-copy");
// { value: "urgent", ruleIndex: 0, experiment: "cta-copy", isControl: false }
```

Un visitante fuera del experimento no tiene el campo `experiment` y un brazo forzado tiene `isForced: true`: excluye ambos de tus resultados.

## Cambiar un experimento en curso

Un visitante conserva su brazo mientras el experimento conserve su nombre, sus brazos y sus pesos.

- **Aumentar `allocation`** conserva a los visitantes que ya están en el experimento y añade otros nuevos.
- **Cambiar los pesos** mueve a algunos visitantes a otro brazo.
- **Renombrar `experiment`** vuelve a sortear todos los brazos: hazlo solo para empezar de cero.
- **Dos flags con el mismo nombre de `experiment`** y los mismos brazos colocan al visitante en el mismo brazo en ambos. Úsalo para probar un cambio que abarca varios flags.

Los experimentos declarados en `intlayer.config.ts` cambian con un rebuild. Los lanzados desde el dashboard llegan a tu aplicación mediante [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/live-sync.md) sin rebuild, y el siguiente `intlayer build` con una clave de acceso los incluye.

Para volver a contar desde cero, un admin del proyecto puede hacer clic en **Eliminar los datos** al final de la pestaña **Configuración**. Se eliminan los participantes y las conversiones en todos los entornos donde se usa la clave del experimento, y no se puede deshacer.

## Terminar un experimento

1. Asigna el valor ganador al `default` del flag (un valor definido en Studio o en `flags.json` lo sustituye: actualízalo también ahí). Todos los visitantes fuera del test lo reciben.
2. Elimina el experimento de `experiments`. Ahora todos los visitantes reciben el ganador.
3. Una vez desplegado, mueve el contenido ganador a la entrada por defecto del diccionario, borra las demás variantes y elimina el flag.

## Renderizado en el servidor

El servidor aún no conoce al visitante. Renderiza el valor del entorno, el navegador se hidrata con la misma salida y el brazo del visitante se aplica justo después de la hidratación. Una single-page app muestra el brazo correcto desde el primer render.

Para leer el brazo del visitante en el servidor (`getFlag`, server components), indica a Intlayer quién envió la petición. Los client components siguen renderizando el valor del entorno hasta la hidratación. Consulta [Renderizado en el servidor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/feature_flags.md#renderizado-en-el-servidor).

## FAQ

<FAQ>

<Question title="¿Ve el visitante el control antes que su brazo?">

En una single-page app, no: el brazo se conoce antes del primer render. Con renderizado en el servidor, los client components renderizan el valor del entorno hasta la hidratación. Las lecturas en el servidor obtienen el brazo del visitante cuando indicas el visitante con `setFlagContextResolver`.

</Question>
<Question title="¿Qué ocurre cuando se borran las cookies?">

El visitante recibe un id nuevo, así que puede acabar en otro brazo. Lo mismo ocurre entre distintos navegadores y dispositivos.

</Question>
<Question title="¿Puedo ejecutar varios experimentos a la vez?">

Sí. Cada experimento reparte a los visitantes por su cuenta, así que estar en un brazo de un experimento no dice nada sobre el brazo de otro.

</Question>
<Question title="¿Puedo iniciar o detener un experimento desde Studio?">

Sí, desde la página **Tests A/B** del dashboard. Tu aplicación recibe el cambio mediante [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/live-sync.md) (`intlayer live`), sin rebuild. Un experimento del dashboard se aplica antes que las reglas de `intlayer.config.ts`. Sin `intlayer live`, el siguiente `intlayer build` con una clave de acceso lo aplica.

</Question>
<Question title="¿Puede un objetivo ser una página en lugar de un clic?">

Sí. En el dashboard, elige un objetivo de tipo **page** e indica su ruta, como `/thank-you` o `/checkout/*`. Cada vista de una página que coincida cuenta para el brazo del visitante, sin llamar a `track()`.

</Question>
<Question title="¿Cómo mido un objetivo?">

Llama a `track("goal")` desde `useTracker()`. Intlayer lo cuenta para el brazo de cada experimento en curso en el que participa el visitante. Consulta [Seguimiento de objetivos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/analytics.md#seguimiento-de-objetivos).

</Question>

</FAQ>
