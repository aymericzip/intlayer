---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: Documentación del paquete angular-intlayer
description: Integración específica de Intlayer para Angular, proporcionando providers y servicios para aplicaciones Angular.
keywords:
  - angular-intlayer
  - angular
  - internacionalización
  - i18n
slugs:
  - doc
  - packages
  - angular-intlayer
  - exports
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Add useTrustedHTML, provideIntlayerHTMLComponents and provideIntlayerMarkdownComponents. Añadida utilidad usePathname"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Documentación unificada para todas las exportaciones"
author: aymericzip
---

# Paquete angular-intlayer

El paquete `angular-intlayer` proporciona las herramientas necesarias para integrar Intlayer en aplicaciones Angular. Incluye providers y servicios para gestionar contenido multilingüe.

## Instalación

```bash
npm install angular-intlayer
```

## Exportaciones

Importar:

```tsx
import "angular-intlayer";
```

### Configuración

| Función           | Descripción                                             |
| ----------------- | ------------------------------------------------------- |
| `provideIntlayer` | Función para proveer Intlayer en tu aplicación Angular. |

### Hooks

| Hook                   | Descripción                                                                                                                           | Documento relacionado                                                                                                 |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `useIntlayer`          | Basado en `useDictionary`, pero inyecta una versión optimizada del diccionario a partir de la declaración generada.                   | -                                                                                                                     |
| `useDictionary`        | Procesa objetos que parecen diccionarios (clave, contenido). Procesa traducciones `t()`, enumeraciones, etc.                          | -                                                                                                                     |
| `useDictionaryAsync`   | Igual que `useDictionary`, pero maneja diccionarios asíncronos.                                                                       | -                                                                                                                     |
| `useDictionaryDynamic` | Igual que `useDictionary`, pero maneja diccionarios dinámicos.                                                                        | -                                                                                                                     |
| `useLocale`            | Devuelve la locale actual y una función para establecerla.                                                                            | -                                                                                                                     |
| `usePathname`          | Devuelve la ruta actual como un `Signal<string>` con el segmento de idioma eliminado. Reactivo a `popstate` a través de `DestroyRef`. | [usePathname](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/packages/angular-intlayer/usePathname.md) |
| `useIntl`              | Devuelve el objeto Intl para la locale actual (`angular-intlayer/format`).                                                            | -                                                                                                                     |
| `useLoadDynamic`       | Hook para cargar diccionarios dinámicos.                                                                                              | -                                                                                                                     |

### HTML y Markdown

```tsx
import {
  provideIntlayerHTMLComponents,
  provideIntlayerMarkdownComponents,
  useTrustedHTML,
} from "angular-intlayer/html";
```

| Función                             | Descripción                                                                                                               | Documento relacionado                                                                                                       |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `useTrustedHTML`                    | Devuelve una función que renderiza un nodo `html()` o `md()` para `[innerHTML]`. Cualquier otro valor vuelve como string. | [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/packages/angular-intlayer/useTrustedHTML.md) |
| `provideIntlayerHTMLComponents`     | Registra los componentes de las etiquetas personalizadas de los nodos `html()`.                                           | [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/packages/angular-intlayer/useTrustedHTML.md) |
| `provideIntlayerMarkdownComponents` | Registra los componentes de las etiquetas personalizadas de los nodos `md()`.                                             | [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/packages/angular-intlayer/useTrustedHTML.md) |

### Componentes

| Componente                                  | Descripción                                                                          |
| ------------------------------------------- | ------------------------------------------------------------------------------------ |
| `IntlayerNodeComponent` (`<intlayer-node>`) | Renderiza un nodo de contenido; los nodos `html()` y `md()` se renderizan como HTML. |
