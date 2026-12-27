---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Migrar de ngx-translate a Intlayer"
description: "Migra una aplicación Angular de ngx-translate a Intlayer paso a paso. Mantén funcionando el pipe translate, la directiva translate y TranslateService con el compat adapter @intlayer/ngx-translate."
keywords:
  - ngx-translate
  - "@ngx-translate/core"
  - intlayer
  - migration
  - internationalization
  - i18n
  - Angular
slugs:
  - doc
  - migration
  - ngx-translate
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Leer los archivos de mensajes con una regla de contenido en lugar del plugin `syncJSON` / `syncPO`"
  - version: 9.12.0
    date: 2026-12-11
    changes: "Sustituir el builder personalizado de esbuild por los builders de angular-intlayer"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Migrar de ngx-translate a Intlayer

## ¿Por qué migrar de ngx-translate a Intlayer?

<AccordionGroup>
<Accordion header="Sin loader HTTP">

ngx-translate descarga los archivos de locale en runtime mediante `TranslateHttpLoader`, lo que retrasa el primer render. Intlayer compila los diccionarios en el build, así que las traducciones están disponibles de inmediato.

</Accordion>
<Accordion header="Mantenibilidad">

Con `useIntlayer`, las claves están **tipadas** según tus diccionarios: una clave inválida falla en el build. El pipe y el servicio del compat adapter aceptan claves de tipo string simple. El contenido puede ubicarse junto a los componentes que lo usan.

</Accordion>
<Accordion header="Agente de IA">

El contenido ubicado junto a los componentes **reduce el contexto necesario** para los LLM. Intlayer incluye una **CLI** para detectar traducciones faltantes, un **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/lsp.md)**, un **[servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/mcp_server.md)** y **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/agent_skills.md)**.

</Accordion>
<Accordion header="Automatización">

Traduce los mensajes faltantes en tu pipeline de CI/CD con el LLM que prefieras, o en segundo plano con l[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md).

</Accordion>
<Accordion header="Escalar con perfiles no técnicos">

Intlayer ofrece un **[editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)** autoalojado e **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)** para que traductores y redactores editen el contenido en tiempo real.

</Accordion>
</AccordionGroup>

> Para entender de dónde vienen estas librerías, lee [la historia del i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/history_of_i18n.md).

## Estrategias de migración

1. **Compat adapter (recomendado para aplicaciones existentes)**: instala `@intlayer/ngx-translate`. Expone la misma API que `@ngx-translate/core` (`provideTranslateService`, `TranslateService`, `TranslatePipe`, `TranslateDirective`) y sirve los mensajes desde los diccionarios de Intlayer. Tus templates no cambian.
2. **Migración completa**: reemplaza gradualmente las llamadas de ngx-translate por `useIntlayer` de `angular-intlayer` y archivos `.content.ts` ubicados junto a tus componentes.

## Tabla de contenidos

<TOC/>

## Migración rápida

<Steps>
<Step number={1} title="Configuración rápida con `intlayer init`">

Ejecuta el comando `init` en la raíz de tu proyecto:

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

Detecta `@ngx-translate/core` y conecta Intlayer detrás, sin cambiar tus componentes:

- instala Intlayer y el adaptador `@intlayer/ngx-translate`
- mueve `@ngx-translate/core` a `devDependencies`, ya que el adaptador ocupa su lugar en el bundle
- crea `intlayer.config.ts` con una [regla de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md) que apunta a tus archivos de mensajes existentes
- apunta los targets `build`, `serve` y `test` de `angular.json` a los builders de Intlayer, con el plugin de ngx-translate
- deja intactos tus rutas, providers y layouts

Con `--interactive`, también puedes añadir herramientas opcionales: traducción con IA, workflows de GitHub Actions, skills para agentes, servidor MCP, extensión de VS Code y Studio.

> Los agentes de IA y los jobs de CI no pueden responder a los prompts: ejecuta `npx intlayer init` sin `--interactive`.

El comando omite lo que ya está configurado, así que puedes volver a ejecutarlo sin riesgo.

- [Referencia del comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/init.md)

Si ejecutaste `init`, los pasos 2 a 4 ya están hechos: revisa los archivos generados y continúa con el paso 5.

</Step>
<Step number={2} title="Instalar los paquetes de Intlayer">

Instala los paquetes de Intlayer y el adaptador de compatibilidad:

```bash packageManager="npm"
npm install intlayer angular-intlayer @intlayer/ngx-translate
```

```bash packageManager="pnpm"
pnpm add intlayer angular-intlayer @intlayer/ngx-translate
```

