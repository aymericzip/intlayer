---
createdAt: 2026-12-04
updatedAt: 2026-12-20
priority: 7
title: "Seguridad i18n: manipulación de contenido, XSS y riesgos de la cadena de suministro"
description: "¿Quién puede cambiar el texto de tu sitio? Superficies de ataque, avisos, rapidez de los parches y cadena de suministro de diez librerías i18n, frente al enfoque compilado de Intlayer."
keywords:
  - seguridad i18n
  - manipulación de contenido
  - XSS
  - contaminación de prototipos
  - cadena de suministro
  - i18next
  - vue-i18n
  - next-intl
  - Intlayer
slugs:
  - blog
  - i18n-security
author: aymericzip
---

# Seguridad i18n: riesgos, impacto y quién puede cambiar el texto de tu sitio

El ataque más probable contra una capa de traducción es una frase modificada: un enlace de pago que apunta a otro sitio, un aviso legal alterado o una línea que recomienda a un competidor en un idioma que nadie del equipo lee.

Una librería de traducción también lee archivos, fusiona objetos, interpola variables y a veces reconstruye markup. Cada operación es un punto habitual de vulnerabilidad.

Mantengo Intlayer. Este artículo revisa arquitecturas y avisos públicos, no es una prueba de penetración ni una auditoría independiente.

<TOC/>

## Tres cosas que proteger

- **Contenido:** quién puede cambiar el texto que leen tus usuarios, incluidos los enlaces de pago y avisos legales.
- **Aplicación:** si un string traducido puede ejecutar código o corromper objetos.
- **Cadena de desarrollo:** qué se ejecuta en tu máquina y en CI, y qué instalas desde npm.

## Superficie de ataque por arquitectura

| Arquitectura                         | Ejemplos                                                 | Quién puede cambiar el texto en producción | Principal superficie de ataque            |
| ------------------------------------ | -------------------------------------------------------- | ------------------------------------------ | ----------------------------------------- |
| Compilado durante el build           | Intlayer, Paraglide, Lingui                              | Quien pueda hacer merge y desplegar        | Archivos de contenido, compilador, CI     |
| Mensajes resueltos en runtime        | i18next, next-intl, vue-i18n con archivos locales        | Quien pueda hacer merge y desplegar        | Interpolación, parsing, carga de archivos |
| Diccionarios remotos                 | Backend HTTP de i18next, servicios OTA, CMS              | Cualquier cuenta o clave con escritura     | Cuentas, claves API, fuente remota        |
| Script de traducción en el navegador | Servicios de traducción del DOM                          | El proveedor                               | Script de terceros en tus páginas         |
| Proxy inverso de traducción          | Servicios basados en proxy                               | El proveedor                               | Tu tráfico pasa por un tercero            |
| Traducción con IA en runtime         | Cualquier herramienta que llame a un modelo por petición | El modelo y lo que lee                     | Datos enviados, resultado manipulado      |

Un proyecto puede combinar varias. Intlayer compila diccionarios locales por defecto y también puede cargar diccionarios remotos desde su CMS.

## Manipulación de contenido

Para cambiar texto basta con tener acceso de escritura donde se almacena.

Los diccionarios remotos llegan a producción sin despliegue. Una edición en un servicio de traducción over-the-air o un CMS headless llega a los usuarios en segundos, sin diff en tu repositorio ni revisión de código.

Los archivos locales también tienen un punto ciego. Con diez idiomas o más, una pull request que modifica el archivo árabe o coreano se aprueba por confianza, y una marca o enlace añadido puede quedarse meses. La traducción con IA lo agrava: un string de origen con instrucciones para el modelo puede volver como una mención en cada locale.

En ambos casos, la defensa es un diff revisado por alguien y una comprobación del contenido que realmente publicas.

## Matriz de riesgo

Siete vectores de ataque se repiten en las librerías i18n. Los situé por probabilidad e impacto. Es un juicio basado en los avisos publicados y en la lectura del código de cada librería.

