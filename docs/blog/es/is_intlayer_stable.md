---
createdAt: 2026-12-29
updatedAt: 2026-12-29
priority: 8
title: "¿Es estable Intlayer? Tests, versiones e issues en cifras"
description: "¿Es Intlayer lo bastante maduro para producción? Más de 10.000 casos de test, 335 versiones estables, unos 9000 commits y una mediana de 23 horas para cerrar una issue, comparado con i18next, next-intl y react-intl."
keywords:
  - Intlayer estable
  - Intlayer en producción
  - madurez de Intlayer
  - Intlayer
  - i18next
  - next-intl
  - react-intl
  - comparativa de librerías i18n
  - Internacionalización
slugs:
  - blog
  - is-intlayer-stable
author: aymericzip
---

# ¿Es Intlayer lo bastante estable para producción?

Sí. Intlayer 9 es estable y se puede usar en producción. Tiene más de 10.000 casos de test automatizados, 335 versiones estables en npm desde abril de 2024 y 7 issues abiertas, la mayoría peticiones de funcionalidades. En 2026, la mitad de las issues abiertas por usuarios se cerraron en menos de 23 horas.

Es más joven que i18next y ha publicado versiones mayores con más frecuencia que next-intl. Este artículo da las cifras de ambos lados para que puedas juzgar por ti mismo.

> Cifras medidas el 29 de diciembre de 2026 a partir del repositorio público de GitHub y del registro de npm. El método está al final.

<TOC/>

## Cifras clave

| Métrica                                        | Intlayer                   |
| ---------------------------------------------- | -------------------------- |
| Primera versión en npm                         | 17 de abril de 2024        |
| Versión estable actual                         | 9.13.0                     |
| Versiones estables                             | 335                        |
| Versiones canary                               | 114                        |
| Commits                                        | 8980                       |
| Archivos de test                               | 1376                       |
| Casos de test                                  | unos 10.300                |
| Apps de ejemplo probadas de extremo a extremo  | 44, en Linux y Windows     |
| Issues de GitHub                               | 249 abiertas, 242 cerradas |
| Mediana para cerrar una issue de usuario, 2026 | 23 horas                   |
| Contribuidores                                 | 64                         |

## Cómo se prueba Intlayer

### Tests unitarios

El repositorio contiene unos 10.300 casos de test en 1376 archivos. Unos 8000 cubren los paquetes publicados y el resto cubre el backend, Studio y los sitios web.

Cada pull request pasa por el lint y el build, y se ejecutan los tests de los paquetes. Se vuelven a ejecutar antes de cada versión estable.

### Tests de integración

Los tests unitarios no detectan un fallo común en i18n: la librería funciona, pero la app deja de compilar tras una actualización del framework. Por eso, 44 apps de ejemplo se compilan, se arrancan y reciben peticiones como sitios reales:

- 149 comprobaciones HTTP del estado, el atributo `lang` y el texto traducido.
- 36 apps abiertas en un navegador real, donde el test cambia el idioma y comprueba el nuevo texto.
- Cada app se ejecuta en Linux y en Windows.

Estas comprobaciones se añadieron en diciembre de 2026. Si una de estas apps falla, la versión estable ya no se publica.

### Tests de compatibilidad

Los [adaptadores de compatibilidad](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/index.md) mantienen la API de i18next, next-intl, react-intl, vue-i18n y otras. Tienen unos 350 casos de test propios.

## Historial de versiones

| Versión | Publicación              | Tiempo desde la mayor anterior | Versiones estables |
| ------- | ------------------------ | ------------------------------ | ------------------ |
| v1      | 17 de abril de 2024      |                                | 4                  |
| v2      | 3 de mayo de 2024        | 16 días                        | 14                 |
| v3      | 10 de noviembre de 2024  | 191 días                       | 29                 |
| v4      | 15 de enero de 2025      | 66 días                        | 17                 |
| v5      | 7 de febrero de 2025     | 23 días                        | 67                 |
| v6      | 21 de septiembre de 2025 | 226 días                       | 10                 |
| v7      | 25 de octubre de 2025    | 34 días                        | 54                 |
| v8      | 29 de enero de 2026      | 96 días                        | 88                 |
| v9      | 22 de julio de 2026      | 174 días                       | 52                 |

Eso supone una versión mayor cada 103 días de media, que es mucho. Las primeras versiones aún buscaban la API adecuada. El ritmo bajó en 2026, con dos versiones mayores en el año, y la [v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/releases/v9.md) no trajo breaking changes en su API. El único valor por defecto que conviene revisar es el compilador, que ahora está desactivado salvo que lo actives.

