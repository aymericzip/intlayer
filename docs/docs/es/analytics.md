---
createdAt: 2026-07-08
updatedAt: 2026-12-31
priority: 8
title: "Intlayer Analytics: exposición de contenido y tests A/B"
description: Descubre cómo @intlayer/analytics rastrea las vistas de páginas/configuraciones regionales y la exposición del contenido, y cómo usarlo para ejecutar pruebas A/B en tu contenido de Intlayer.
keywords:
  - Analítica
  - Pruebas A/B
  - Audiencia
  - Internacionalización
  - Documentación
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - analytics
history:
  - version: 10.1.0
    date: 2026-12-30
    changes: "Usuarios con sesión iniciada y sus atributos con `identify()`, filtros por idioma, identidad y atributo en Studio, visitas del equipo excluidas de los informes, `analytics.deviceSignature`"
  - version: 10.0.0
    date: 2026-12-18
    changes: "`useTracker()` reemplaza a `useConversion()` y `useExperiment()`: los experimentos vienen de los flags y los objetivos se atribuyen automáticamente. Las exportaciones de Analytics pasan al punto de entrada `/analytics` (p. ej. `react-intlayer/analytics`) y se eliminan de la raíz del paquete"
  - version: 9.3.3
    date: 2026-08-22
    changes: "Habilitar las analíticas de forma predeterminada cuando `@intlayer/analytics` está instalado"
  - version: 9.0.0
    date: 2026-07-08
    changes: "Init doc, paquete @intlayer/analytics, seguimiento a nivel de proveedor/nodo, pruebas A/B, panel de control"
author: aymericzip
---

# Documentación de Intlayer Analytics

`@intlayer/analytics` es un paquete complementario opcional que te indica **qué contenido se muestra realmente** a tus visitantes (qué página, en qué configuración regional (locale) y qué fragmento específico de contenido traducido) para que puedas entender a tu audiencia y ejecutar **pruebas A/B en el contenido**.

## Tabla de Contenidos

<TOC/>

## Qué rastrea

`@intlayer/analytics` agrupa tres tipos de eventos anónimos:

| Evento             | Dónde se captura                        | Qué te indica                                                                                                                |
| ------------------ | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `page_view`        | Nivel de proveedor (`IntlayerProvider`) | Qué página y locale vio una sesión, en la carga inicial, cambio de ruta o cambio de locale.                                  |
| `content_exposure` | Nivel de nodo (`useIntlayer` / plugins) | Qué clave de diccionario / ruta de clave se resolvió y mostró realmente, y, si es parte de un experimento, qué **variante**. |
| `conversion`       | Donde llames a `track()`                | Un objetivo alcanzado (registro, clic, compra…), contado también para el brazo de cada experimento en curso.                 |

Los eventos se recopilan en memoria y se envían como una **sola solicitud por lotes aproximadamente cada 20 segundos**, nunca en cada pulsación de tecla o renderizado, por lo que la analítica nunca afecta el tiempo de primer renderizado. Un objetivo `track()` es la excepción: se envía de inmediato.

## Cómo impulsa las pruebas A/B en el contenido

Los [experimentos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/ab_testing.md) deciden qué valor de un flag, y por tanto qué [variante](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dynamic_dictionaries/variants.md) de tu contenido, recibe cada visitante. Analytics cierra el ciclo sin código extra:

1. Cada vista de página registra el brazo de cada experimento en el que participa el visitante.
2. Cada visitante que alcanza un objetivo de `track()` cuenta una sola vez para esos brazos, sea cual sea la página.
3. La página del experimento en el dashboard compara los brazos y te dice cuándo gana uno.

- [Pruebas A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/ab_testing.md)

## ¿Por qué usar Intlayer Analytics en lugar de Google Analytics?

Google Analytics cuenta el tráfico. Intlayer Analytics también te dice qué contenido y qué traducción vio cada visitante, en la misma plataforma donde editas ese contenido.

<AccordionGroup>
<Accordion header="Ligereza">

El cliente pesa **unos 4 KB con gzip**, se carga en lazy desde tu propio bundle y envía **una sola petición agrupada cada ~20 segundos**. Google Analytics carga `gtag.js` desde un dominio de terceros: unos 150 KB comprimidos, 450 KB de JavaScript que parsear (medido en diciembre de 2026).

</Accordion>
<Accordion header="Plataforma todo en uno">

Contenido, traducciones, variantes, tests A/B, conversiones y analíticas viven en **un solo dashboard y una sola API**. Google Analytics no tiene tests A/B desde el cierre de Google Optimize en septiembre de 2023, así que necesitas una segunda herramienta y el código que conecte ambas.

