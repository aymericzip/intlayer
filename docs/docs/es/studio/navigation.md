---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 8
title: "Navegación en Intlayer Studio: dónde está cada página y ajuste"
description: "Encuentra la URL de Intlayer Studio para cada tarea: crear una clave de acceso, añadir miembros, gestionar diccionarios, cambiar de plan o eliminar la cuenta."
keywords:
  - Intlayer Studio
  - Navegación
  - Panel
  - Claves de acceso
  - Miembros
  - Diccionarios
  - Ajustes de cuenta
  - CMS
slugs:
  - doc
  - concept
  - studio
  - navigation
author: aymericzip
---

# Navegación en Intlayer Studio

La URL directa de cada tarea en [Intlayer Studio](https://studio.intlayer.org).

¿Autoalojado? Sustituye `https://studio.intlayer.org` por tu URL. Las rutas son las mismas.

## Tabla de contenidos

<TOC/>

## Antes de empezar: organización, proyecto, entorno

Studio tiene tres niveles:

- Una **organización** contiene los miembros, el plan y los proyectos.
- Un **proyecto** contiene el contenido, las claves de acceso y la configuración de una aplicación.
- Un **entorno** (`production`, `staging`…) contiene su propia versión del contenido de un proyecto.

Las URL de Studio no contienen el nombre del proyecto. **Cada página muestra la organización, el proyecto y el entorno seleccionados en la barra superior**: si un enlace abre un contenido equivocado, compruébalos primero.

<StudioView page="overview" highlight="projects" />

## Encontrar una página por tarea

### Cuenta

| Quiero…                                | Ir a                                                                            |
| -------------------------------------- | ------------------------------------------------------------------------------- |
| Iniciar sesión                         | [/auth/login](https://studio.intlayer.org/auth/login)                           |
| Crear una cuenta                       | [/auth/register](https://studio.intlayer.org/auth/register)                     |
| Restablecer una contraseña olvidada    | [/auth/password/ask-reset](https://studio.intlayer.org/auth/password/ask-reset) |
| Cambiar mi nombre, avatar o contraseña | [/profile](https://studio.intlayer.org/profile)                                 |
| Activar la 2FA o añadir una passkey    | [/profile](https://studio.intlayer.org/profile)                                 |
| Conectar GitHub, GitLab o Google       | [/profile](https://studio.intlayer.org/profile), **Cuentas conectadas**         |
| Eliminar mi cuenta                     | [/profile](https://studio.intlayer.org/profile), **Eliminar cuenta** al final   |

Consulta [Gestiona tu cuenta](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/account.md).

### Proyecto

| Quiero…                                          | Ir a                                                                          |
| ------------------------------------------------ | ----------------------------------------------------------------------------- |
| Crear, abrir o renombrar un proyecto             | [/projects](https://studio.intlayer.org/projects)                             |
| Crear, actualizar o eliminar una clave de acceso | [/projects#access-keys](https://studio.intlayer.org/projects#access-keys)     |
| Añadir un miembro al proyecto, limitar su acceso | [/projects#members](https://studio.intlayer.org/projects#members)             |
| Cambiar los idiomas o la URL de la aplicación    | [/projects#configuration](https://studio.intlayer.org/projects#configuration) |
| Crear, migrar o eliminar un entorno              | [/projects#general](https://studio.intlayer.org/projects#general)             |
| Usar mi clave de IA, activar el auto-fill        | [/projects#ai](https://studio.intlayer.org/projects#ai)                       |
| Conectar un repositorio Git, CI o webhooks       | [/projects#repository](https://studio.intlayer.org/projects#repository)       |
| Ver el uso de IA por día y el almacenamiento     | [/projects#usage](https://studio.intlayer.org/projects#usage)                 |
| Eliminar un proyecto                             | [/projects#danger-zone](https://studio.intlayer.org/projects#danger-zone)     |

Consulta [Gestionar proyectos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/projects.md) y [Claves de acceso](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/access_keys.md).

### Organización

| Quiero…                                       | Ir a                                                                              |
| --------------------------------------------- | --------------------------------------------------------------------------------- |
| Renombrar la organización                     | [/organization#general](https://studio.intlayer.org/organization#general)         |
| Invitar o eliminar un miembro, cambiar un rol | [/organization#members](https://studio.intlayer.org/organization#members)         |
| Cambiar de plan, ver facturas                 | [/organization#plan](https://studio.intlayer.org/organization#plan)               |
| Ver los créditos de IA y el almacenamiento    | [/organization#plan](https://studio.intlayer.org/organization#plan)               |
| Configurar SSO                                | [/organization#security](https://studio.intlayer.org/organization#security)       |
| Enviar correos desde mi propio proveedor      | [/organization#email](https://studio.intlayer.org/organization#email)             |
| Eliminar la organización                      | [/organization#danger-zone](https://studio.intlayer.org/organization#danger-zone) |

Consulta [Miembros y roles](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/members.md) y [Gestiona tu organización](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/organization.md).

### Contenido

| Quiero…                                      | Ir a                                                    |
| -------------------------------------------- | ------------------------------------------------------- |
| Ver el progreso de las traducciones          | [/](https://studio.intlayer.org), la página **Resumen** |
| Crear, editar o eliminar un diccionario      | [/dictionary](https://studio.intlayer.org/dictionary)   |
| Abrir un diccionario                         | `/dictionary/<dictionary-key>`                          |
| Traducir varios diccionarios en paralelo     | [/translate](https://studio.intlayer.org/translate)     |
| Editar el contenido directamente en mi sitio | [/editor](https://studio.intlayer.org/editor)           |
| Gestionar colecciones                        | [/collection](https://studio.intlayer.org/collection)   |
| Gestionar variantes                          | [/variants](https://studio.intlayer.org/variants)       |
| Dar instrucciones a la IA con etiquetas      | [/tags](https://studio.intlayer.org/tags)               |
| Subir imágenes                               | [/assets](https://studio.intlayer.org/assets)           |
| Explorar tablas y registros                  | [/database](https://studio.intlayer.org/database)       |
| Importar o exportar registros                | `/database/<table>`                                     |
| Leer el esquema de una tabla                 | `/database/<table>/schema`                              |
| Vaciar o eliminar una tabla                  | `/database/<table>/settings`                            |

Consulta [Gestionar contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/content.md) e [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_database.md).

### Publicar y medir

| Quiero…                                  | Ir a                                                                | Guía                                                                                            |
| ---------------------------------------- | ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Activar o desactivar un feature flag     | [/flags](https://studio.intlayer.org/flags)                         | [Feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/feature_flags.md) |
| Ver o iniciar un test A/B                | [/experiments](https://studio.intlayer.org/experiments)             | [Pruebas A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/ab_testing.md)      |
| Crear un test A/B                        | [/experiments/new](https://studio.intlayer.org/experiments/new)     | [Pruebas A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/ab_testing.md)      |
| Ver visitantes, páginas e idiomas        | [/analytics](https://studio.intlayer.org/analytics)                 | [Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/analytics.md)         |
| Ver los objetivos enviados con `track()` | [/analytics#signals](https://studio.intlayer.org/analytics#signals) | [Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/analytics.md)         |
| Analizar el SEO i18n de mi sitio         | [/scanner](https://studio.intlayer.org/scanner)                     |                                                                                                 |
| Editar mi repositorio de GitHub en línea | [/ide](https://studio.intlayer.org/ide)                             |                                                                                                 |

## Moverse por la interfaz

### Barra superior

- **Menús de organización, proyecto y entorno**: cambia entre ellos, o crea una organización o un proyecto. El menú de entornos solo se abre si el proyecto tiene varios.
- **Menú de aplicaciones**: aparece cuando `auth.applicationURL` contiene varias URL. Selecciona la que abren el editor visual, el escáner y el enlace de visita. Analytics mantiene su propio filtro por dominio.
- **Búsqueda** (`Ctrl + K` o `⌘ K`): abre cualquier página, diccionario, tabla o etiqueta, y cambia el tema.
- **Anillo de uso**: créditos de IA y almacenamiento restantes.
- **Asistente de IA**: responde preguntas sobre tu proyecto y puede hacer cambios, que primero apruebas.

El idioma y el tema de Studio están al final de la página.

<StudioView page="assistant" />

### Barra lateral

La barra lateral agrupa las páginas en **Contenido**, **Desarrollo**, **Análisis** y **Ajustes**.

- Haz clic en **Volver a todos los proyectos** para salir del proyecto actual y ver la lista. Desde ahí, **Volver a todas las organizaciones** muestra tus organizaciones.
- Haz clic en tu correo, abajo, para abrir tu perfil, añadir otra cuenta o cerrar sesión.
- Pasa el cursor por una página de diccionario, etiqueta, tabla o editor y abre **Más acciones** para fijarla o renombrarla. Arrastra los elementos para reordenarlos.
- Pulsa `Alt + ←` para colapsar la barra lateral.

<StudioView page="dictionary" />

### Mostrar una sección oculta

Ocultas por defecto:

| Sección                                               | Cómo mostrarla                                                                                                                                                                         |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Base de datos, Variantes, Feature flags, Experimentos | Haz clic en el icono de ajustes en la parte superior de la barra lateral (**Secciones visibles**). **Feature flags** también muestra Experimentos.                                     |
| Colecciones, Etiquetas                                | Se muestran cuando un diccionario las usa. Para mostrarlas antes, abre [/dictionary](https://studio.intlayer.org/dictionary) y después **Columnas** > **Secciones de diccionarios**.   |
| Editor                                                | Se muestra cuando el proyecto tiene una URL de aplicación. Para mostrarlo antes, usa **Secciones visibles**.                                                                           |
| IDE                                                   | Se muestra cuando hay un repositorio de GitHub conectado en [/projects#repository](https://studio.intlayer.org/projects#repository). Para mostrarlo antes, usa **Secciones visibles**. |
| Recursos                                              | Se muestran cuando el proyecto tiene un recurso. Para subir el primero, usa **Secciones visibles**.                                                                                    |
| Escáner                                               | Se muestra cuando la URL de la aplicación del proyecto es pública. Una URL `localhost` no se puede analizar.                                                                           |
| Análisis                                              | Se muestra cuando se recogen visitas con `@intlayer/analytics`. Para mostrarlo antes, usa **Secciones visibles**.                                                                      |

`npx intlayer config push` también muestra Base de datos y Feature flags cuando tu `intlayer.config.ts` declara tablas o flags.

Tu rol también puede ocultar una sección: Base de datos y Feature flags requieren el permiso de lectura correspondiente.

## Preguntas frecuentes

<FAQ>

<Question title="¿Por qué /projects abre los ajustes de un proyecto en lugar de la lista?">

Hay un proyecto seleccionado. Haz clic en **Volver a todos los proyectos** en la parte superior de la barra lateral para ver la lista.

</Question>
<Question title="¿Por qué acabo en la página de proyectos u organización al abrir un enlace?">

La página necesita un proyecto y no hay ninguno seleccionado. Selecciona una organización, después un proyecto, y abre el enlace de nuevo.

</Question>
<Question title="¿Por qué hay un botón desactivado o falta una sección?">

Tu rol no permite la acción. Eliminar un proyecto, por ejemplo, solo se muestra a los administradores del proyecto. Consulta [Miembros y roles](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/members.md).

</Question>

</FAQ>