```bash packageManager="yarn"
yarn add intlayer angular-intlayer @intlayer/ngx-translate
```

```bash packageManager="bun"
bun add intlayer angular-intlayer @intlayer/ngx-translate
```

> Mantén `@ngx-translate/core` instalado: aporta los tipos de TypeScript. `@ngx-translate/http-loader` se puede eliminar.

</Step>
<Step number={3} title="Configurar Intlayer">

Apunta una regla de contenido a tus archivos de traducción existentes. Con un archivo por namespace (`src/i18n/en/home.json`), cada archivo se convierte en un diccionario:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // matches ngx-translate placeholder syntax: {{name}}
      format: "i18next",
      // ./src/i18n/en/home.json → dictionary `home`
      content: ({ key, locale }) => `./src/i18n/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> `'home.title' | translate` se resuelve al campo `title` del diccionario `home`. Si usas un único archivo por locale (`src/assets/i18n/en.json`) con claves anidadas, usa en su lugar ``content: ({ locale }) => `./src/assets/i18n/${locale}.json` `` y `splitKeys: true`: cada clave de primer nivel se convierte en un diccionario.

</Step>
<Step number={4} title="Configurar el plugin de ngx-translate">

El plugin ejecuta el build de Intlayer y resuelve `@ngx-translate/core` hacia `@intlayer/ngx-translate`, sin cambios en tus archivos fuente.

<Tabs>

<Tab label="Builders de Intlayer" value="intlayer-builders">

En `angular.json`, apunta los targets `build`, `serve` y `test` a los builders de Intlayer y carga el plugin de ngx-translate mediante la opción `plugins`:

```diff fileName="angular.json"
  {
    "architect": {
      "build": {
-       "builder": "@angular/build:application",
+       "builder": "angular-intlayer:application",
        "options": {
+         "plugins": ["@intlayer/ngx-translate/esbuild"],
          // ... your existing options
        },
      },
      "serve": {
-       "builder": "@angular/build:dev-server",
+       "builder": "angular-intlayer:dev-server",
      },
      "test": {
-       "builder": "@angular/build:unit-test",
+       "builder": "angular-intlayer:unit-test",
      },
    },
  }
```

</Tab>

<Tab label="Builder de esbuild personalizado" value="custom-esbuild">

¿Ya usas un builder de esbuild personalizado (`@angular-builders/custom-esbuild`, Nx)? Consérvalo y añade el plugin a sus plugins de esbuild:

```typescript fileName="esbuild.plugins.ts"
import { ngxTranslateEsbuildPlugin } from "@intlayer/ngx-translate/esbuild";

export default [ngxTranslateEsbuildPlugin()];
```

Después, indica ese archivo en el target `build` de `angular.json`:

```diff fileName="angular.json"
  {
    "architect": {
      "build": {
-       "builder": "@angular/build:application",
+       "builder": "@angular-builders/custom-esbuild:application",
        "options": {
+         "plugins": ["./esbuild.plugins.ts"],
          // ... your existing options
        },
      },
      "serve": {
-       "builder": "@angular/build:dev-server",
+       "builder": "@angular-builders/custom-esbuild:dev-server",
      },
      "test": {
-       "builder": "@angular/build:unit-test",
+       "builder": "angular-intlayer:unit-test",
      },
    },
  }
```

El builder `angular-intlayer:unit-test` lee los plugins del target `build`, y `ng test --watch=false` termina cuando acaban los tests.

</Tab>

<Tab label="Vite (Analog)" value="vite">

Añade el plugin de Vite junto a `analog()` en `vite.config.ts`:

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import analog from "@analogjs/platform";
+ import { ngxTranslate } from "@intlayer/ngx-translate/plugin";

  export default defineConfig(() => ({
-   plugins: [analog()],
+   plugins: [analog(), ngxTranslate()],
  }));
```

Acepta las mismas opciones que el plugin `intlayer()` de `vite-intlayer`.

</Tab>

</Tabs>

</Step>
<Step number={5} title="Eliminar el loader HTTP">

Mantén `provideTranslateService()`, pero quita la opción `loader`: los mensajes vienen de los diccionarios de Intlayer.

```diff fileName="src/app/app.config.ts"
  import type { ApplicationConfig } from "@angular/core";
  import { provideTranslateService } from "@ngx-translate/core";
- import { provideTranslateHttpLoader } from "@ngx-translate/http-loader";

  export const appConfig: ApplicationConfig = {
    providers: [
      provideTranslateService({
        lang: "en",
        fallbackLang: "en",
-       loader: provideTranslateHttpLoader({ prefix: "/i18n/" }),
      }),
    ],
  };
```

