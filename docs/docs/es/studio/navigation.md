---
createdAt: 2026-12-23
updatedAt: 2026-12-31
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

| Quiero…                                          | Ir a                                                              |
| ------------------------------------------------ | ----------------------------------------------------------------- |
| Ver el progreso de las traducciones              | [/](https://studio.intlayer.org), la página **Resumen**           |
| Crear, editar o eliminar un diccionario          | [/dictionary](https://studio.intlayer.org/dictionary)             |
| Abrir un diccionario                             | `/dictionary/<dictionary-key>`                                    |
| Traducir varios diccionarios en paralelo         | [/translate](https://studio.intlayer.org/translate)               |
| Editar el contenido directamente en mi sitio     | [/editor](https://studio.intlayer.org/editor)                     |
| Gestionar colecciones                            | [/collection](https://studio.intlayer.org/collection)             |
| Gestionar variantes                              | [/variants](https://studio.intlayer.org/variants)                 |
| Dar instrucciones a la IA con etiquetas          | [/tags](https://studio.intlayer.org/tags)                         |
| Definir el glosario que sigue la IA              | [/glossary](https://studio.intlayer.org/glossary)                 |
| Subir imágenes                                   | [/assets](https://studio.intlayer.org/assets)                     |
| Explorar tablas y registros                      | [/database](https://studio.intlayer.org/database)                 |
| Importar o exportar registros                    | `/database/<table>`                                               |
| Importar o exportar cualquier otra lista en JSON | **Importar JSON** y **Exportar JSON** en su barra de herramientas |
| Leer el esquema de una tabla                     | `/database/<table>/schema`                                        |
| Vaciar o eliminar una tabla                      | `/database/<table>/settings`                                      |

Consulta [Gestionar contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/content.md) e [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_database.md).

### Publicar y medir

| Quiero…                                  | Ir a                                                                        | Guía                                                                                                                       |
| ---------------------------------------- | --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Activar o desactivar un feature flag     | [/flags](https://studio.intlayer.org/flags)                                 | [Feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/feature_flags.md)                            |
| Ver o iniciar un test A/B                | [/experiments](https://studio.intlayer.org/experiments)                     | [Pruebas A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/ab_testing.md)                                 |
| Crear un test A/B                        | [/experiments/new](https://studio.intlayer.org/experiments/new)             | [Pruebas A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/ab_testing.md)                                 |
| Ver visitantes, páginas e idiomas        | [/analytics](https://studio.intlayer.org/analytics)                         | [Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/analytics.md)                                    |
| Ver los objetivos enviados con `track()` | [/analytics#signals](https://studio.intlayer.org/analytics#signals)         | [Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/analytics.md)                                    |
| Crear un embudo de conversión            | [/analytics#funnels](https://studio.intlayer.org/analytics#funnels)         | [Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/analytics.md#embudos)                            |
| Eliminar los datos de analytics          | [/analytics#danger-zone](https://studio.intlayer.org/analytics#danger-zone) | [Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/analytics.md#eliminar-los-datos)                 |
| Reiniciar los resultados de un test A/B  | `/experiments/<experiment-key>/setup`                                       | [Pruebas A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/ab_testing.md#cambiar-un-experimento-en-curso) |
| Analizar el SEO i18n de mi sitio         | [/scanner](https://studio.intlayer.org/scanner)                             |                                                                                                                            |
| Editar mi repositorio de GitHub en línea | [/ide](https://studio.intlayer.org/ide)                                     |                                                                                                                            |

## Moverse por la interfaz

### Barra superior

- **Menús de organización, proyecto y entorno**: cambia entre ellos, o crea una organización o un proyecto. El menú de entornos solo se abre si el proyecto tiene varios.
- **Menú de aplicaciones**: aparece cuando `auth.applicationURL` contiene varias URL. Selecciona la que abren el editor visual, el escáner y el enlace de visita. Analytics mantiene su propio filtro por dominio.
- **Búsqueda** (`Ctrl + K` o `⌘ K`): abre cualquier página, diccionario, tabla o etiqueta, y cambia el tema.
- **Anillo de uso**: créditos de IA y almacenamiento restantes.
- **Asistente de IA**: responde preguntas sobre tu proyecto y puede hacer cambios, que primero apruebas.

Haz clic en el icono de información junto al título de una página (**Acerca de esta página**) para ver para qué sirve y abrir su guía.

El idioma y el tema de Studio están al final de la página.

<StudioView page="assistant" />

### Barra lateral

La barra lateral agrupa las páginas en **Contenido**, **Desarrollo**, **Análisis** y **Ajustes**.

- Haz clic en **Volver a todos los proyectos** para salir del proyecto actual y ver la lista. Desde ahí, **Volver a todas las organizaciones** muestra tus organizaciones.
- Haz clic en tu correo, abajo, para abrir tu perfil, añadir otra cuenta o cerrar sesión.
- Pasa el cursor por una página de diccionario, etiqueta, tabla o editor y abre **Más acciones** para fijarla o renombrarla. Arrastra los elementos para reordenarlos.
- Abre un diccionario, una etiqueta, una tabla o un registro y haz clic en el icono de chincheta (**Fijar en la barra lateral**) para mantenerlo en la barra lateral.
- Pulsa `Alt + ←` para colapsar la barra lateral.

<StudioView page="dictionary" />

### Mostrar una sección oculta

Ocultas por defecto:

| Sección                                            | Cómo mostrarla                                                                                                                                                                         |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Base de datos, Variantes, Feature flags, Tests A/B | Se muestran cuando tu configuración enviada con push las declara. Para mostrarlas antes, haz clic en el icono de ajustes (**Secciones visibles**).                                     |
| Colecciones, Etiquetas                             | Se muestran cuando un diccionario las usa. Para mostrarlas antes, usa **Secciones visibles**.                                                                                          |
| Glosario                                           | Siempre oculto al principio. Para mostrarlo, usa **Secciones visibles**.                                                                                                               |
| Editor                                             | Se muestra cuando `editor.enabled` es `true` en tu configuración enviada con push. Para mostrarlo antes, usa **Secciones visibles**.                                                   |
| IDE                                                | Se muestra cuando hay un repositorio de GitHub conectado en [/projects#repository](https://studio.intlayer.org/projects#repository). Para mostrarlo antes, usa **Secciones visibles**. |
| Recursos                                           | Se muestran cuando el proyecto tiene un recurso. Para subir el primero, usa **Secciones visibles**.                                                                                    |
| Escáner                                            | Se muestra cuando la URL de la aplicación del proyecto es pública. Una URL `localhost` no se puede analizar.                                                                           |
| Análisis                                           | Se muestra cuando `@intlayer/analytics` está activado en tu configuración enviada con push, o cuando se recogen visitas. Para mostrarlo antes, usa **Secciones visibles**.             |

**Diccionarios** y **Traducir** se muestran por defecto. Para ocultar una de estas secciones, desmárcala en **Secciones visibles**.

Ejecuta `npx intlayer config push` para actualizar estos valores por defecto desde tu `intlayer.config.ts`. Puedes seguir marcando o desmarcando cualquier sección en **Secciones visibles**: tu navegador recuerda tus elecciones hasta que un push cambie los valores por defecto.

Tu rol también puede ocultar una sección: Base de datos, Feature flags y Tests A/B requieren el permiso de lectura correspondiente.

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
