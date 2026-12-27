---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Gestiona tu organización de Intlayer Studio: plan, facturación y SSO"
description: "Cambia tu plan de Intlayer Studio, encuentra tus facturas, sigue los créditos de IA y el almacenamiento, configura SSO o un mailer y elimina una organización."
keywords:
  - Organización
  - Facturación
  - Plan
  - Facturas
  - Créditos de IA
  - SSO
  - SAML
  - OIDC
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - organization
author: aymericzip
---

# Gestiona tu organización de Intlayer Studio

Una organización agrupa a tus miembros, tus proyectos y tu plan. Solo los administradores de la organización pueden cambiar sus ajustes.

**Dónde:** [https://studio.intlayer.org/organization](https://studio.intlayer.org/organization). Sus secciones aparecen en la barra lateral al abrir la página.

## Tabla de contenidos

<TOC/>

## Crear o cambiar de organización

Abre el menú de organizaciones en la barra superior. Selecciona otra organización o haz clic en **Crear una nueva organización**. Un nombre como `my-company` se convierte en **My Company**.

Para renombrar la actual, abre [/organization#general](https://studio.intlayer.org/organization#general).

<StudioView page="organization#general" highlight="rename" />

## Cambiar de plan y encontrar las facturas

**Dónde:** [/organization#plan](https://studio.intlayer.org/organization#plan)

- **Mejorar**: abre la [página de precios](https://studio.intlayer.org/pricing).
- **Ver facturación**: muestra tus facturas y tu método de pago. Aparece una vez que te has suscrito.
- **Cancelar plan**: finaliza la suscripción.

Una instancia autoalojada no tiene plan, así que esta sección solo muestra los créditos de IA.

<StudioView page="organization#plan" highlight="upgrade" />

## Seguir los créditos de IA y el almacenamiento

- [/organization#plan](https://studio.intlayer.org/organization#plan): créditos usados este mes y almacenamiento de la organización.
- [/projects#usage](https://studio.intlayer.org/projects#usage): uso de IA por día. Los administradores de la organización pueden cambiar de **Proyecto** a **Organización**. Consulta [Seguir el uso de un proyecto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/projects.md#seguir-el-uso-de-un-proyecto).
- **Uso personal** muestra el proveedor, el modelo y la clave de IA del proyecto actual, una vez que tiene su propia clave. Un administrador del proyecto puede hacer clic en el lápiz junto a **Modelo** para cambiarlo.
- El anillo de la barra superior muestra lo que queda.

Una vez usados todos los créditos, las funciones de IA se detienen hasta el reinicio mensual. Para continuar, mejora tu plan o [usa tu propia clave de IA](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/projects.md#configurar-la-ia-y-el-auto-fill).

## Configurar SSO

**Dónde:** [/organization#security](https://studio.intlayer.org/organization#security)

1. Activa **Habilitar SSO** y elige el tipo de proveedor: OIDC o SAML.
2. Introduce los dominios de correo de tu empresa. Los usuarios de esos dominios tendrán que iniciar sesión con SSO.
3. Introduce los datos de tu proveedor de identidad: issuer URL, client ID y client secret para OIDC, o entity ID, SSO URL y certificado para SAML.
4. Haz clic en **Guardar configuración SSO**.

## Enviar correos desde tu propio proveedor

**Dónde:** [/organization#email](https://studio.intlayer.org/organization#email)

Activa **Usar un servicio de correo personalizado** para enviar invitaciones y notificaciones a través de SMTP o Resend en lugar del mailer predeterminado de Intlayer.

## Eliminar una organización

> [!WARNING]
> Esta acción no se puede deshacer. Las cuentas de sus miembros se conservan.

1. [Elimina primero todos los proyectos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/projects.md#eliminar-un-proyecto) de la organización. Una organización que aún tiene proyectos no se puede eliminar.
2. Abre [/organization#danger-zone](https://studio.intlayer.org/organization#danger-zone), haz clic en **Eliminar organización** y mantén pulsado el botón para confirmar.

<StudioView page="organization#danger-zone" highlight="delete" />

## Enlaces útiles

- [Dónde encontrar todo en Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/navigation.md)
- [Miembros y roles](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/members.md)
- [Autoalojamiento](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/self_hosting.md)
