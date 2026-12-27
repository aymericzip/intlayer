---
createdAt: 2026-06-12
updatedAt: 2026-12-26
priority: 8
title: "Diccionarios dinámicos: colecciones y variantes"
description: Resumen de las funciones de diccionarios dinámicos de Intlayer, colecciones y variantes, para crear contenido i18n flexible y dirigido en tiempo de ejecución.
keywords:
  - Diccionarios dinámicos
  - Colecciones
  - Variantes
  - Intlayer
  - Internacionalización
slugs:
  - doc
  - concept
  - dynamic-dictionaries
history:
  - version: 9.10.0
    date: 2026-12-07
    changes: "Añadir la optimización del build y el comportamiento de carga"
  - version: 9.1.0
    date: 2026-06-26
    changes: "Fusión de los registros dinámicos en las variantes, `variant` ahora acepta una cadena o un objeto"
  - version: 9.0.0
    date: 2026-06-12
    changes: "Lanzamiento de la función de diccionarios dinámicos"
author: aymericzip
---

# Diccionarios dinámicos

Dos campos de metadatos de nivel superior permiten que una clave tenga más de un diccionario estático. Se declaran en el archivo de contenido, sin función envolvente.

| Función                                                                                                          | Campo de metadatos                     | Selector en `useIntlayer`                      |
| ---------------------------------------------------------------------------------------------------------------- | -------------------------------------- | ---------------------------------------------- |
| [Colecciones](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dynamic_dictionaries/collections.md) | `item: N`                              | `{ item: N }`                                  |
| [Variantes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dynamic_dictionaries/variants.md)      | `variant: "name"` _o_ `variant: { … }` | `{ variant: "name" }` _o_ `{ variant: { … } }` |

Ambos se combinan con el argumento de locale y admiten carga diferida mediante `importMode`.

## Cuándo usar cada uno

- **Colecciones**: lista ordenada de elementos gestionados en archivos separados (entradas de FAQ, artículos de blog, productos).
- **Variantes**: alternativas de contenido con nombre o estructuradas:
  - una variante de **cadena** para pruebas A/B, banners de temporada o feature flags;
  - una variante de **objeto** para registros de Studio, contenido específico de usuario o cualquier contenido direccionado por un conjunto de campos (los antiguos «registros dinámicos»).

> El antiguo campo `meta` para contenido indexado por registros ahora forma parte de `variant`: pasa un **objeto** a `variant`.

## Desambiguación del selector

Una clave puede declarar ambos (p. ej., una colección cuyos elementos tienen una variante). Orden de resolución:

```
variant → item
```

Así, `{ variant: "promo" }` en una clave variante × item devuelve todos los elementos promo como un array, y añadir `{ item: 2 }` lo reduce a una sola entrada.

## Preguntas frecuentes

<FAQ>

<Question title="¿Pueden varios archivos de contenido compartir la misma clave de diccionario?">

Sí. Los archivos simples con la misma `key` se fusionan en un diccionario, y `priority` decide qué valor gana en un conflicto. Añadir `item` o `variant` mantiene los archivos separados: `item` construye una lista que lees entera o entrada a entrada, y `variant` ofrece alternativas de las que se selecciona una.

</Question>

<Question title="¿Cómo cargo contenido traducido por ID de base de datos en React o Next.js?">

Los dos campos sirven. Usa `item: "<record id>"` cuando los registros forman una lista, como productos o publicaciones, y lee uno con `useIntlayer("products", { item: id })`. Usa un `variant` de tipo objeto cuando varios campos identifican una entrada, como `{ id, userId }`. Un ID desconocido devuelve `null`. Consulta las [colecciones](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dynamic_dictionaries/collections.md).

</Question>

</FAQ>
