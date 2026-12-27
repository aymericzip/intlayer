---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Miembros y roles: invita a tu equipo a Intlayer Studio"
description: "Invita a miembros a tu organización de Intlayer Studio, añádelos a un proyecto, elige su rol y limita su acceso a algunos entornos o idiomas."
keywords:
  - Miembros
  - Roles
  - Permisos
  - Equipo
  - Invitación
  - Revisor
  - Acceso de traductor
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - members
author: aymericzip
---

# Miembros y roles en Intlayer Studio

Invita a una persona a la **organización** y después añádela a cada **proyecto** en el que trabaje.

| Nivel        | Dónde                                                                     |
| ------------ | ------------------------------------------------------------------------- |
| Organización | [/organization#members](https://studio.intlayer.org/organization#members) |
| Proyecto     | [/projects#members](https://studio.intlayer.org/projects#members)         |

## Tabla de contenidos

<TOC/>

## Invitar a alguien

<Steps>
<Step number={1} title="Invítalo a la organización">

Abre [Organización > Miembros](https://studio.intlayer.org/organization#members), introduce su correo en **Invitar a un miembro**, elige un rol y haz clic en **Invitar**. Recibe un correo. Si aún no tiene cuenta, se crea una para esa dirección.

Solo los administradores de la organización pueden invitar. El número de miembros depende de tu [plan](https://studio.intlayer.org/pricing).

<StudioView page="organization#members" highlight="invite" />

</Step>
<Step number={2} title="Añádelo al proyecto">

Selecciona el proyecto, abre [Proyecto > Miembros](https://studio.intlayer.org/projects#members), elige a la persona en **Añadir un miembro**, elige un rol y haz clic en **Añadir**.

<StudioView page="projects#members" highlight="add" />

</Step>
</Steps>

## Roles de organización

| Rol               | Puede                                                                          |
| ----------------- | ------------------------------------------------------------------------------ |
| **Administrador** | Gestionar miembros, roles, facturación, SSO y todos los proyectos              |
| **Miembro**       | Pertenecer a la organización y trabajar en los proyectos a los que se le añade |

## Roles de proyecto

| Rol               | Puede                                                                                                                                           |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| **Administrador** | Gestionar los ajustes, los miembros, las claves de acceso y todo el contenido del proyecto, diccionarios incluidos                              |
| **Miembro**       | Crear y editar diccionarios, etiquetas y registros de la base de datos, consultar las analíticas, activar feature flags y ejecutar experimentos |
| **Revisor**       | Leer el contenido y las analíticas, y editar las traducciones de diccionarios y registros de la base de datos, no su idioma de origen           |

Los administradores de la organización tienen los derechos de un administrador de proyecto en todos los proyectos, excepto en los registros de la base de datos, que requieren un rol en el proyecto.

> Solo los administradores pueden eliminar diccionarios y etiquetas.

## Cambiar un rol

Abre la lista de miembros de la organización o del proyecto y elige otro rol en la columna **Rol**. El cambio se guarda de inmediato.

También puedes hacer clic en el avatar de un miembro en la cabecera de la página de la organización o del proyecto. Se abre su perfil, y los administradores pueden cambiar su rol o eliminarlo desde ahí.

Una organización y un proyecto siempre conservan al menos un administrador. Para dejar de ser el último administrador, promueve antes a otra persona.

<StudioView page="projects#members" highlight="role" />

## Limitar a un miembro a algunos entornos o idiomas

Por ejemplo, alguien que solo trabaja en la versión francesa de tu contenido, o un colaborador externo que no debe tocar producción.

1. Abre [Proyecto > Miembros](https://studio.intlayer.org/projects#members).
2. Haz clic en **Configurar acceso** en la fila del miembro. Los administradores del proyecto siempre tienen acceso completo, así que el botón no se muestra para ellos.
3. Selecciona **Restringir a entornos específicos** o **Restringir a idiomas específicos** y marca los que puede usar.
4. Haz clic en **Guardar**.

Un miembro limitado a algunos idiomas solo edita las traducciones de esos idiomas en los diccionarios. No puede crear un diccionario, añadir o quitar un campo, ni cambiar un valor compartido por todos los idiomas. Sus [claves de acceso](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/access_keys.md#elegir-los-derechos) no pueden escribir diccionarios.

Un miembro que no puede usar producción abre Studio en el primer entorno al que tiene acceso.

## Eliminar un miembro

- **De un proyecto**: haz clic en **Eliminar miembro** en [Proyecto > Miembros](https://studio.intlayer.org/projects#members). Sigue en la organización.
- **De la organización**: haz clic en **Eliminar miembro** en [Organización > Miembros](https://studio.intlayer.org/organization#members) y mantén pulsado el botón para confirmar.
- **Desde un perfil**: haz clic en el avatar del miembro en la cabecera de la página y mantén pulsado **Eliminar miembro**. Esto lo elimina del proyecto o de la organización que estás viendo.

Las claves de acceso pertenecen al proyecto, no a la persona. Si el miembro conocía un client secret, [actualiza la clave](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/access_keys.md#actualizar-una-clave).

## Enlaces útiles

- [Dónde encontrar todo en Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/navigation.md)
- [Claves de acceso](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/access_keys.md)
- [Configurar SSO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/organization.md#configurar-sso)