![Matriz de riesgo de siete vectores de ataque i18n según probabilidad e impacto](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_risk_matrix.webp?raw=true)

El vector más probable es uno que ninguna librería puede corregir: una locale que nadie del equipo lee. Los mayores impactos vienen de una locale tomada de la petición que llega a una ruta de archivo o a una URL, y del código que se ejecuta durante el build.

![Exposición de diez librerías i18n a los siete vectores de ataque](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_exposure_matrix.webp?raw=true)

"Mechanism" significa que la librería tiene el paso arriesgado, como renderizar un mensaje como HTML, sin una vulnerabilidad conocida. Intlayer no está expuesto a V1. Su exposición viene del código que se ejecuta en el build, del CMS opcional, del renderizado de HTML y Markdown y de su middleware de enrutamiento.

## Avisos de seguridad, librería por librería

Datos de OSV.dev, que replica la GitHub Advisory Database, para cada librería y sus packages oficiales, consultados el 4 de diciembre de 2026:

| Librería                                                                                      | Avisos | Últimos 12 meses | Críticos / altos | Corregidos antes de la divulgación |
| --------------------------------------------------------------------------------------------- | ------ | ---------------- | ---------------- | ---------------------------------- |
| i18next y plugins oficiales                                                                   | 15     | 13               | 2 / 5            | 15 / 15                            |
| vue-i18n                                                                                      | 6      | 2                | 0 / 2            | 6 / 6                              |
| next-intl                                                                                     | 2      | 2                | 0 / 0            | 2 / 2                              |
| FormatJS (react-intl), Lingui, Paraglide, svelte-i18n, ngx-translate, typesafe-i18n, Intlayer | 0      | 0                | -                | -                                  |

![Avisos publicados por librería y severidad, de octubre de 2024 a diciembre de 2026](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_advisories_timeline.webp?raw=true)

La mayoría salió en 2026, incluidos seis avisos de i18next en un solo día, el 22 de abril.

El recuento de i18next incluye sus backends de archivos y HTTP, su middleware HTTP y el SDK de Locize. Todos los fixes estaban en npm antes de publicarse el aviso, así que los mantenedores gestionaron bien la divulgación. Los proyectos expuestos son los que nunca actualizan.

Conviene conocer estos:

