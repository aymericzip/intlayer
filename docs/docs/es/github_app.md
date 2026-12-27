---
createdAt: 2026-12-27
updatedAt: 2026-12-27
priority: 6
title: "GitHub App de Intlayer: automatiza las traducciones en tus pull requests"
description: "Instala la GitHub App de Intlayer para traducir el contenido que falta en tus pull requests, comprobar los locales obligatorios y hacer commit de los cambios de Intlayer Studio en tu repositorio."
keywords:
  - GitHub App
  - GitHub Actions
  - Pull Request
  - Traducción automática
  - CI/CD
  - Intlayer
  - Localización
  - Herramientas de desarrollo
slugs:
  - doc
  - github-app
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Historial inicial"
author: aymericzip
---

# GitHub App: automatiza las traducciones en tus pull requests

La [GitHub App de Intlayer](https://github.com/apps/intlayer-i18n) conecta tu repositorio con Intlayer. Una vez instalada:

- abre una pull request con los workflows que traducen y comprueban tu contenido,
- permite a [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md) hacer commits en los repositorios que elegiste, sin depender de la cuenta de GitHub de un miembro del equipo.

El build de tu código se hace en tus propias GitHub Actions, no en los servidores de Intlayer.

## Configurar la app

<Steps>

<Step number={1} title="Prepara tu repositorio">

Tu rama por defecto necesita un archivo `intlayer.config`. Si aún no lo tienes, ejecuta:

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

También puedes instalar la app primero: abre su pull request cuando el archivo llega a la rama por defecto.

</Step>

<Step number={2} title="Instala la app">

La app se instala desde su página en GitHub. Esta página no es el repositorio del código fuente de Intlayer, y no se añade nada a tu ordenador ni a tus dependencias.

1. Abre la [página de la app de Intlayer](https://github.com/apps/intlayer-i18n) y haz clic en **Install**.
2. Elige tu cuenta u organización.
3. Selecciona **Only select repositories** y, después, los repositorios que usan Intlayer.
4. Haz clic en **Install**.

GitHub da acceso a la app solo a estos repositorios. Después, la app abre una pull request en cada uno que tenga un archivo `intlayer.config`.

En una organización, puede que un propietario tenga que aprobar la instalación.

</Step>

<Step number={3} title="Añade una clave de IA">

El workflow de traducción necesita acceso a una IA. En tu repositorio, abre **Settings → Secrets and variables → Actions** y añade una de estas opciones:

- `AI_API_KEY`: la clave de tu proveedor de IA. Por defecto se usa OpenAI. Para usar otro, cambia `AI_PROVIDER` y `AI_MODEL` en `intlayer-fill.yml`.
- `INTLAYER_CLIENT_ID`, `INTLAYER_CLIENT_SECRET`: tu [clave de acceso de Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/access_keys.md). Descomenta también las líneas correspondientes en `intlayer-fill.yml`.

Sin clave, el paso de traducción se omite y el workflow sigue en verde.

</Step>

<Step number={4} title="Haz merge de la pull request">

La app abre una pull request llamada **ci: add Intlayer workflows**. Revísala y haz merge. Añade:

| Archivo                               | En cada pull request                                                                                                                        |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `.github/workflows/intlayer-fill.yml` | Traduce el contenido que falta y hace commit en la rama                                                                                     |
| `.github/workflows/intlayer-test.yml` | Falla cuando faltan traducciones en un [locale obligatorio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md) |

Los comandos se adaptan a tu gestor de paquetes y a tu monorepo, si tienes uno. Los archivos que ya existen no se modifican.

</Step>

<Step number={5} title="Conecta el repositorio a Studio" isOptional={true}>

Sigue este paso para que Studio haga commit de sus cambios en tu repositorio o lance tu pipeline cuando cambie el contenido.

1. Abre [/projects#repository](https://studio.intlayer.org/projects#repository) y haz clic en **GitHub**.
2. Selecciona el repositorio. Tu cuenta de GitHub necesita acceso de escritura.
3. Activa las opciones que quieras, como **Hacer commit de los cambios de Studio en el repositorio**.

<StudioView page="projects#repository" highlight="provider" />

Si el repositorio ya estaba conectado antes de instalar la app, desconéctalo y vuelve a conectarlo. Studio usará entonces la app en lugar de tu cuenta de GitHub.

</Step>

</Steps>

## Comprobar que funciona

Abre una pull request que añada un texto solo en tu idioma por defecto. **Intlayer Fill** hace commit de las traducciones que faltan en la rama.

## Permisos

| Permiso           | Acceso              | Se usa para                                                                                            |
| ----------------- | ------------------- | ------------------------------------------------------------------------------------------------------ |
| **Contents**      | Lectura y escritura | Encontrar tu configuración y hacer commit del contenido                                                |
| **Pull requests** | Lectura y escritura | Abrir la pull request de configuración y proponer los cambios de Studio cuando una rama está protegida |
| **Workflows**     | Lectura y escritura | Añadir los archivos de workflow                                                                        |
| **Metadata**      | Solo lectura        | Obligatorio en GitHub para todas las apps                                                              |

Para cambiar los repositorios seleccionados o desinstalar la app, abre **Settings → Applications → Installed GitHub Apps** en GitHub. Para una organización, abre **Settings → GitHub Apps** en la organización.

## Preguntas frecuentes

<FAQ>

<Question title="¿Por qué la app no abrió una pull request?">

La app no hace nada cuando:

- la rama por defecto no tiene un archivo `intlayer.config`,
- los dos archivos de workflow ya existen,
- ya abrió esta pull request antes, aunque la hayas cerrado.

En el último caso, añade tú los workflows con `npx intlayer init ci`.

</Question>

<Question title="¿Necesito la app para usar Intlayer en GitHub Actions?">

No. `npx intlayer init ci` escribe los mismos workflows. Consulta [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/CI_CD.md).

</Question>

<Question title="¿Funciona con GitLab, Bitbucket o Codeberg?">

La app es solo para GitHub. Para los demás proveedores, usa `npx intlayer init ci --provider <gitlab|bitbucket|codeberg>`.

</Question>

<Question title="¿Por qué mi pull request sigue esperando sus checks después de las traducciones?">

El commit de **Intlayer Fill** no vuelve a lanzar tus workflows. Si tu rama exige checks, haz push de otro commit a la pull request para ejecutarlos.

</Question>

</FAQ>

## Documentación relacionada

- [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/CI_CD.md)
- [Proyectos de Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/projects.md)
- [Completar las traducciones con la CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/fill.md)