</Accordion>
<Accordion header="Pensado para apps multilingües">

Intlayer registra **el locale que tu app sirvió realmente**, mientras que la dimensión Idioma de Google Analytics refleja la configuración del navegador. Locale y país son informes separados, porque no todos los francófonos viven en Francia. Cada exposición indica la clave de diccionario, el locale y la variante mostrados, así ves qué traducción funciona.

</Accordion>
<Accordion header="Privacidad">

**Sin cookies**, mientras que Google Analytics coloca cookies `_ga` que duran dos años. El ID de sesión es propio de cada pestaña y rotatorio; el backend solo guarda su hash SHA-256 y nunca la dirección IP. Las estadísticas diarias conservan solo el país, mientras que la vista en vivo conserva además la ciudad y coordenadas redondeadas a cerca de 1 km, durante una hora. No se comparte nada con Google, y puedes [autoalojar](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/self_hosting.md) el backend para mantener los datos en tu propia infraestructura. Los rollouts de flags y los experimentos añaden una única cookie anónima, `INTLAYER_VISITOR`, que mantiene a cada visitante en el mismo brazo. La opción [`crossDomain`](#visitas-entre-subdominios), desactivada por defecto, añade la cookie `INTLAYER_SESSION`.

</Accordion>
<Accordion header="Plug and play">

Sin etiqueta script, sin tag manager, sin código de eventos. Instala `@intlayer/analytics`: el provider de Intlayer que ya montas registra las páginas vistas, los cambios de locale y las exposiciones de contenido, con tus configuraciones `auth` y `studio` existentes.

</Accordion>
<Accordion header="Historial a largo plazo">

Los totales diarios de páginas vistas, exposiciones de contenido y conversiones **nunca caducan**, para comparar año tras año. Los usuarios activos cubren los últimos 400 días. En las propiedades estándar de Google Analytics 4, los datos a nivel de evento usados en las exploraciones se conservan 14 meses como máximo.

</Accordion>
<Accordion header="Agentes de IA">

Con una clave de acceso, el [servidor MCP de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/mcp_server.md) da a tu agente de IA tanto las analíticas como los diccionarios. Puede detectar el locale que rinde peor, reescribir su traducción o su call to action y luego leer los resultados del test A/B.

</Accordion>
</AccordionGroup>

## Instalación

`@intlayer/analytics` es una **dependencia opcional** de todos los paquetes de framework (`react-intlayer`, `next-intlayer`, `vue-intlayer`, …), por lo que la mayoría de los proyectos ya la tienen. Instálala explícitamente si tu configuración omite las dependencias opcionales (`npm install --no-optional`, las instalaciones con `NODE_ENV=production` de algunos gestores de paquetes, …):

```bash packageManager="npm"
npm install @intlayer/analytics
```

```bash packageManager="yarn"
yarn add @intlayer/analytics
```

```bash packageManager="pnpm"
pnpm add @intlayer/analytics
```

```bash packageManager="bun"
bun add @intlayer/analytics
```

Instalar el paquete activa las analíticas una vez definido `auth.clientId`: `analytics.enabled` es `true` de forma predeterminada, y `@intlayer/config` lo resuelve a `false` cuando no encuentra el paquete en tu proyecto. Si no lo instalas, todos los puntos de integración se resuelven como una operación nula (no-op), consulta [Costo cero cuando no está instalado](#costo-cero-cuando-no-esta-instalado) a continuación.

## Configuración

Las analíticas no necesitan configuración para empezar: están **habilitadas de forma predeterminada** y **reutilizan los bloques de configuración `auth` y `studio` existentes** para su endpoint y su clave de proyecto.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    applicationURL: "https://example.com", // Solo los dominios del proyecto pueden enviar eventos
    clientId: "your-client-id", // También usado como clave de proyecto de analíticas
    clientSecret: "your-client-secret",
    backendURL: "https://back.intlayer.org", // También usado como endpoint de ingesta de analíticas
  },
};

