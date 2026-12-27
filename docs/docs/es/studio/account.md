---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Gestiona tu cuenta de Intlayer Studio: contraseña, 2FA y eliminación"
description: "Cambia tu nombre, avatar o contraseña de Intlayer Studio, activa la 2FA, añade una passkey, conecta GitHub o elimina tu cuenta."
keywords:
  - Cuenta
  - Perfil
  - Contraseña
  - Autenticación de dos factores
  - Passkey
  - Eliminar cuenta
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - account
author: aymericzip
---

# Gestiona tu cuenta de Intlayer Studio

Todos los ajustes personales están en una sola página.

**Dónde:** [https://studio.intlayer.org/profile](https://studio.intlayer.org/profile), o haz clic en tu correo en la parte inferior de la barra lateral y después en **Ver perfil**.

## Tabla de contenidos

<TOC/>

## Cambiar tu nombre o avatar

- **Nombre**: haz clic en **Editar el perfil**.
- **Avatar**: haz clic en la imagen actual y elige un archivo JPEG, PNG, WebP o GIF.

<StudioView page="profile" highlight="rename" />

## Cambiar o restablecer tu contraseña

- **Sabes tu contraseña**: haz clic en **Cambiar la contraseña** en tu perfil, o abre [/auth/password/change](https://studio.intlayer.org/auth/password/change). Marca **Cerrar sesión en mis otros dispositivos** para cerrar tus demás sesiones.
- **Aún no tienes contraseña**, porque te registraste con GitHub, Google u otro proveedor: la misma página te envía por correo un enlace para definir una.
- **La has olvidado**: abre [/auth/password/ask-reset](https://studio.intlayer.org/auth/password/ask-reset) e introduce tu correo. Si el enlace ha caducado, la página ofrece uno nuevo.

## Activar la autenticación de dos factores

1. En **Autenticación de dos factores**, haz clic en **Habilitar autenticación de dos factores** e introduce tu contraseña.
2. Escanea el código QR con tu aplicación de autenticación, o copia la clave en ella, e introduce el código de 6 dígitos.
3. Guarda los códigos de respaldo en un lugar seguro. Si pierdes tu dispositivo, haz clic en **Usar un código de respaldo** al iniciar sesión.

<StudioView page="profile" highlight="two-factor" />

## Añadir una passkey

En **Claves de acceso** (passkeys), añade una passkey para iniciar sesión con tu huella, tu cara o una llave de seguridad en lugar de una contraseña.

## Conectar GitHub, GitLab u otra cuenta

En **Cuentas conectadas**, haz clic en **Conectar** junto al proveedor: Google, GitHub, GitLab, Atlassian, Codeberg, Gitee, LinkedIn o Microsoft.

Para vincular un repositorio a un proyecto, consulta [Conectar un repositorio Git](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/projects.md#conectar-un-repositorio-git).

## Usar varias cuentas

Haz clic en tu correo en la parte inferior de la barra lateral y después en **Añadir otra cuenta**. El mismo menú permite cambiar de cuenta y cerrar la sesión de cada una.

## Eliminar tu cuenta

> [!WARNING]
> Esta acción no se puede deshacer. También se te elimina de todas las organizaciones y proyectos.

Tus organizaciones y proyectos no se eliminan con tu cuenta. Si eres el único administrador de una organización, primero [promueve a otro miembro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/members.md#cambiar-un-rol) o [elimina la organización](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/organization.md#eliminar-una-organizacion). De lo contrario, nadie podrá gestionarla.

1. Abre [tu perfil](https://studio.intlayer.org/profile) y baja hasta la zona de peligro, al final.
2. Haz clic en **Eliminar cuenta**.
3. Escribe tu dirección de correo y mantén pulsado el botón para confirmar.

<StudioView page="profile" highlight="delete" />

## Enlaces útiles

- [Dónde encontrar todo en Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/navigation.md)
- [Miembros y roles](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/studio/members.md)
