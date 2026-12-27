---
createdAt: 2025-03-01
updatedAt: 2026-12-26
priority: 8
title: "Probar tus traducciones con Intlayer"
description: "Prueba tu contenido de Intlayer: detecta traducciones que faltan, valida los diccionarios en CI y renderiza componentes por locale en tus tests."
keywords:
  - Pruebas
  - Intlayer
  - Internacionalización
  - Studio
  - Sistema de Gestión de Contenidos
  - Editor Visual
slugs:
  - doc
  - testing
history:
  - version: 6.1.0
    date: 2026-10-27
    changes: "Aclarar que content test termina con un código distinto de cero cuando faltan locales requeridos"
  - version: 6.0.1
    date: 2025-10-05
    changes: "Prueba asíncrona y nueva opción de build"
  - version: 6.0.0
    date: 2025-09-20
    changes: "Introducción de pruebas"
author: aymericzip
---

# Probando tu contenido

Esta guía muestra cómo verificar automáticamente que tus diccionarios estén completos, detectar traducciones faltantes antes de lanzar y probar la interfaz localizada en tu aplicación.

## Qué puedes probar

- **Traducciones faltantes**: falla en CI si faltan locales requeridos en cualquier diccionario.
- **Renderizado de UI localizada**: renderiza componentes con un proveedor de locales específico y verifica el texto/atributos visibles.
- **Auditorías en tiempo de compilación (build time)**: ejecuta `npx intlayer content test` localmente o en CI; termina con un código distinto de cero cuando faltan traducciones requeridas.

## Inicio rápido: auditoría vía CLI

Ejecuta la auditoría desde la raíz de tu proyecto:

```bash packageManager="npm"
npx intlayer content test
```

```bash packageManager="yarn"
yarn intlayer content test
```

```bash packageManager="pnpm"
pnpm intlayer content test
```

```bash packageManager="bun"
bun x intlayer content test
```

Flags útiles:

- `--env-file [ruta]`: carga variables de entorno desde un archivo.
- `-e, --env [nombre]`: selecciona un perfil de entorno.
- `--base-dir [ruta]`: establece el directorio base de la aplicación para la resolución.
- `--verbose`: muestra registros detallados.
- `--prefix [etiqueta]`: prefija las líneas de registro.
- `--build [build]`: compila los diccionarios antes de la prueba para que el contenido esté actualizado. `true` fuerza la compilación, `false` la omite y, sin valor, se reutiliza la caché.

El comando termina con el código `1` cuando falta cualquier locale requerido (consulta `requiredLocales` en tu configuración), y con `0` en caso contrario. Puedes usarlo directamente para hacer fallar trabajos de CI o hooks de commit. La prueba programática de abajo es una alternativa opcional.

## Prueba programática (Vitest/Jest)

Usa la API CLI de Intlayer para asegurar que no falten traducciones en tus locales requeridos.

```ts fileName=i18n.test.ts
/* @vitest-environment node */
import { listMissingTranslations } from "intlayer/cli";
import { describe, expect, it } from "vitest";

describe("traducciones", () => {
  it("no tiene locales requeridos faltantes", () => {
    const result = listMissingTranslations();

    if (result.missingRequiredLocales.length > 0) {
      // Útil cuando la prueba falla localmente o en CI
      console.log(result.missingTranslations);
    }

    expect(result.missingRequiredLocales).toHaveLength(0);
  });
});
```

Equivalente en Jest:

```ts fileName=i18n.test.ts
import { listMissingTranslations } from "intlayer/cli";

test("no tiene locales requeridos faltantes", () => {
  const result = listMissingTranslations();

  if (result.missingRequiredLocales.length > 0) {
    console.log(result.missingTranslations);
  }

  expect(result.missingRequiredLocales).toHaveLength(0);
});
```

Cómo funciona:

- Intlayer lee tu configuración (locales, requiredLocales) y los diccionarios declarados, luego informa:
  - `missingTranslations`: por clave, qué locales faltan y de qué archivo.
  - `missingLocales`: unión de todos los locales faltantes.
  - `missingRequiredLocales`: subconjunto limitado a `requiredLocales` (o todos los locales si `requiredLocales` no está definido).