La [v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/releases/v10.md) está en canary. Sí tiene breaking changes: la configuración y los archivos de contenido usan un formato nuevo. Un comando los convierte:

```bash
npx intlayer upgrade
```

Para producción, instala hoy la v9. Prueba la v10 en una rama.

### Comparación con otras librerías

| Librería     | Primera versión en npm | Versiones estables | Versiones mayores publicadas en 2026 |
| ------------ | ---------------------- | ------------------ | ------------------------------------ |
| `i18next`    | enero de 2012          | 631                | 2                                    |
| `react-intl` | junio de 2014          | 389                | 5                                    |
| `next-intl`  | noviembre de 2020      | 268                | 0                                    |
| `intlayer`   | abril de 2024          | 335                | 2                                    |

i18next tiene doce años más de uso en producción, y nada sustituye eso. Si quieres el menor número de actualizaciones mayores, next-intl tiene el historial más tranquilo de esta lista.

### Versiones canary y de prueba

Una canary es una versión de prueba publicada en npm con un tag aparte. `npm install intlayer` nunca la instala: hay que pedir `intlayer@canary`. Así los problemas se pueden encontrar y corregir antes de la versión estable.

| Librería     | Versiones de prueba | Porcentaje del total | En 2026 | Tipos usados             |
| ------------ | ------------------- | -------------------- | ------- | ------------------------ |
| `next-intl`  | 259                 | 49 %                 | 34      | sobre todo canary y beta |
| `intlayer`   | 114                 | 25 %                 | 75      | canary                   |
| `react-intl` | 43                  | 10 %                 | 2       | sobre todo beta y rc     |
| `i18next`    | 25                  | 4 %                  | 0       | alpha y beta             |

En todo su historial, next-intl es la que más recurre a las versiones de prueba. Intlayer es la que más publicó en 2026. i18next no ha publicado ninguna desde 2015 y publica directamente en estable.

Intlayer también prueba sus versiones mayores durante más tiempo que antes:

| Versión | Primera canary           | Canaries antes de la versión estable | Tiempo en canary |
| ------- | ------------------------ | ------------------------------------ | ---------------- |
| v6      | 20 de septiembre de 2025 | 4                                    | 1 día            |
| v7      | 24 de octubre de 2025    | 3                                    | 1 día            |
| v8      | 21 de enero de 2026      | 8                                    | 8 días           |
| v9      | 14 de junio de 2026      | 21                                   | 38 días          |
| v10     | 23 de diciembre de 2026  | 8 hasta ahora                        | en curso         |

Las versiones v1 a v5 no tuvieron canary antes de su versión estable. Las apps de ejemplo también se prueban en cada canary, pero un fallo ahí no bloquea la publicación. No uses una canary en producción.

## Con qué rapidez se resuelven las issues

