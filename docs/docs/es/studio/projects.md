---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Gestionar proyectos de Intlayer Studio: entornos, Git y ajustes"
description: "Crea un proyecto de Intlayer Studio, cambia sus idiomas y URL, añade entornos, conecta un repositorio Git, configura la IA y elimina el proyecto."
keywords:
  - Proyecto
  - Entornos
  - Repositorio Git
  - Configuración
  - Webhooks
  - Auto-fill
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - projects
author: aymericzip
---

# Gestionar proyectos en Intlayer Studio

Un proyecto contiene el contenido, las claves de acceso y la configuración de una aplicación.

Un proyecto por aplicación mantiene separadas las analíticas, los feature flags y las claves de acceso. Los proyectos pueden [compartir diccionarios](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/content_file.md#projectids-string).

**Dónde:** [https://studio.intlayer.org/projects](https://studio.intlayer.org/projects). Muestra los ajustes del proyecto seleccionado, con sus secciones en la barra lateral, o la lista de proyectos si no hay ninguno seleccionado. Haz clic en **Volver a todos los proyectos** en la barra lateral para volver a la lista.

## Tabla de contenidos

<TOC/>

## Encontrar un proyecto

Busca en la lista por nombre y haz clic en un proyecto para abrirlo. Para cambiar desde otra página, abre el menú de proyectos en la barra superior.

El logotipo junto a un nombre es el framework del proyecto. Para TanStack Start, es la biblioteca de interfaz: React o Solid. Studio lo detecta, y hace la captura de pantalla del proyecto, cuando se define o cambia la URL de la aplicación. [`npx intlayer config push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/configuration.md) lo lee en cambio de tu `package.json`. Hasta entonces, Studio muestra la primera letra del nombre.

## Crear un proyecto

Haz clic en **Crear un proyecto** en la lista, o abre el menú de proyectos en la barra superior y haz clic en **Crear un nuevo proyecto**. Después, elige:

- **Importar un repositorio Git**: Studio encuentra tu `intlayer.config` y crea el proyecto a partir de él.
- **Empezar con un proyecto vacío**: introduce un nombre.

Un nombre con formato de repositorio se convierte en uno legible: `intlayer-vite-react-template` crea **Intlayer Vite React Template**. Para renombrar el proyecto, abre [/projects#general](https://studio.intlayer.org/projects#general).

El número de proyectos depende de tu [plan](https://studio.intlayer.org/pricing). A continuación, [crea una clave de acceso](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/access_keys.md) para conectar tu aplicación.

## Cambiar la configuración

**Dónde:** [/projects#configuration](https://studio.intlayer.org/projects#configuration)

Esta sección contiene los idiomas, las URL de la aplicación y los ajustes de IA del proyecto. Para actualizarlos:

- Envíalos desde tu código con [`npx intlayer config push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/configuration.md).
- Como administrador del proyecto, usa los botones de la sección: **Editar configuración**, **Subir archivo de configuración** o **Importar desde repositorio**. Aparecen cuando el proyecto ya tiene una configuración.

<StudioView page="projects#configuration" highlight="locales" />

El [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/content.md#editar-el-contenido-en-tu-sitio) necesita la URL de la aplicación.

## Usar entornos

**Dónde:** [/projects#general](https://studio.intlayer.org/projects#general), en **Entornos**

Cada entorno tiene su propio contenido. `production` siempre existe y no se puede eliminar. Solo los administradores del proyecto pueden crear, migrar o eliminar un entorno.

- **Crear**: haz clic en **Agregar entorno**, introduce un nombre como `staging` y haz clic en **Crear**.
- **Cambiar**: selecciónalo en la lista, o usa el menú de entornos de la barra superior.
- **Definir su URL**: haz clic en el icono del lápiz e introduce dónde se ejecuta la aplicación, por ejemplo `https://my-app-staging.vercel.app`. Las analíticas, el editor visual y las peticiones del navegador que usan la clave pública funcionan entonces en ese dominio. Sin URL, el entorno usa la del proyecto.
- **Copiar contenido**: haz clic en **Migrar**, elige el origen y el destino, y qué copiar. **Rellenar solo los faltantes** conserva el contenido existente del destino, **Sobrescribir todo** lo reemplaza.
- **Eliminar**: haz clic en el icono de la papelera y mantén pulsado el botón para confirmar. El contenido y los ajustes del entorno se pierden.

En la CLI, `--env staging` carga `.env.staging`:

```bash
npx intlayer dictionary push --env staging
```

`npx intlayer config push --env staging` guarda la configuración en el entorno, incluida `auth.applicationURL`. Los ajustes del proyecto no cambian.

<StudioView page="projects#general" highlight="environments" />

## Configurar la IA y el auto-fill

**Dónde:** [/projects#ai](https://studio.intlayer.org/projects#ai)

- **Usar OpenRouter**: ejecuta las funciones de IA con tu propia clave y modelo de OpenRouter. Dejan de consumir los créditos de IA de tu plan.
- **Auto-completar al publicar**: traduce automáticamente el contenido faltante cuando cambia un diccionario.

<StudioView page="projects#ai" highlight="auto-fill" />

Consulta [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/autoFill.md) para traducir desde tu codebase.

## Conectar un repositorio Git

**Dónde:** [/projects#repository](https://studio.intlayer.org/projects#repository)

Studio es compatible con GitHub, GitLab (también autoalojado), Bitbucket, Codeberg y Gitee. Haz clic en un proveedor: si tu cuenta aún no está conectada, su página de autorización se abre de inmediato. Después selecciona el repositorio. Si contiene un único archivo de configuración de Intlayer, Studio lo usa sin preguntar.

Tras la conexión, un cuadro de diálogo sugiere crear una [clave de acceso](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/access_keys.md) si el proyecto no tiene ninguna.

También puedes:

- **Cambiar la rama**: edita **Rama** en el repositorio conectado y haz clic en **Guardar**. La rama debe contener el archivo de configuración.
- **Hacer commit de los cambios de Studio en el repositorio**: cuando se edita en Studio un diccionario con la ubicación `hybrid`, su archivo `.content` se actualiza y se incluye en un commit.
- **Usar el código de los componentes como contexto de traducción**: cuando Studio traduce un diccionario extraído por el [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compiler.md), la IA recibe el código fuente del componente desde el repositorio, así que sabe dónde se muestra cada texto. Las clases CSS se eliminan y los secretos detectados se ocultan. Activado por defecto.
- **Configurar CI**: comprueba si el repositorio tiene un workflow de CI y añade uno que compila tu aplicación cuando cambia el contenido.
- **Agregar webhook**: llama a Vercel, Netlify o tu propio pipeline cuando cambia el contenido.

<StudioView page="projects#repository" highlight="provider" />

Consulta [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/CI_CD.md).

## Seguir el uso de un proyecto

**Dónde:** [/projects#usage](https://studio.intlayer.org/projects#usage)

- **Uso de IA**: créditos, tokens y peticiones de los últimos 7, 30 o 90 días, día a día. Las llamadas con tu propia clave de IA cuentan en los tokens, no en los créditos.
- **Funciones**, **Modelos** y **Claves de acceso** desglosan este uso. Los miembros solo ven las claves de acceso que han creado.
- **Miembros** muestra el uso de cada miembro, solo a los administradores.
- **Almacenamiento**: tamaño de las tablas de la base de datos y de los recursos del proyecto, y lo que queda en el plan de la organización. Una instancia autoalojada no tiene límite de almacenamiento, así que se oculta.

Los administradores de la organización pueden cambiar de **Proyecto** a **Organización** para ver todos los proyectos juntos.

<StudioView page="projects#usage" />

## Eliminar un proyecto

> [!WARNING]
> Esta acción no se puede deshacer. Se elimina todo lo que contiene el proyecto, en todos los entornos: diccionarios, etiquetas, recursos y sus archivos, tablas de base de datos, feature flags, experimentos, analíticas, claves de acceso y ajustes.

Solo los administradores del proyecto ven esta sección.

1. Abre [/projects#danger-zone](https://studio.intlayer.org/projects#danger-zone) y haz clic en **Eliminar el proyecto**.
2. Revisa la lista de lo que se elimina con el proyecto.
3. Escribe el nombre del proyecto, o cópialo con el botón y pégalo.
4. Mantén pulsado **Eliminar** para confirmar.

Un diccionario compartido con otros proyectos se conserva. Solo se quita de este. Las cuentas de los miembros del proyecto también se conservan.

<StudioView page="projects#danger-zone" highlight="delete" />

## Enlaces útiles

- [Dónde encontrar todo en Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/navigation.md)
- [Claves de acceso](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/access_keys.md)
- [Miembros y roles](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/members.md)
- [Referencia de configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md)
