---
createdAt: 2026-12-23
updatedAt: 2026-12-31
priority: 6
title: "Gestionar contenido en Intlayer Studio: diccionarios y traducciones"
description: "Crea, edita, traduce, fusiona y elimina diccionarios en Intlayer Studio, edita contenido en tu sitio y organízalo con etiquetas, colecciones y variantes."
keywords:
  - Diccionarios
  - Traducciones
  - Gestión de contenido
  - Editor visual
  - Etiquetas
  - Colecciones
  - Variantes
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - content
author: aymericzip
---

# Gestionar contenido en Intlayer Studio

El contenido vive en diccionarios. Edítalos desde una lista, tradúcelos en paralelo o edítalos directamente en tu sitio.

| Página                                                | Úsala para                                         |
| ----------------------------------------------------- | -------------------------------------------------- |
| [/](https://studio.intlayer.org)                      | Ver el progreso de las traducciones y lo que falta |
| [/dictionary](https://studio.intlayer.org/dictionary) | Buscar, crear, editar y eliminar diccionarios      |
| [/translate](https://studio.intlayer.org/translate)   | Traducir varios diccionarios en una misma página   |
| [/editor](https://studio.intlayer.org/editor)         | Editar el contenido en tu sitio en ejecución       |

Las cuatro usan el entorno seleccionado en la barra superior. Compruébalo antes de editar.

> Los miembros del proyecto pueden crear y editar diccionarios, pero solo los administradores pueden eliminarlos. Los revisores editan las traducciones, no el idioma de origen. Consulta [Miembros y roles](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/members.md#roles-de-proyecto).

## Tabla de contenidos

<TOC/>

## Añadir diccionarios

- **Desde tu código**: ejecuta [`npx intlayer dictionary push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/push.md).
- **Desde Studio**: abre [/dictionary](https://studio.intlayer.org/dictionary), haz clic en **Crear** e introduce una clave. Tu aplicación lee el diccionario por esa clave.

<StudioView page="dictionary" highlight="create" />

## Reordenar las columnas de una lista

Arrastra el encabezado de una columna a la izquierda o a la derecha, o arrastra una línea del menú **Columnas** cuando la lista lo tiene. Con el teclado, pon el foco en el encabezado y pulsa `Alt + Shift + ←` o `→`. Tu navegador recuerda el orden de cada lista.

## Importar y exportar una lista

Haz clic en **Exportar JSON** en la barra de herramientas de una lista para descargar sus elementos. Elige qué contiene el archivo:

| Opción                             | Elementos exportados                                                                    |
| ---------------------------------- | --------------------------------------------------------------------------------------- |
| **Todos los datos**                | Todos los elementos, de todas las páginas de la lista                                   |
| **Filtros de la página**           | Los elementos que coinciden con la búsqueda y los filtros. Aparece cuando se usa alguno |
| **Selección**                      | Las filas marcadas. Aparece cuando hay al menos una fila marcada                        |
| **Limitar el número de elementos** | Como máximo, el número que introduzcas                                                  |

**Importar JSON** lee un archivo exportado desde la misma página. Comprueba el número de elementos y haz clic en **Importar**. Los elementos que ya existen se actualizan, los demás se añaden y no se elimina nada. Al final, la ventana muestra los elementos que no se pudieron importar.

| Lista                                | Un elemento se actualiza si coincide                      | Permiso necesario para importar         |
| ------------------------------------ | --------------------------------------------------------- | --------------------------------------- |
| Diccionarios, colecciones, variantes | El ID, o la clave, el item y la variante                  | Editar contenido, sin límite de idiomas |
| Etiquetas                            | La clave                                                  | Editar etiquetas                        |
| Glosario                             | El término. Los términos de la configuración se conservan | Editar el glosario                      |
| Funnels                              | El nombre                                                 | Editar analytics                        |
| Registros de una tabla               | El ID                                                     | Editar registros                        |

Las tablas, los assets, los feature flags y los experimentos se pueden exportar, pero no importar. La exportación de los assets contiene sus datos, no los archivos de imagen.

## Editar un diccionario

Haz clic en un diccionario de [la lista](https://studio.intlayer.org/dictionary), o abre `/dictionary/<dictionary-key>`. La página tiene estas pestañas:

- **Contenido**: los campos y sus traducciones.
- **Detalles**: título, descripción, etiquetas, ubicación y tipo.
- **Metadatos**: datos adicionales, como un slug o una fecha.

Edita los campos y haz clic en **Guardar cambios**. Pasa el cursor por el botón para revisar cada cambio antes de guardar. **Descartar cambios** vuelve a la versión guardada.

Tu sitio muestra el nuevo contenido en el siguiente build, o de inmediato con [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/live-sync.md).

## Traducir contenido

- **Un diccionario**: en la pestaña **Contenido**, filtra por **Faltantes** y escribe las traducciones, o usa los botones de IA para rellenar una fila o una columna. Revisa los valores generados por la IA antes de guardar.
- **Varios diccionarios**: abre [/translate](https://studio.intlayer.org/translate), edita y haz clic en **Guardar todo**.
- **Automáticamente**: activa el [auto-fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/projects.md#configurar-la-ia-y-el-auto-fill). Entonces aparece el botón **Estado de la traducción** en la barra superior y muestra los trabajos en curso.

La traducción con IA consume los [créditos de IA](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/organization.md#seguir-los-creditos-de-ia-y-el-almacenamiento) de tu organización, salvo que el proyecto tenga su propia clave de IA.

<StudioView page="translate" />

## Definir el glosario

Abre [/glossary](https://studio.intlayer.org/glossary) para elegir cómo traduce la IA los nombres de tus productos y tus términos clave. La página está oculta en la barra lateral hasta que marques **Glosario** en **Secciones visibles**.

Haz clic en **Añadir un término** e introduce su traducción en cada idioma. Marca **No traducir** para un término que deba quedar igual, como una marca. **Significado** ayuda a la IA cuando una palabra tiene varios significados.

| Origen            | Dónde editarlo                                                                                                                                                                                                                          |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Studio**        | En esta página                                                                                                                                                                                                                          |
| **Configuración** | En [`ai.glossary`](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md#configuracion-de-ia-(ai-configuration)>) de `intlayer.config.ts`; después ejecuta `npx intlayer config push`. Solo lectura en Studio |

Si ambos declaran el mismo término, prevalece la configuración.

- Los **administradores** añaden, editan y eliminan términos.
- Los **miembros** añaden y editan términos. Un miembro limitado a algunos idiomas tiene en ellos los permisos de un revisor.
- Los **revisores** editan las traducciones de sus idiomas, excepto el idioma de origen. También pueden añadir un término para esos idiomas.

> Los términos añadidos en Studio se aplican a las traducciones que hace Intlayer: el auto-fill e `intlayer fill` con tu cuenta de Intlayer. Si ejecutas `fill` con `@intlayer/ai` y tu propia clave, solo se aplica el glosario de tu configuración.

Un término nuevo no cambia las traducciones existentes.

## Editar el contenido en tu sitio

Abre [/editor](https://studio.intlayer.org/editor). Studio muestra tu aplicación: mantén pulsado un texto, o haz `Ctrl`/`⌘` + clic sobre él, para editar su diccionario.

La página necesita la URL de la aplicación en la [configuración del proyecto](https://studio.intlayer.org/projects#configuration), y el paquete `@intlayer/editor` en tu aplicación. Consulta la [guía de configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md#instalar-los-paquetes-del-editor-y-de-analytics).

<StudioView page="editor" />

## Eliminar diccionarios

- **Uno**: ábrelo y haz clic en **Eliminar diccionario**, después mantén pulsado el botón para confirmar.
- **Varios**: márcalos en [la lista](https://studio.intlayer.org/dictionary), haz clic en **Eliminar** y mantén pulsado el botón para confirmar.

Eliminar un diccionario en Studio no elimina el archivo `.content` de tu código.

## Fusionar duplicados

Si dos diccionarios comparten la misma clave, aparece un botón **Fusionar** encima de [la lista](https://studio.intlayer.org/dictionary). Elige cuál conservar: sus valores prevalecen y el otro se elimina.

## Organizar con etiquetas, colecciones y variantes

| Página                                                | Úsala para                                                                                                                                                                       |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [/tags](https://studio.intlayer.org/tags)             | Agrupar diccionarios y dar instrucciones a la IA, como un tono                                                                                                                   |
| [/collection](https://studio.intlayer.org/collection) | Gestionar listas de elementos que comparten una clave. Consulta [Colecciones](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dynamic_dictionaries/collections.md) |
| [/variants](https://studio.intlayer.org/variants)     | Gestionar varias versiones del mismo contenido. Consulta [Variantes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dynamic_dictionaries/variants.md)             |

Estas páginas pueden estar ocultas en la barra lateral. Consulta [Mostrar una sección oculta](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/navigation.md#mostrar-una-seccion-oculta).

## Subir imágenes

Abre [/assets](https://studio.intlayer.org/assets), haz clic en **Subir imagen** y después en **Copiar URL** para usar la imagen en tu contenido.

Usa la barra de búsqueda para encontrar una imagen por su nombre, y **Modo de visualización** para alternar entre cuadrícula y lista.

### Mostrar una imagen distinta por idioma

En un proyecto multilingüe, **Idiomas** se abre después de cada subida. Para una imagen existente, haz clic en el icono **Idiomas** de su tarjeta. Haz clic en **Añadir imagen** junto a un idioma para definir su imagen.

Haz clic en **Ver más grande** en una imagen para recorrer sus versiones: primero la imagen predeterminada y después cada idioma, que puedes reemplazar o quitar desde ahí.

La URL que usas en tu contenido no cambia. La imagen se elige en este orden:

1. El parámetro de búsqueda `locale`: `https://…/image.png?locale=fr`
2. La cookie `INTLAYER_LOCALE` del visitante
3. La imagen predeterminada

`fr-CA` usa la imagen de `fr` si no tiene una propia. Si la URL ya estaba en uso antes de que añadieras un idioma, las cachés pueden servir la imagen anterior durante un máximo de una hora.

> Un navegador solo envía la cookie al dominio para el que se definió. Si tu sitio y la API de Intlayer están en dominios distintos (siempre ocurre con la versión alojada), añade `?locale=` a la URL.

## Preguntas frecuentes

<FAQ>

<Question title="¿Por qué mi diccionario no está en la lista?">

Comprueba el proyecto y el entorno en la barra superior, y después los filtros de la lista. Si el diccionario solo existe en tu código, haz push primero.

</Question>
<Question title="¿Por qué no puedo editar o guardar un diccionario?">

Crear y editar diccionarios requiere el rol **Administrador** o **Miembro** en el proyecto. Los revisores solo pueden editar las traducciones, no el idioma de origen, y un miembro limitado a algunos idiomas solo edita estos. Además, algunos campos son de solo lectura porque vienen de tu código.

</Question>
<Question title="¿Debo usar un diccionario o una tabla de base de datos?">

Usa diccionarios para los textos de tu interfaz y [tablas](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_database.md#¿diccionario-o-tabla?) para tus datos, como productos o artículos.

</Question>

</FAQ>

## Enlaces útiles

- [Dónde encontrar todo en Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/navigation.md)
- [Configuración de Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)
- [Feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/feature_flags.md)
