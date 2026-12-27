---
createdAt: 2025-05-20
updatedAt: 2026-12-27
priority: 8
title: "Integración CI/CD de Intlayer para traducciones"
description: Aprende cómo integrar Intlayer en tu pipeline CI/CD para la gestión y despliegue automatizado de contenido.
keywords:
  - CI/CD
  - Integración Continua
  - Despliegue Continuo
  - Automatización
  - Internacionalización
  - Documentación
  - Intlayer
slugs:
  - doc
  - concept
  - ci-cd
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historial inicial"
author: aymericzip
---

# Generación Automática de Traducciones en un Pipeline CI/CD

Intlayer permite la generación automática de traducciones para tus archivos de declaración de contenido. Existen múltiples formas de lograr esto dependiendo de tu flujo de trabajo.

## Tabla de contenidos

<TOC/>

## En tu pipeline de CI

`intlayer init ci` escribe dos jobs, que se ejecutan en cada pull request o merge request:

- **fill** traduce con IA el contenido que falta en la pull request y luego lo commitea en la rama.
- **test** falla cuando faltan traducciones en las locales obligatorias.

```bash packageManager="npm"
npx intlayer init ci
```

```bash packageManager="pnpm"
pnpm intlayer init ci
```

```bash packageManager="yarn"
yarn intlayer init ci
```

```bash packageManager="bun"
bunx intlayer init ci
```

En GitHub, la [GitHub App de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/github_app.md) también puede proponer estos archivos en una pull request.

El proveedor se deduce de tu remoto `origin`. Fíjalo con `--provider <github|gitlab|bitbucket|codeberg>`.

| Proveedor                                        | Archivos                                                                       |
| ------------------------------------------------ | ------------------------------------------------------------------------------ |
| GitHub Actions                                   | `.github/workflows/intlayer-fill.yml`, `.github/workflows/intlayer-test.yml`   |
| GitLab CI, incluidas las instancias autoalojadas | `.gitlab/intlayer.gitlab-ci.yml`, incluido desde `.gitlab-ci.yml`              |
| Bitbucket Pipelines                              | `bitbucket-pipelines.yml`                                                      |
| Codeberg (Forgejo Actions)                       | `.forgejo/workflows/intlayer-fill.yml`, `.forgejo/workflows/intlayer-test.yml` |

Un `.gitlab-ci.yml` o `bitbucket-pipelines.yml` existente nunca se modifica: el comando imprime las líneas que hay que añadir.

### Dar al pipeline acceso a la IA

Añade una de estas opciones a los secretos o variables de tu repositorio:

- `AI_API_KEY`: tu propia clave de proveedor de IA. `AI_PROVIDER` y `AI_MODEL` seleccionan el modelo.
- `INTLAYER_CLIENT_ID` e `INTLAYER_CLIENT_SECRET`: tu [clave de acceso de Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/access_keys.md). En GitHub y Codeberg, descomenta además estas líneas en el workflow.

Dónde añadirlas:

- **GitHub**: Settings → Secrets and variables → Actions
- **GitLab**: Settings → CI/CD → Variables. Deja "Protect variable" sin marcar.
- **Bitbucket**: Repository settings → Repository variables
- **Codeberg**: Settings → Actions → Secrets

### Permitir que GitLab suba las traducciones

El job de GitLab necesita permiso para hacer push. Permite las peticiones Git push en Settings → CI/CD → Job token permissions, o añade una variable `INTLAYER_GIT_TOKEN` con un token de acceso de proyecto con el scope `write_repository`.

### El código de los componentes como contexto

El job se ejecuta en un checkout de tu código, así que `intlayer fill` envía a la IA, igual que en local, el código fuente de los componentes extraídos por el [compilador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compiler.md). Editar un componente basta para seleccionar su diccionario. Añade `--no-component-context` al comando para desactivarlo.