export default config;
```

- `auth.backendURL`: la URL base a la que se envían los eventos de analíticas (`POST {backendURL}/api/public/events`).
- `auth.clientId`: la clave **pública** del proyecto. Identifica el proyecto cuando el SDK solicita un token de ingesta y actúa como **interruptor de encendido**: las analíticas permanecen totalmente desactivadas (y eliminadas por tree-shaking, ver más abajo) hasta que se configura `clientId`.
- `auth.clientSecret`: **las analíticas nunca lo usan y nunca se envía al navegador.** Es una credencial solo de servidor.

La clave de acceso no necesita ningún permiso específico para enviar eventos. El permiso `analytics:read` solo cubre la lectura de los informes, por ejemplo desde el servidor MCP.

`auth.applicationURL` es obligatorio y se envía al proyecto con `npx intlayer config push`. Solo se registran los eventos enviados desde su dominio y sus subdominios, o desde [los otros dominios del proyecto](#sitios-en-varios-dominios). Con `https://example.com` se aceptan `www.example.com` y `fr.example.com`. Se ignoran los eventos de `localhost`, los de despliegues de preview en otro dominio y las solicitudes sin cabecera `Origin`, como las de las apps nativas. Si la aplicación está en otro dominio en staging, crea un [entorno](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/projects.md#use-environments) y envía su URL con `npx intlayer config push --env staging`. Sus eventos se aceptan entonces y cuentan en los mismos informes.

Usa un proyecto por app: así los informes de un proyecto describen una sola audiencia, y sus flags y claves de acceso solo afectan a esa app. Los proyectos pueden [compartir diccionarios](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/content_file.md#projectids-string), de modo que varias apps pueden usar el mismo contenido.

Si la clave de acceso es rechazada, el SDK registra un error en la consola del navegador. O bien la clave no existe (revisa `auth.clientId`), o bien la página no está en un [dominio del proyecto](#sitios-en-varios-dominios).

Si autoalojas Intlayer, las analíticas apuntan automáticamente a tu propia instancia, ya que comparte `auth.backendURL`.

### Cómo desactivarlas

El bloque opcional `analytics` ajusta, o desactiva, la recopilación:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    enabled: false, // Predeterminado: true, excluye toda la integración del bundle
    flushInterval: 20_000, // Milisegundos entre dos envíos por lotes
    sampleRate: 1, // Fracción de sesiones a registrar, de 0 (ninguna) a 1 (todas)
  },
};