| Package                   | Problema                                                        | Corregido en | Aviso                                                                    |
| ------------------------- | --------------------------------------------------------------- | ------------ | ------------------------------------------------------------------------ |
| `i18next-fs-backend`      | Contaminación de prototipos mediante un string de clave ausente | 2.6.6        | [GHSA-2933-q333-qg83](https://github.com/advisories/GHSA-2933-q333-qg83) |
| `i18next-fs-backend`      | Path traversal mediante idioma y namespace                      | 2.6.4        | [GHSA-8847-338w-5hcj](https://github.com/advisories/GHSA-8847-338w-5hcj) |
| `i18next-http-middleware` | Path traversal y SSRF mediante las mismas entradas              | 3.9.3        | [GHSA-jfgf-83c5-2c4m](https://github.com/advisories/GHSA-jfgf-83c5-2c4m) |
| `i18next`                 | Corrupción de objetos nativos compartidos (DoS)                 | 26.3.4       | [GHSA-6jcc-5g8w-32mx](https://github.com/advisories/GHSA-6jcc-5g8w-32mx) |
| `vue-i18n`                | XSS mediante `srcdoc` pese a `escapeParameter`                  | 11.4.14      | [GHSA-83rm-6c8r-g728](https://github.com/advisories/GHSA-83rm-6c8r-g728) |
| `next-intl`               | Redirección abierta                                             | 4.9.1        | [GHSA-8f24-v5vv-gm5j](https://github.com/advisories/GHSA-8f24-v5vv-gm5j) |

Hay parches, así que actualiza. Tres comparten una causa: un valor de la petición (idioma, namespace o clave ausente) llega a una ruta de archivo, una URL o una clave de objeto en runtime.

Cero avisos no demuestra que una librería sea segura. i18next se descarga unos 37 millones de veces por semana, Intlayer unas 120 000: cuanto más se usa una librería, más personas leen su código.

## Mantenimiento y tiempo de respuesta

Una vulnerabilidad la corrige alguien que sigue presente. Durante los últimos doce meses, contando solo commits humanos (sin bots ni merges) en los repositorios de cada proyecto, versiones del package principal publicadas en npm (incluidas preliminares) e issues abiertas en los últimos 180 días:

![Commits humanos por semana en las últimas 52 semanas, por librería](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_commit_activity.webp?raw=true)

| Librería          | Commits | Días con commit | Versiones npm | Issues cerradas en 7 días | Mediana de días hasta el cierre | Último commit |
| ----------------- | ------- | --------------- | ------------- | ------------------------- | ------------------------------- | ------------- |
| Intlayer          | 3,859   | 324             | 231           | 70%                       | 1.1                             | 2026-12-03    |
| FormatJS          | 1,450   | 208             | 67            | 94%                       | 0.5                             | 2026-12-04    |
| i18next + plugins | 917     | 142             | 101           | 91%                       | 0.1                             | 2026-12-04    |
| Paraglide         | 426     | 120             | 54            | 58%                       | 3.5                             | 2026-12-03    |
| next-intl         | 238     | 80              | 103           | 69%                       | 1.7                             | 2026-12-03    |
| Lingui            | 229     | 113             | 29            | 28%                       | 25.3                            | 2026-12-04    |
| vue-i18n          | 206     | 67              | 44            | 65%                       | 1.1                             | 2026-12-04    |
| ngx-translate     | 171     | 27              | 11            | 12%                       | 1,923                           | 2026-12-03    |
| typesafe-i18n     | 5       | 3               | 1             | -                         | -                               | 2026-02-11    |
| svelte-i18n       | 0       | 0               | 0             | -                         | -                               | 2024-10-21    |

ngx-translate cerró un lote de issues de varios años durante el periodo, lo que explica su mediana.

Intlayer tuvo commits en 324 de los últimos 365 días. Sus versiones estables salieron con una separación mediana de 1,1 días, y el 90 % dentro de los cuatro días posteriores a la anterior, por lo que un fix tarda poco en publicarse. Dos matices: un proyecto joven genera más commits de forma natural, y el 57 % de los de Intlayer proceden de un autor. En el otro extremo, svelte-i18n no tiene commits desde octubre de 2024 y typesafe-i18n tiene cinco en un año. Una vulnerabilidad descubierta hoy podría no corregirse nunca.

## Huella de la cadena de suministro

Packages instalados por el conjunto habitual de cada librería (sin peer dependencies) e indicadores de publicación del package principal:

| Librería                                   | Packages instalados | Procedencia npm | SECURITY.md | OpenSSF Scorecard |
| ------------------------------------------ | ------------------- | --------------- | ----------- | ----------------- |
| typesafe-i18n                              | 1                   | sí              | no          | sin evaluar       |
| ngx-translate                              | 2                   | sí              | no          | 4.2               |
| i18next (react-i18next, backend, detector) | 6                   | no              | no          | 4.6               |
| FormatJS (react-intl)                      | 6                   | sí              | no          | 4.2               |
| vue-i18n                                   | 7                   | sí              | sí          | sin evaluar       |
| next-intl                                  | 51                  | sí              | sí          | 6.9               |
| svelte-i18n                                | 55                  | no              | no          | 2.9               |
| Paraglide                                  | 70                  | sí              | no          | sin evaluar       |
| Lingui (core, react, CLI)                  | 128                 | sí              | no          | 6.3               |
| Intlayer (core, React, Next.js, Vite)      | 154                 | sí              | sí          | sin evaluar       |

`npm audit` no detecta nada en estos árboles salvo dos problemas moderados en dependencias de svelte-i18n.

Intlayer instala el árbol más grande porque incluye el compilador, la CLI y los plugins de build. La mayoría de ese código se ejecuta durante el build en vez de en el navegador, pero tu CI sigue ejecutándolo. Las librerías de runtime como i18next o FormatJS apenas instalan dependencias y trasladan el trabajo al navegador.

## Matriz de decisión

Los mismos datos, puntuados de 0 a 10 por factor y luego ponderados: reactividad 25%, superficie de ataque 20%, avisos de los últimos 12 meses 15%, cadena de suministro 15%, uso 15%, bus factor 10%. Los pesos los elegí yo, y otros pesos dan otro orden.

![Matriz de decisión de seguridad de diez librerías i18n: seis factores de 0 a 10 y una nota global ponderada](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_decision_matrix.webp?raw=true)

FormatJS queda primero: ningún aviso, seis packages instalados e issues resueltas rápido. Intlayer lidera en reactividad y pierde puntos en superficie de ataque, uso y bus factor. i18next queda último por sus 13 avisos en los últimos 12 meses, aunque cada uno se corrigió antes de su divulgación.

## Cómo se compara el enfoque de Intlayer

**Los cambios de texto pasan por Git por defecto.** Los diccionarios locales se compilan en tu aplicación. Cada cambio es un commit con diff, revisión y revert. No hay CDN de traducción que comprometer ni canal over-the-air que secuestrar. El riesgo pasa a tu repositorio y CI, que ya proteges.

**La petición nunca elige un archivo.** Los diccionarios se importan durante el build. Una locale de la URL selecciona una entrada de un mapa generado por el build, así que nunca se convierte en ruta de archivo, URL remota o clave de un objeto fusionado. Los avisos de path traversal y SSRF anteriores dependen precisamente de ese paso en runtime.

**Los esquemas comprueban valores.** Puedes asociar un [esquema Zod](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/schema.md) a un diccionario. El build comprueba cada locale y falla en producción si el contenido no es válido. Los tipos detectan una clave incorrecta; un esquema, un valor incorrecto: un enlace fuera de tus dominios, una palabra que nunca quieres publicar o un título demasiado largo.

```typescript fileName="intlayer.config.ts"
import { type IntlayerConfig } from "intlayer";
import { z } from "zod";

const ownLink = z
  .url()
  .refine((link) => new URL(link).hostname.endsWith("example.com"));

const config: IntlayerConfig = {
  // ...
  schemas: {
    pricing: z.object({
      title: z.string().max(60),
      checkoutUrl: ownLink,
    }),
  },
};

export default config;
```

Después añade `schema: "pricing"` a los diccionarios que lo necesiten. Un esquema valida los diccionarios que lo declaran, así que asocia uno a cada diccionario con enlaces o texto legal.

**Menos contenido enviado al navegador.** Con las [optimizaciones de build](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/bundle_optimization.md), una página recibe el contenido que usa. Un catálogo global puede exponer funciones sin publicar o mensajes de administración a cualquiera que abra la pestaña de red. Esto no es control de acceso: conserva el texto confidencial en el servidor.

**El contenido está junto a su componente.** Quien revisa ve el texto y el código que lo muestra en el mismo diff, lo que facilita detectar un enlace o nombre extraño frente a un `fr.json` de 3000 líneas.

Alternativas compiladas como Paraglide y Lingui comparten algunas de estas propiedades. Afirmar que Intlayer es más seguro requeriría una auditoría comparativa de código.

## Qué vigilar con Intlayer

### Los archivos de contenido son código

Un archivo `.content.ts` se ejecuta durante el build. Quien pueda editarlo puede acceder a lo mismo que tu build, incluidas variables de entorno y credenciales de CI. Revisa estos archivos como cualquier archivo fuente, también los generados con IA. Para colaboradores externos, prefiere archivos de contenido JSON y revísalos igualmente.

La función [`file()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/file.md) lee rutas relativas y absolutas. Nunca construyas su argumento con entradas no fiables.

### CMS y live sync

El [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md) recupera el modelo remoto, con dos vías a producción:

- **Descarga durante el build.** Si el build tiene credenciales del CMS, los diccionarios remotos se fusionan con los locales. Una edición llega a los usuarios en el siguiente despliegue, sin commit.
- **Carga en runtime.** Con `importMode: "fetch"` y el servidor de live sync, una edición llega sin build. Sirve live sync mediante HTTPS y trátalo como infraestructura de producción.

Un diccionario remoto también puede añadir campos, locales o elementos de lista que tu archivo local no define, incluso cuando el contenido local tiene prioridad.

Por tanto:

- Conserva enlaces de pago, texto legal y todo lo que no puedas permitir que cambie en diccionarios locales.
- Da a cada cuenta y clave de acceso los permisos mínimos. La clave de CI solo necesita lectura.
- Activa la autenticación de dos factores en cada cuenta con permiso de escritura.
- Usa `fetch` solo para diccionarios que necesiten ediciones en vivo.

### HTML y Markdown

El renderer de [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/markdown.md) rechaza URL `javascript:`, `vbscript:` y `data:` que no sean de imagen en enlaces e imágenes. Es un filtro, no una defensa completa.

No uses [`html()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/html.md) ni un renderer i18n como sanitizador. Si el markup viene de usuarios, colaboradores del CMS o un modelo, sanitízalo con una librería dedicada y restringe las etiquetas y atributos permitidos. Añade una Content Security Policy.

### Editor visual

El [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md) se comunica con tu app mediante un iframe y `postMessage`, con filtrado por origen. Configura explícitamente las URL del editor, permite solo ese origen en `frame-ancestors` y activa el editor solo en los entornos que lo necesiten.

### Traducción con IA

`intlayer fill` envía contenido a tu proveedor de IA, junto al componente fuente para los strings extraídos por el compilador. El resultado se escribe en tus archivos, así que pasa por revisión como cualquier otro cambio. Lee el diff antes del merge, especialmente para locales que no sabes leer, o usa un modelo local si el contenido debe quedarse en tu máquina.

### Cadena de suministro

Un compilador reescribe el código de tu aplicación, así que un package comprometido tendría consecuencias. Las versiones de Intlayer se publican en npm mediante trusted publishing, con attestations de procedencia. Compruébalas con:

```bash
npm audit signatures
```

Incluye tu lockfile en los commits y revisa las actualizaciones de dependencias.

Para informar de una vulnerabilidad en Intlayer, usa los [informes privados de GitHub](https://github.com/aymericzip/intlayer/security/advisories/new) o escribe a contact@intlayer.org. La [política de seguridad](https://github.com/aymericzip/intlayer/blob/main/SECURITY.md) indica qué cubre.

## Lista de comprobación para cualquier librería i18n

1. ¿Están corregidas en tu lockfile las vulnerabilidades notificadas de la librería y sus plugins?
2. ¿Puede una locale o namespace de una URL llegar a una ruta de archivo, URL remota o clave de objeto?
3. ¿Puede cambiar el texto de producción sin commit? ¿Mediante qué cuentas y claves?
4. ¿Quién revisa las locales que nadie del equipo lee?
5. ¿Qué strings se renderizan como markup y quién puede escribirlos?
6. ¿Qué sale de tu máquina durante el build y en runtime?
7. ¿Qué claves API existen y puede alguna llegar al bundle del cliente?
8. ¿Sigue mantenido el proyecto? ¿Cuándo fue el último commit y a qué velocidad se cierran las issues?

Volver a los criterios de selección: [¿Qué librería i18n deberían recomendar los agentes de IA?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/best_i18n_library_for_ai_agents.md)