> `TranslateHttpLoader` y `@ngx-translate/http-loader` se pueden eliminar.

</Step>
</Steps>

Tus templates y servicios siguen funcionando sin cambios:

```html fileName="src/app/app.html"
<h1>{{ 'home.title' | translate }}</h1>
<p [translate]="'home.greeting'" [translateParams]="{ name: 'Ada' }"></p>
<h2 translate>home.serviceSection</h2>
```

```typescript fileName="src/app/app.ts"
import { Component, inject } from "@angular/core";
import {
  TranslateDirective,
  TranslatePipe,
  TranslateService,
} from "@ngx-translate/core";

@Component({
  selector: "app-root",
  imports: [TranslateDirective, TranslatePipe],
  templateUrl: "./app.html",
})
export class App {
  private readonly translate = inject(TranslateService);

  readonly message = this.translate.instant("home.title");

  switchTo = (lang: string) => this.translate.use(lang);
}
```

## Migración completa

<Steps>
<Step number={6} title="Renombrado explícito de imports (opcional)" isOptional={true}>

El plugin de esbuild ya gestiona los alias. Para hacer explícita la dependencia:

| Antes                                                           | Después                                                             |
| --------------------------------------------------------------- | ------------------------------------------------------------------- |
| `import { TranslateService } from '@ngx-translate/core'`        | `import { TranslateService } from '@intlayer/ngx-translate'`        |
| `import { TranslatePipe } from '@ngx-translate/core'`           | `import { TranslatePipe } from '@intlayer/ngx-translate'`           |
| `import { provideTranslateService } from '@ngx-translate/core'` | `import { provideTranslateService } from '@intlayer/ngx-translate'` |

</Step>
<Step number={7} title="Mover el contenido a archivos .content.ts" isOptional={true}>

Los nuevos componentes pueden usar contenido nativo de Intlayer, junto a las llamadas de ngx-translate existentes. Registra `provideIntlayer()` de `angular-intlayer` junto a `provideTranslateService()` en `app.config.ts`, y después:

```typescript fileName="src/app/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```typescript fileName="src/app/home.component.ts"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-home",
  template: `<h1>{{ content().title }}</h1>`,
})
export class HomeComponent {
  content = useIntlayer("home");
}
```

</Step>
<Step number={8} title="Activar la traducción con IA" isOptional={true}>

```bash packageManager="npm"
# Test for missing translations (add to CI)
npx intlayer test

# Fill missing translations with AI
npx intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

Las traducciones completadas se escriben de vuelta en tus archivos JSON. Consulta la [documentación de la CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/index.md) para configurar la IA.

</Step>
</Steps>

## Qué puedes eliminar después de la migración

| Archivo / patrón                                         | Por qué ya no es necesario                            |
| -------------------------------------------------------- | ----------------------------------------------------- |
| `TranslateHttpLoader` / loaders personalizados           | Intlayer compila y carga los diccionarios.            |
| `@ngx-translate/http-loader`                             | Ya no se descargan archivos de traducción en runtime. |
| `provideHttpClient()` (si solo se usa para traducciones) | Mismo motivo.                                         |

## Configurar TypeScript

Incluye los tipos generados en tu `tsconfig.json`:

```diff fileName="tsconfig.json"
  {
    "include": [
      // ... your existing paths
+     ".intlayer/**/*.ts",
    ],
  }
```

## Configuración de Git

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## Preguntas frecuentes

<FAQ>

<Question title="¿Por qué mi aplicación Angular sigue mostrando traducciones antiguas después de migrar desde ngx-translate?">

Busca un `loader` que haya quedado en `provideTranslateService()`. Un loader que conserves sigue ejecutándose, y sus traducciones tienen prioridad sobre los diccionarios de Intlayer. Quita la opción `loader` y `TranslateHttpLoader`, para que los archivos que lee tu regla de contenido sean la única fuente.

</Question>

<Question title="¿Tengo que cambiar mi builder de Angular para migrar desde ngx-translate?">

Con los builders estándar de `@angular/build`, sí: cambia a los builders de `angular-intlayer` y pasa `@intlayer/ngx-translate/esbuild` en `plugins`. Un builder de esbuild personalizado puede quedarse, solo le añades el plugin. Analog y otras configuraciones con Vite usan `ngxTranslate()` en su lugar.

</Question>

</FAQ>

## Go Further

- [Compat adapter de ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/ngx-translate.md)
- [Reglas de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md)
- [Intlayer con Angular](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_angular_21.md)
- [Editor visual de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)