export default config;
```

Desinstalar `@intlayer/analytics` tiene el mismo efecto que `enabled: false`. Consulta la [referencia de configuración](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md#configuracion-de-analiticas-(analytics-configuration)>) para ver la lista completa de campos.

- [referencia de configuración](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md#configuracion-de-analiticas-(analytics-configuration)>)

## Uso

### Seguimiento automático a nivel de proveedor

No se requieren cambios en el código. Una vez que `@intlayer/analytics` está instalado y `auth.clientId` está configurado, `IntlayerProvider` automáticamente:

- inicializa el cliente de analíticas al montarse,
- registra un `page_view` en la carga inicial,
- registra un `page_view` en cada cambio de ruta o de locale,
- inicia el ciclo de vaciado (flush) de ~20s y envía cualquier evento restante al desmontar / cerrar pestaña (vía `fetch(..., { keepalive: true })`, con respaldo a `navigator.sendBeacon`).

El punto de entrada difiere según el framework, pero en todos los casos es el mismo que ya usas para configurar Intlayer, así que no hay nada más que añadir:

<Tabs group="framework">
  <Tab label="React" value="react">

    `IntlayerProvider` monta internamente el proveedor de analíticas.

    ```tsx fileName="App.tsx"
    import { IntlayerProvider } from "react-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    `next-intlayer` reexporta el `IntlayerProvider` de React, por lo que las analíticas se conectan de la misma manera.

    ```tsx fileName="app/[locale]/layout.tsx"
    import { IntlayerProvider } from "next-intlayer";

    const LocaleLayout = ({ children }) => (
      <IntlayerProvider>{children}</IntlayerProvider>
    );

    export default LocaleLayout;
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    El plugin `intlayer` registra los hooks de analíticas en el ciclo de vida del componente raíz.

    ```javascript fileName="main.js"
    import { createApp } from "vue";
    import { intlayer } from "vue-intlayer";
    import App from "./App.vue";

    const app = createApp(App);

    app.use(intlayer);

    app.mount("#app");
    ```

    > Con Nuxt, `nuxt-intlayer` instala el plugin por ti: no hay nada que hacer.

  </Tab>
  <Tab label="Svelte" value="svelte">

    `setupIntlayer()` inicia las analíticas desde el componente que configura Intlayer.

    ```svelte fileName="src/routes/[[locale=locale]]/+layout.svelte"
    <script lang="ts">
      import { setupIntlayer } from "svelte-intlayer";
      import { type Snippet, untrack } from "svelte";
      import type { LayoutData } from "./$types";

      let { children, data }: { children: Snippet, data: LayoutData } = $props();

      const intlayer = setupIntlayer(untrack(() => data.locale));

      // Mantiene el locale sincronizado al navegar entre locales
      $effect.pre(() => {
        intlayer.setLocale(data.locale);
      });
    </script>

    {@render children()}
    ```

  </Tab>
  <Tab label="Preact" value="preact">

    `IntlayerProvider` monta internamente el proveedor de analíticas.

    ```tsx fileName="app.tsx"
    import { IntlayerProvider } from "preact-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Solid" value="solid">

    `IntlayerProvider` monta el proveedor de analíticas de forma diferida (lazy), de modo que el chunk queda fuera de la ruta crítica.

    ```tsx fileName="App.tsx"
    import { IntlayerProvider } from "solid-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Angular" value="angular">

    `provideIntlayer()` ya incluye `provideIntlayerAnalytics()`.

    ```ts fileName="app.config.ts"
    import { provideIntlayer } from "angular-intlayer";
    import type { ApplicationConfig } from "@angular/core";

    export const appConfig: ApplicationConfig = {
      providers: [provideIntlayer()],
    };
    ```

    > Usa `provideIntlayerAnalytics()` (`angular-intlayer/analytics`) por separado solo si gestionas los proveedores de forma individual.

  </Tab>
</Tabs>

### Seguimiento automático a nivel de nodo

Cada vez que `useIntlayer` resuelve un fragmento de contenido para mostrar, el intérprete reporta un evento de `content_exposure` para esa exacta `dictionaryKey` + ruta de clave + locale, de nuevo, no se requieren cambios en el código. Cada nodo se cuenta una vez por vista de página, así que una lista que se vuelve a renderizar 50 veces envía un evento, no 50.

### Seguimiento de objetivos

Llama a `track()` donde un visitante alcanza un objetivo: un registro, un clic en un call to action, una compra. `useTracker()` tiene la misma firma en cada uno de estos paquetes de framework:

<Tabs group="framework">
  <Tab label="React" value="react">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "react-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    ```tsx fileName="CTAButton.tsx"
    "use client";

    import { useTracker } from "next-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    ```vue fileName="CTAButton.vue"
    <script setup lang="ts">
    import { useTracker } from "vue-intlayer/analytics";

    const { track } = useTracker();
    </script>

    <template>
      <button @click="track('cta_click')">Get started</button>
    </template>
    ```

  </Tab>
  <Tab label="Svelte" value="svelte">

    ```svelte fileName="CTAButton.svelte"
    <script lang="ts">
      import { useTracker } from "svelte-intlayer/analytics";

      const { track } = useTracker();
    </script>

    <button onclick={() => track("cta_click")}>Get started</button>
    ```

  </Tab>
  <Tab label="Preact" value="preact">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "preact-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Solid" value="solid">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "solid-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Angular" value="angular">

    ```typescript fileName="cta-button.component.ts"
    import { Component } from "@angular/core";
    import { useTracker } from "angular-intlayer/analytics";

    @Component({
      selector: "app-cta-button",
      template: `<button (click)="tracker.track('cta_click')">Get started</button>`,
    })
    export class CTAButtonComponent {
      tracker = useTracker();
    }
    ```

  </Tab>
</Tabs>

Pasa un valor para sumarlo por objetivo, como los ingresos: `track("purchase", { value: 49 })`.

Cada objetivo aparece en la sección **Señales** de la página Analytics. Si el visitante participa en un [experimento](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/ab_testing.md), el objetivo también se cuenta para el brazo que recibió: no hay nada que pasar.

- [Pruebas A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/ab_testing.md)

### Usuarios con sesión iniciada

`identify()` indica a Intlayer qué usuario está visitando tu app, con el JWT que tu app ya le da. Así, un usuario cuenta una sola vez al día, incluso en varios dispositivos. También puedes describir al usuario, para comparar grupos en los informes.

Declara quién firma los tokens y ejecuta `npx intlayer config push`. Omite este paso si ya definiste `database.auth.jwt` para [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_database.md): analytics usa los mismos emisores por defecto.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    auth: {
      jwt: {
        jwksURL: "https://auth.example.com/.well-known/jwks.json",
        issuer: "https://auth.example.com",
        audience: "my-app",
      },
    },
  },
};

export default config;
```

Llama a `identify()` cuando un usuario inicia sesión, y a `identify(null)` cuando la cierra:

