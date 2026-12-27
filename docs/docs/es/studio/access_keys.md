---
createdAt: 2026-12-23
updatedAt: 2026-12-26
priority: 6
title: "Claves de acceso: crear y gestionar credenciales de Intlayer Studio"
description: "Crea una clave de acceso de Intlayer Studio, obtén tu client ID y tu client secret, elige sus permisos y después actualízala o elimínala."
keywords:
  - Clave de acceso
  - Client ID
  - Client secret
  - API key
  - Permisos
  - Intlayer Studio
  - CLI
slugs:
  - doc
  - concept
  - studio
  - access-keys
author: aymericzip
---

# Claves de acceso de Intlayer Studio

Una clave de acceso es un **client ID** y un **client secret** que conectan tu aplicación, la CLI o tu CI a un proyecto de Studio.

**Dónde:** [https://studio.intlayer.org/projects#access-keys](https://studio.intlayer.org/projects#access-keys), con el proyecto seleccionado.

## Tabla de contenidos

<TOC/>

## Crear una clave de acceso

> Lo más rápido: [`npx intlayer login`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/login.md) abre Studio y te da las credenciales.

A mano:

<Steps>
<Step number={1} title="Abre las claves de acceso">

Selecciona tu proyecto, abre [Proyecto > Claves de acceso](https://studio.intlayer.org/projects#access-keys) y haz clic en **Crear una clave de acceso**.

<StudioView page="projects#access-keys" highlight="create" />

</Step>
<Step number={2} title="Ponle nombre y define sus límites">

- **Nombre**: una clave por uso (`local`, `ci`, `production`) facilita gestionar una filtración.
- **Expira en**: de 1 día a 3 años, una fecha personalizada o sin vencimiento.
- **Derechos**: consulta [Elegir los derechos](#elegir-los-derechos).
- **Alcance del entorno** y **Alcance del idioma**: limitan la clave a algunos entornos o idiomas. Cada opción solo aparece si el proyecto tiene varios. Una clave limitada a algunos idiomas [no puede escribir diccionarios](#elegir-los-derechos).
- **Direcciones IP permitidas** (opcional): consulta [Restringir las direcciones IP](#restringir-las-direcciones-ip).

</Step>
<Step number={3} title="Copia las credenciales">

Copia el client ID y el client secret en tu archivo `.env`:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

</Step>
<Step number={4} title="Referéncialas en tu configuración">

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
};

export default config;
```

</Step>
</Steps>

> [!WARNING]
> El client secret puede dar acceso de escritura a tu contenido. Guárdalo en el servidor, nunca lo incluyas en un commit y nunca lo expongas al navegador.

## Elegir los derechos

Solo puedes dar a una clave los derechos que tú mismo tienes.

Una clave limitada a algunos idiomas puede leer los diccionarios pero no escribirlos, porque `intlayer push` envía todos los idiomas a la vez. Esto también se aplica a las claves de un miembro limitado a algunos idiomas.

| Categoría     | Derecho           | Marcado por defecto         | Necesario para                                                                                                                             |
| ------------- | ----------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Contenido     | **Diccionarios**  | Sí                          | Hacer push y pull de los diccionarios                                                                                                      |
| Base de datos | **Tablas**        | No                          | Leer o hacer push de las tablas de [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_database.md) |
| Base de datos | **Registros**     | No                          | Leer o escribir registros                                                                                                                  |
| Desarrollo    | **Feature flags** | **Lectura** y **Escritura** | Leer y hacer push de los [feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/feature_flags.md)                   |
| Análisis      | **Análisis**      | No                          | Leer las analíticas, por ejemplo con el [servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/mcp_server.md)        |
| Ajustes       | **Proyecto**      | Sí                          | Hacer push de tu configuración                                                                                                             |

Las categorías **Base de datos**, **Desarrollo** y **Análisis** siguen la barra lateral: si la sección está oculta allí, haz clic en **Ver más opciones** para mostrar sus derechos. Los derechos ya marcados en una categoría oculta aparecen debajo del botón.

## Restringir las direcciones IP

Este límite es opcional: por defecto, una clave funciona desde cualquier dirección. Para definirlo, introduce en **Direcciones IP permitidas** una dirección IPv4 o IPv6, o un rango CIDR, por línea:

```text
203.0.113.7
198.51.100.0/24
2001:db8::/32
```

Las peticiones desde cualquier otra dirección se rechazan con el error `ACCESS_KEY_IP_NOT_ALLOWED`, incluso con un secreto válido.

- Úsalo para clientes con una dirección de salida fija, como un servidor de producción. La mayoría de los runners de CI y de las conexiones domésticas cambian de dirección.
- Si tu servidor también tiene una dirección IPv6, añádela.
- Las direcciones se definen al crear la clave. Para cambiarlas, crea una clave nueva.
- El servidor MCP alojado llama a Studio desde su propia dirección, por lo que una clave restringida no funciona con él.

## Quién puede usar una clave

Una clave actúa como el miembro que la creó. Solo ese miembro puede ver su client secret, actualizarla o eliminarla. Los demás miembros del proyecto, incluidos los administradores, ven su nombre, sus derechos y un secreto enmascarado.

## Actualizar una clave

Haz clic en **Actualizar** en la clave para generar un nuevo client secret. El secreto anterior y las sesiones abiertas con él dejan de funcionar de inmediato, así que actualiza todos los lugares que lo usan. El client ID no cambia.

<StudioView page="projects#access-keys" highlight="refresh" />

## Eliminar una clave

Haz clic en **Eliminar** en la clave y mantén pulsado el botón para confirmar. Esta acción no se puede deshacer: las aplicaciones que la usan pierden el acceso a Studio.

## Preguntas frecuentes

<FAQ>

<Question title="¿Por qué el client secret aparece oculto con asteriscos?">

Otro miembro creó la clave, o no tienes acceso de escritura al proyecto. Solo el creador de una clave ve su secreto completo. Crea tu propia clave.

</Question>
<Question title="¿Por qué está desactivado el botón de creación?">

Necesitas acceso de escritura al proyecto. Pide a un administrador del proyecto que cambie tu rol en [Proyecto > Miembros](https://studio.intlayer.org/projects#members).

</Question>
<Question title="¿Por qué falla intlayer push con un error de permisos?">

Puede que la clave esté limitada a algunos idiomas, o que pertenezca a un miembro que lo está. Crea una clave sin límite de idioma, desde una cuenta con acceso a todos los idiomas.

</Question>
<Question title="¿Por qué recibo ACCESS_KEY_IP_NOT_ALLOWED?">

La clave está limitada a algunas direcciones IP y tu petición viene de otra. Comprueba la dirección de salida de tu servidor y crea una clave que la permita.

</Question>
<Question title="Mi secreto se ha filtrado. ¿Qué hago?">

Actualiza la clave, o elimínala si ya nada la usa, y después actualiza tus variables de entorno.

</Question>

</FAQ>

## Enlaces útiles

- [Dónde encontrar todo en Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/navigation.md)
- [Miembros y roles](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/members.md)
- [`intlayer login`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/login.md)
- [Configuración de autenticación](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md#configuracion-de-autenticacion-(auth-configuration)>)