## Pruebas de UI localizada (React / Next.js)

Renderiza componentes bajo un proveedor de Intlayer y verifica el contenido visible.

Ejemplo en React (Testing Library):

```tsx
import { IntlayerProvider } from "react-intlayer";
import { render, screen } from "@testing-library/react";
import { MyComponent } from "./MyComponent";

test("renders localized title in English", () => {
  render(
    <IntlayerProvider locale="en-US">
      <MyComponent />
    </IntlayerProvider>
  );

  expect(screen.getByText("Título esperado en inglés")).toBeInTheDocument();
});
```

Ejemplo en Next.js (App Router): usa el envoltorio del framework:

```tsx
import { IntlayerClientProvider } from "next-intlayer/client";
import { render, screen } from "@testing-library/react";
import { MyPage } from "./MyPage";

test("renderiza encabezado localizado en francés", () => {
  render(
    <IntlayerClientProvider locale="fr-FR">
      <MyPage />
    </IntlayerClientProvider>
  );
  expect(
    screen.getByRole("heading", { name: "Titre attendu" })
  ).toBeInTheDocument();
});
```

Consejos:

- Cuando necesites valores de cadena sin procesar para atributos (por ejemplo, `aria-label`), accede al campo `.value` que devuelve `useIntlayer` en React.
- Mantén los diccionarios junto con los componentes para facilitar las pruebas unitarias y la limpieza.

## Integración Continua

Ejecuta la auditoría CLI en CI. Hace fallar el trabajo cuando faltan traducciones requeridas.

`package.json`:

```json
{
  "scripts": {
    "test:i18n": "npx intlayer content test"
  }
}
```

Alternativa: Vitest

```json
{
  "scripts": {
    "test:i18n": "vitest run"
  }
}
```

Ejemplo de GitHub Actions:

```yaml
name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npx intlayer content test
```

Opcional: ejecuta la auditoría CLI para un resumen legible por humanos junto con las pruebas:

```bash packageManager="npm"
npx intlayer content test --verbose
```

```bash packageManager="yarn"
yarn intlayer content test --verbose
```

```bash packageManager="pnpm"
pnpm intlayer content test --verbose
```

```bash packageManager="bun"
bun x intlayer content test --verbose
```

## Solución de Problemas

- Asegúrate de que tu configuración de Intlayer defina `locales` y (opcionalmente) `requiredLocales`.
- Si tu aplicación usa diccionarios dinámicos o remotos, ejecuta las pruebas en un entorno donde los diccionarios estén disponibles.
- Para monorepos mixtos, usa `--base-dir` para apuntar la CLI a la raíz correcta de la aplicación.

## Preguntas frecuentes

<FAQ>

<Question title="¿Por qué `intlayer content test` pasa aunque faltan algunas traducciones?">

El comando solo falla en los idiomas listados en `requiredLocales`. Una traducción ausente en un idioma opcional no cambia el código de salida. Si no defines `requiredLocales`, Intlayer exige todos los idiomas de `locales`. Añade un idioma a `requiredLocales` en tu [configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md) cuando deba estar completo.

</Question>

<Question title="¿Cómo pruebo un componente de React en varios idiomas con Vitest o Jest?">

Parametriza el test con `test.each` y pasa cada idioma a `IntlayerProvider`, junto con el texto esperado:

```tsx
test.each([
  ["en", "Welcome"],
  ["fr", "Bienvenue"],
])("renders the title in %s", (locale, title) => {
  render(
    <IntlayerProvider locale={locale}>
      <MyComponent />
    </IntlayerProvider>
  );

  expect(screen.getByText(title)).toBeInTheDocument();
});
```

</Question>

<Question title="¿Tengo que construir los diccionarios de Intlayer antes de ejecutar los tests en CI?">

Sí, para los tests de componentes: tus componentes leen los diccionarios construidos, y un checkout limpio de CI puede no tenerlos. Ejecuta `npx intlayer build` antes del test runner. Solo para la auditoría, `npx intlayer content test --build` reconstruye primero los diccionarios, así que comprueba tu contenido actual. Consulta el [comando build](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/build.md).

</Question>

</FAQ>