```tsx fileName="AnalyticsUser.tsx"
import { useEffect } from "react";
import { useTracker } from "react-intlayer/analytics";

export const AnalyticsUser = () => {
  const { identify } = useTracker();
  const { user, getToken } = useAuth(); // Tu librería de autenticación

  const token: string = getToken(); // El JWT del usuario

  useEffect(() => {
    if (!user) {
      identify(null);
      return;
    }

    identify({
      token,
      // Opcional: lo que sabes del usuario
      session: {
        age: user.age, // 34
        gender: user.gender, // "female"
        region: user.region, // "Brittany"
      },
    });
  }, [token, user]);

  return null;
};
```

`useTracker()` devuelve `identify` en el paquete de cada framework. Vuelve a llamarlo cuando tu librería de autenticación renueve el token, como hace el efecto anterior. Con un token caducado, los eventos siguientes se cuentan sin usuario.

- El servidor de Intlayer verifica la firma del token. Un token rechazado no bloquea nada: la visita se cuenta como anónima.
- `session` acepta cualquier atributo que conozca tu app, como `plan` o `company_size`. Ninguno es obligatorio: omite los que no tengas, aunque sea solo para algunos usuarios.
- Conserva 20 atributos como máximo, 2 KB en total. Un nombre empieza por una letra y contiene letras, dígitos, `_` o `-`. Los valores son texto, números o booleanos. Los nombres y valores tienen 64 caracteres como máximo. Los demás se ignoran.
- El servidor convierte `age` en un rango, como `25-34`, y no guarda la edad exacta.
- Un `company_size` enviado como número también se convierte en un rango, como `11-50`. Indica `country` como código ISO, como `FR`: Studio muestra el nombre del país.
- Los atributos aparecen en la audiencia, en **Usuarios con sesión iniciada**, en la sección **Comparar** de los [embudos](#embudos) y en los [filtros](#filtrar-los-visitantes).
- Solo se aplican a las visitas nuevas. Las estadísticas anteriores no cambian.

> Nunca envíes un atributo que identifique a una persona, como un email o un nombre. La edad y el género son datos personales: informa a tus visitantes de que los recopilas.

### Tu equipo

Las visitas de los miembros de tu proyecto tienen el perfil `team`, que los informes excluyen salvo que lo selecciones. También se excluyen de los resultados de los experimentos. Una visita pertenece al equipo en cualquiera de estos casos:

- **Mismo dispositivo que Studio**: un miembro abrió Studio con la misma red y el mismo navegador en los últimos 30 días.
- **Mismo email**: el JWT pasado a `identify()` contiene el email de un miembro, con el claim `email_verified` en `true`.

Un miembro que visita tu sitio desde una red en la que nunca abrió Studio se cuenta como visitante. A la inversa, un visitante que comparte la red y la versión exacta del navegador de un miembro, por ejemplo en la misma oficina, se toma por el equipo. Activa `deviceSignature` para distinguirlos:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    deviceSignature: true, // Por defecto: false
  },
};

export default config;
```

El SDK compara entonces también el tamaño de la pantalla, el número de núcleos del procesador, la plataforma, los puntos táctiles, la zona horaria y los idiomas del dispositivo. El informe cuenta entonces también los tamaños de pantalla de los visitantes y distingue los iPad de los Mac.

> Leer estos rasgos es una forma de fingerprinting, que requiere el consentimiento del visitante en la Unión Europea. El SDK no los lee mientras la opción `isCookieEnabled` del provider de Intlayer sea `false`. Esta opción es `true` por defecto: si tu sitio tiene un banner de consentimiento, pasa `false` hasta que el visitante acepte.

## Sitios en varios dominios

Una app puede servir sus idiomas desde subdominios (`fr.example.com`) o desde otros dominios (`example.cn`). Usa la misma clave de acceso en todas partes: las visitas cuentan entonces en los mismos informes.

- Los **subdominios** de `auth.applicationURL` se aceptan siempre.
- Los **dominios de los locales**, definidos en [`routing.domains`](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md#configuracion-de-enrutamiento-(routing-configuration)>), también se aceptan.
- **Cualquier otro dominio**, como un mirror de tu sitio, va en `auth.applicationURL`, que acepta una lista. Studio y el editor visual abren la primera URL de forma predeterminada. Cambia a otra desde la barra superior.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    applicationURL: ["https://example.com", "https://example.app"],
  },
  routing: {
    domains: {
      en: "example.com",
      fr: "fr.example.com",
      zh: "example.cn",
    },
  },
};

export default config;
```

Ejecuta `npx intlayer config push` después de cambiar estos dominios: el backend los lee del proyecto. Cada dominio acepta también sus subdominios. Las visitas de cualquier otro dominio se rechazan, incluso con tu clave de acceso.