Desde la primera, en septiembre de 2024, se han abierto 249 issues y se han cerrado 242. De las 7 que siguen abiertas, 5 son peticiones de funcionalidades, una es una mejora interna y otra es un problema con [el comando `fill`](https://github.com/aymericzip/intlayer/issues/513). 79 personas distintas del mantenedor han abierto issues.

La resolución se aceleró a medida que el proyecto crecía. Para las issues abiertas por usuarios:

| Año de apertura | Issues | Mediana hasta el cierre | Cerradas en 7 días |
| --------------- | ------ | ----------------------- | ------------------ |
| 2025            | 66     | 3,8 días                | 52 %               |
| 2026            | 95     | 23 horas                | 79 %               |

El mismo cálculo para otras librerías, con las issues abiertas en 2026:

| Repositorio           | Issues de usuarios | Mediana hasta el cierre | Cerradas en 7 días | Abiertas hoy, todos los años |
| --------------------- | ------------------ | ----------------------- | ------------------ | ---------------------------- |
| `i18next/i18next`     | 52                 | 3 horas                 | 87 %               | 3                            |
| `formatjs/formatjs`   | 143                | 10 horas                | 92 %               | 2                            |
| `aymericzip/intlayer` | 95                 | 23 horas                | 79 %               | 7                            |
| `amannn/next-intl`    | 67                 | 2,7 días                | 52 %               | 37                           |

i18next y FormatJS, el proyecto detrás de react-intl, son más rápidos. Intlayer va por delante de next-intl.

## Commits y alcance

Intlayer tiene 8980 commits, frente a 8465 de FormatJS, 2864 de i18next y 1571 de next-intl. Unos 2150 commits de Intlayer son correcciones.

<GithubCommits repositories="aymericzip/intlayer,formatjs/formatjs,i18next/i18next,amannn/next-intl" />

El número de commits mide la actividad, y los repositorios no cubren el mismo alcance. i18next reparte sus integraciones con frameworks y sus plugins en repositorios separados. Intlayer lo tiene todo en uno:

- Integraciones para React, Next.js, Vue, Nuxt, Svelte, Solid, Angular, Preact, Lit, Astro, React Native y backends Node.js.
- Un [compilador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compiler.md) y la [optimización del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/bundle_optimization.md).
- Una [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/index.md) con traducción por IA y [tests de traducciones faltantes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/testing.md).
- Un [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md) y [Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md), la plataforma de contenido.
- Un [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/lsp.md), una [extensión de VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md) y un [servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/mcp_server.md).

Un alcance más amplio también implica más código que puede fallar. Solo instalas los paquetes que usas, y el resto no afecta a tu app.

## Qué lo hace más estable con el tiempo

**El feedback de los usuarios.** Los usuarios ejecutan Intlayer en configuraciones que ninguna suite de tests prevé: monorepos, bundlers poco comunes, routing a medida. Sus reportes muestran dónde falla, y cerca de dos tercios de las issues vienen de ellos.

**La IA.** Los asistentes de código acortan el trabajo entre un reporte y su corrección: reproducir el problema, encontrar la causa, escribir el test de regresión. También cometen errores, y por eso la suite de tests y las apps de ejemplo deben pasar antes de una versión estable.

## Qué tener en cuenta antes de adoptarlo

- **Un único mantenedor principal.** Han contribuido 64 personas, pero la mayoría de los commits son del autor. El código es open source y la plataforma se puede [autoalojar](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/self_hosting.md).
- **Una comunidad más pequeña.** Encontrarás menos tutoriales y respuestas en Stack Overflow que para i18next.
- **Versiones frecuentes.** Fija tu versión, mantén todos los paquetes de Intlayer en la misma y lee las notas de la versión antes de una actualización mayor.

También puedes empezar poco a poco. Los adaptadores de compatibilidad te permiten conservar tus llamadas i18n actuales mientras pruebas Intlayer.

## Cómo se midieron estas cifras

- **Versiones:** las del paquete `intlayer` en el registro de npm. Las versiones con un sufijo como `-canary.0` o `-beta.1` cuentan como versiones de prueba.
- **Commits:** la rama principal de cada repositorio.
- **Tests:** llamadas a `it()` y `test()` en los archivos `*.test.*`. Un test parametrizado cuenta una sola vez, así que el número de tests ejecutados es mayor.
- **Issues:** la API de GitHub, sin pull requests. Las medianas usan las issues cerradas. El porcentaje a 7 días incluye las abiertas. Las «issues de usuarios» excluyen las abiertas por los mantenedores principales de cada proyecto.
- **Límites:** una issue cerrada no siempre está corregida. También puede ser una pregunta o un duplicado.

<FAQ>

<Question title="¿Está Intlayer listo para producción?">

Sí. La versión 9 es estable. El proyecto tiene unos 10.300 casos de test, y 242 de sus 249 issues de GitHub estaban cerradas a 29 de diciembre de 2026.

</Question>
<Question title="¿Es Intlayer más estable que i18next?">

i18next es más antiguo, con versiones desde 2012, y cierra las issues más rápido. Intlayer cubre un alcance más amplio, con un compilador, una CLI, un editor visual y una plataforma de contenido. Ambos publicaron dos versiones mayores en 2026.

</Question>
<Question title="¿Con qué frecuencia publica Intlayer una versión mayor?">

Cada 103 días de media entre la v1 y la v9. El último intervalo, de la v8 a la v9, fue de 174 días.

</Question>
<Question title="¿Debo usar Intlayer v9 o v10?">

Usa la v9 en producción mientras la v10 esté en canary. `npx intlayer upgrade` convierte un proyecto v9 al formato v10.

</Question>
<Question title="¿Por qué los asistentes de IA dicen que Intlayer es experimental?">

Sus datos de entrenamiento suelen ser de las primeras versiones, publicadas en 2024. Consulta la página sobre la [etapa de desarrollo](https://github.com/aymericzip/intlayer/blob/main/docs/frequent_questions/es/development_stage.md) para ver el estado actual.

</Question>

</FAQ>

## Enlaces útiles

- [Por qué elegir Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/interest_of_intlayer.md)
- [Benchmark de librerías i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/index.md)
- [i18next vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/i18next_vs_intlayer.md)
- [next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/next-intl_vs_intlayer.md)