> En un monorepo, `--ci` ejecuta cada comando en todos los proyectos Intlayer del repositorio.

> `--git-diff` solo selecciona el contenido modificado desde la rama de destino, definida con `--git-diff-base` (por defecto `origin/main`).

- [documentación CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/index.md)

## Uso de Studio

Con Intlayer, puedes adoptar un flujo de trabajo donde solo se declara un único locale localmente, mientras que todas las traducciones se gestionan de forma remota a través de Studio. Esto permite que el contenido y las traducciones estén completamente desacoplados del código base, ofreciendo más flexibilidad para los editores de contenido y habilitando la recarga en caliente del contenido (no es necesario reconstruir la aplicación para aplicar cambios).

<StudioView page="translate" />

### Configuración de Ejemplo

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.SPANISH, Locales.FRENCH],
    requiredLocales: [Locales.ENGLISH], // Las locales opcionales se gestionarán en remoto
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    // Credenciales de Studio, si usas Studio
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
  ai: {
    applicationContext: "This is a test application", // Ayuda a generar traducciones coherentes
  },
};

export default config;
```

Para aprender más sobre Studio, consulta la [documentación oficial](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)

## Uso de Husky

Puedes integrar la generación de traducciones en tu flujo de trabajo local de Git usando [Husky](https://typicode.github.io/husky/).

### Configuración de Ejemplo

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.SPANISH, Locales.FRENCH],
    requiredLocales: [Locales.ENGLISH], // Las locales opcionales se gestionarán en remoto
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  ai: {
    provider: "openai",
    apiKey: process.env.OPENAI_API_KEY, // Use your own API key

    applicationContext: "This is a test application", // Ayuda a generar traducciones coherentes
  },
};

export default config;
```

```bash fileName=".husky/pre-push"
npx intlayer build                          # Para asegurar que los diccionarios estén actualizados
npx intlayer fill --unpushed --mode complete    # Solo rellena el contenido que falta, no actualiza el existente
```

> Para más información sobre los comandos CLI de Intlayer y su uso, consulta la [documentación CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/index.md).

- [documentación CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/index.md)

> Si tienes múltiples aplicaciones en tu repositorio usando instancias separadas de Intlayer, puedes usar el argumento `--base-dir` de esta manera:

```bash fileName=".husky/pre-push"
# App 1
npx intlayer build --base-dir ./app1
npx intlayer fill --base-dir ./app1 --unpushed --mode complete

# App 2
npx intlayer build --base-dir ./app2
npx intlayer fill --base-dir ./app2 --unpushed --mode complete
```

## Preguntas frecuentes

<FAQ>

<Question title="¿Por qué el check de tests de Intlayer sigue en rojo después de que el job fill haya hecho commit de las traducciones?">

En GitHub Actions, los workflows de fill y de test arrancan a la vez en la pull request, así que el job de test revisa el commit que existía antes de las traducciones. El mensaje de commit del bot contiene `[skip ci]`, por lo que no se lanza ninguna ejecución nueva. Vuelve a ejecutar el job de test cuando fill haya hecho push, o sube otro commit a la rama.

</Question>

<Question title="¿Por qué el workflow de fill de Intlayer no se ejecuta en las pull requests desde forks?">

El workflow de GitHub generado omite los forks a propósito: una pull request desde un fork no tiene acceso a los secretos de tu repositorio y no puede recibir un push del job. El workflow de test no necesita ninguna clave de IA. Para traducir el contenido del colaborador, ejecuta tú `intlayer fill` en una rama del repositorio principal.

</Question>

<Question title="¿El job de CI traduce todo el proyecto en cada pull request?">

No. El comando generado es `intlayer fill --git-diff --mode complete`, comparado con la rama de destino. Selecciona el contenido modificado por la pull request y completa las traducciones que faltan sin reescribir las existentes. Consulta el [comando fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/fill.md) para ver los demás filtros.

</Question>

</FAQ>