Para leer las visitas de un solo dominio, [filtra los informes](#filtrar-los-visitantes) por dominio. El dominio solo se registra en las visitas nuevas.

## Visitas entre subdominios

Por defecto, un visitante que pasa de `example.com` a `app.example.com` inicia una nueva visita. Activa `crossDomain` en la configuración de cada aplicación para conservar el mismo identificador de visita:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    crossDomain: true, // Por defecto: false
  },
};

export default config;
```

El SDK guarda el identificador de visita en la cookie `INTLAYER_SESSION`, en el dominio más amplio que acepta el navegador, así que no hay ningún dominio que indicar. La cookie se elimina tras 30 minutos sin páginas vistas ni objetivos. Las pestañas abiertas en el sitio cuentan entonces como una sola visita.

- Los dominios distintos (`example.com` y `example.app`) mantienen visitas separadas.
- Los informes y los funnels siguen leyendo un solo proyecto a la vez.

> Esta cookie puede requerir el consentimiento del visitante, sobre todo en la Unión Europea. El SDK no la escribe, y la elimina, mientras la opción `isCookieEnabled` del provider de Intlayer sea `false`.

## Privacidad y rendimiento

- **Anónimo por diseño**: las sesiones se identifican mediante una ID rotatoria; el backend solo almacena un **hash SHA-256** de esa ID, nunca la ID en crudo, nunca una dirección IP.
- **Usuarios con sesión iniciada**: con [`identify()`](#usuarios-con-sesion-iniciada), los datos pasan a ser seudónimos. El backend almacena un hash con clave del ID del usuario, distinto en cada proyecto, y los atributos de `session`. Nunca almacena el token ni el email. Menciónalo en tu política de privacidad.
- **Dispositivos del equipo**: solo se almacenan los dispositivos de los miembros que abren Studio, como hashes con clave, durante 30 días. El hash de un visitante se compara con ellos y luego se descarta.
- **Experimentos**: el id `INTLAYER_VISITOR` solo se envía con las exposiciones y los objetivos de los experimentos, para que cada visitante cuente una sola vez.
- **Visitas**: para calcular los [embudos](#embudos), las páginas y los objetivos de cada sesión se conservan en orden durante 91 días, con el id de sesión hasheado, el locale y el código de país.
- **Ubicación**: las estadísticas diarias y las visitas conservan solo un código de país. La vista en vivo conserva además la ciudad y coordenadas redondeadas a cerca de 1 km, durante una hora. Ambos vienen de las cabeceras de geolocalización del CDN (`cf-ipcountry`, `x-vercel-ip-country`, …). Si esas cabeceras no traen coordenadas, el backend busca la IP en una base de datos local y luego la descarta (`GEOIP_DISABLED=true` lo desactiva al autoalojar).
- **Dispositivos**: las estadísticas diarias conservan el tipo de dispositivo, el sistema operativo y el navegador, sin sus versiones. El backend los lee de la cabecera `User-Agent`, que no almacena. El tamaño de pantalla solo se añade con `deviceSignature`.
- **Las URLs excluyen los parámetros de búsqueda** por defecto, por lo que las cadenas de consulta nunca se capturan.
- **Muestreo**: `sampleRate` registra solo una fracción de las sesiones en aplicaciones con mucho tráfico. Los objetivos y las exposiciones de experimentos se registran siempre. Con un valor inferior a `1`, un embudo que mezcla páginas y objetivos no cuenta las visitas descartadas.
- **Por lotes**: una solicitud aproximadamente cada 20 segundos (`flushInterval`), o antes cuando hay 500 eventos en el búfer. Solo un objetivo `track()` se envía de inmediato.

### Costo cero cuando no está instalado

Sin `@intlayer/analytics` instalado, con `analytics.enabled: false` o sin `auth.clientId`, la integración se elimina de tu bundle en el build: sin código extra, sin peticiones, sin errores.

Las sesiones dentro del editor visual de Intlayer nunca se cuentan.

## Comprobar que funciona

Los eventos nuevos tardan un momento en aparecer en Studio. Para probar la configuración sin esperar, usa una de estas opciones:

- **Desde Studio**: mientras la página **Analytics** aún no tiene datos, muestra un botón que prueba la configuración.
- **Desde tu sitio**: abre la [extensión de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/chrome_extension.md#probar-las-funciones-de-intlayer-de-tu-sitio), haz clic en **Probar las funciones de Intlayer**, inicia sesión y después haz clic en **Comprobar la analítica**.

Ninguna necesita una ruta en tu aplicación. El servidor de Intlayer visita tu `auth.applicationURL` como un visitante y observa lo que envía el SDK. Comprueba que:

1. El SDK está en la página: `@intlayer/analytics` está instalado y `auth.clientId` estaba definido en el momento del build.
2. La clave de acceso existe y pertenece a tu proyecto.
3. La página está en un [dominio del proyecto](#sitios-en-varios-dominios).

La visita no se cuenta en tus estadísticas. El sitio debe ser público: `localhost` no se puede probar.

## Panel de control: Página de Analíticas

Una vez que tu proyecto haya recopilado eventos, la página de **Analytics** en [Intlayer Studio](https://studio.intlayer.org/analytics) (visible en la barra lateral una vez que se selecciona un proyecto) muestra:

- **Usuarios activos**: visitantes únicos en el período seleccionado, desde una vista en vivo y la última hora hasta 3 años, o todo el período. Los períodos de más de 30 días aparecen cuando hay suficiente historial.
- **Usuarios hoy** y **usuarios en los últimos 7 días**.
- **Vistas de página** durante el período seleccionado.
- Un **gráfico de evolución** de visitantes únicos diarios.
- Pestañas de desglose por **Locales**, **Ubicación** y **Páginas**, clasificando tu audiencia por locale, por país y por página.
- **Dispositivos**: visitantes por tipo de dispositivo (ordenador, móvil, tableta, televisión), sistema operativo, navegador y tamaño de pantalla. El tamaño de pantalla requiere `deviceSignature`. Solo se cuentan las visitas nuevas.
- **Señales**: un gráfico por cada objetivo enviado con `track()`, por día, con los experimentos que lo contaron.
- **Embudos**: la proporción de visitas que pasan de un paso al siguiente, por locale y por país.

Por defecto, se cuentan todos los visitantes excepto [tu equipo](#tu-equipo).

<StudioView page="analytics" />

### Filtrar los visitantes

La audiencia, las señales y los embudos comparten un mismo filtro: lo que seleccionas en uno se aplica a los otros dos, y Studio lo recuerda para cada proyecto. Elige qué visitantes contar:

- **Idioma**: los idiomas de tu proyecto. Un embudo conserva las visitas cuyo primer paso está en uno de ellos.
- **Dominio**: aparece cuando tu aplicación recibe visitas en varios dominios. Como la identidad, este filtro cubre como máximo los últimos 90 días.
- **Identidad**: todos los visitantes, los [usuarios con sesión iniciada](#usuarios-con-sesion-iniciada) o los visitantes anónimos.
- **Mi equipo**: [tu equipo](#tu-equipo) está excluido por defecto. Inclúyelo con los demás visitantes, o muestra solo tu equipo.
- **Atributos**: una sección por cada atributo que tu app envió a `identify()` en los últimos 90 días, con sus 50 valores más frecuentes. **Sin especificar** selecciona los usuarios con sesión iniciada sin este atributo. `age` y `company_size` se filtran entre un mínimo y un máximo.

Varios valores de un mismo atributo se suman. Varios atributos reducen la selección: `plan: pro` y `region: Brittany` conservan los usuarios que cumplen ambos.

El idioma por sí solo mantiene todos los periodos, pero el flujo de usuarios abarca entonces como máximo los últimos 90 días. Un informe filtrado por identidad o atributo se calcula a partir de las visitas, que se conservan 91 días:

- Los periodos de más de 90 días no están disponibles.
- `/fr/pricing` cuenta como `/pricing`, y una página recargada varias veces seguidas cuenta una vez, así que las páginas vistas pueden ser menos que sin filtro.
- Las señales no muestran los experimentos que las contaron.

### Embudos

Un embudo es una lista ordenada de pasos, como página de inicio, precios, registro, compra. Abre la [sección Embudos](https://studio.intlayer.org/analytics#funnels), que muestra todos tus embudos en una cuadrícula. Haz clic en **Crear** para añadir uno.

- Busca un embudo por su nombre, o por una página o un objetivo de sus pasos. En los filtros, **Señales** y **Páginas** conservan los embudos que usan los elementos seleccionados.
- Arrastra una tarjeta por su tirador para organizar la cuadrícula, o enfoca el tirador y pulsa las flechas del teclado. El orden se guarda en tu navegador.
- Haz clic en **Ampliar** en una tarjeta para ver los detalles, o cambia a la lista para mostrar cada embudo a todo el ancho.

Un embudo abierto alterna entre **Resultados** y **Editar**. Cambia su nombre en **Editar**. Un embudo sin nombre toma el de su primer y su último paso, como `/pricing → signup`.

En **Editar**, construye los pasos:

- Arrastra una página o un objetivo entre dos pasos para insertarlo, o haz clic en él para añadirlo al final.
- Suéltalo sobre un paso para aceptar cualquiera de los dos. Úsalo para rutas traducidas, como `/pricing` o `/tarifs`.
- Arrastra un paso para reordenarlo, o enfoca su control y pulsa las flechas arriba y abajo.
- Escribe una ruta con `*` en el campo de búsqueda para abarcar varias páginas, como `/blog/*`.

**Resultados** dibuja el embudo: se estrecha a medida que se pierden visitas. Debajo de cada paso puedes ver cuántas se perdieron, adónde fueron después y el tiempo mediano hasta el paso siguiente. Despliega **Comparar** para clasificar cada locale, país o atributo de tus [usuarios con sesión iniciada](#usuarios-con-sesion-iniciada), y ver los pasos en los que alguno queda claramente por debajo del resto.

Cómo se cuentan las visitas:

- Una visita es una pestaña del navegador. Los visitantes pueden abrir otras páginas entre dos pasos.
- Los prefijos de locale se ignoran: `/fr/pricing` cuenta como `/pricing`.
- Los periodos son de 7, 30 o 90 días. No se incluyen las visitas anteriores al lanzamiento de los embudos.

Los miembros del proyecto pueden guardar embudos. Los reviewers pueden construir uno y explorarlo, pero no guardarlo.

### Eliminar los datos

Los administradores del proyecto pueden eliminar los datos recopilados en [/analytics#danger-zone](https://studio.intlayer.org/analytics#danger-zone), por ejemplo para quitar las visitas de un periodo de prueba:

- **Eliminar los datos de audiencia**: páginas vistas, visitantes, ubicaciones y navegación. Los embudos vuelven a empezar desde cero.
- **Eliminar los datos de las señales**: los objetivos enviados con `track()`.
- **Eliminar los datos de exposición del contenido**: cuántas veces se mostró cada contenido.
- **Eliminar los resultados de todos los experimentos**: participantes y conversiones de las pruebas A/B.
- **Eliminar todos los datos de analítica**: todo lo anterior.

La eliminación abarca todos los entornos del proyecto y no se puede deshacer. Se conservan tus embudos guardados, tus experimentos y tu contenido, y las nuevas visitas se siguen registrando.

## Preguntas frecuentes

<FAQ>

<Question title="¿Por qué Intlayer Analytics no muestra datos en localhost?">

Los eventos solo se registran cuando proceden del dominio de `auth.applicationURL`, de uno de sus subdominios o de [otro dominio del proyecto](#sitios-en-varios-dominios). Intlayer ignora los eventos de `localhost`, los de despliegues de preview en otro dominio y las peticiones sin cabecera `Origin`. Para un dominio de staging, crea un entorno y envía su URL con `npx intlayer config push --env staging`. Para comprobar un sitio público, usa la prueba de configuración en Studio o en la extensión de navegador de Intlayer.

</Question>

<Question title="¿Cómo veo qué idiomas usan los visitantes de mi aplicación React o Next.js?">

Instala `@intlayer/analytics`, define `auth.clientId` y mantén montado tu `IntlayerProvider`. Cada vista de página registra el idioma que sirvió tu aplicación, en la primera carga, al cambiar de ruta y al cambiar de idioma. Abre la página Analytics en Intlayer Studio y después la pestaña **Locales** para ordenar tu audiencia por idioma. **Location** es una pestaña aparte, así puedes comparar el idioma servido con el país del visitante.

</Question>

<Question title="¿Puedo saber qué traducciones se muestran a los usuarios sin añadir código de eventos?">

Sí. Cuando `useIntlayer` resuelve contenido para mostrarlo, el intérprete envía un evento `content_exposure` con la clave del diccionario, la ruta de la clave y el idioma. Añade la variante cuando el contenido pertenece a un experimento. Cada nodo cuenta una vez por vista de página, así que los re-renders no inflan las cifras. Solo escribes llamadas a `track()` para objetivos como un registro o una compra.

</Question>

</FAQ>

## Enlaces útiles

- [Diccionarios Dinámicos - Colecciones y Variantes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dynamic_dictionaries/index.md)
- [Intlayer Studio - SDK de Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)
- [Editor Visual de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)
- [Referencia de Configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md)
- [Guía de Autoalojamiento](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/self_hosting.md)
