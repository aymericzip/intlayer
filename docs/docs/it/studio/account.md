---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Gestire l'account Intlayer Studio: password, 2FA ed eliminazione"
description: "Cambia nome, avatar o password in Intlayer Studio, attiva l'autenticazione a due fattori, aggiungi una passkey, collega GitHub o elimina il tuo account."
keywords:
  - Account
  - Profilo
  - Password
  - Autenticazione a due fattori
  - Passkey
  - Eliminare account
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - account
author: aymericzip
---

# Gestire il tuo account Intlayer Studio

Tutte le impostazioni personali si trovano in un'unica pagina.

**Dove:** [https://studio.intlayer.org/profile](https://studio.intlayer.org/profile), oppure fai clic sulla tua email in fondo alla barra laterale, poi su **Visualizza profilo**.

## Indice dei contenuti

<TOC/>

## Cambiare nome o avatar

- **Nome**: fai clic su **Modifica il profilo**.
- **Avatar**: fai clic sull'immagine attuale e scegli un file JPEG, PNG, WebP o GIF.

<StudioView page="profile" highlight="rename" />

## Cambiare o reimpostare la password

- **Conosci la tua password**: fai clic su **Cambia password** nel tuo profilo, oppure apri [/auth/password/change](https://studio.intlayer.org/auth/password/change). Seleziona **Esci dagli altri miei dispositivi** per chiudere le altre sessioni.
- **Non hai ancora una password**, perché ti sei registrato con GitHub, Google o un altro provider: la stessa pagina ti invia per email un link per impostarne una.
- **L'hai dimenticata**: apri [/auth/password/ask-reset](https://studio.intlayer.org/auth/password/ask-reset) e inserisci la tua email. Se il link è scaduto, la pagina ne propone uno nuovo.

## Attivare l'autenticazione a due fattori

1. In **Autenticazione a due fattori**, fai clic su **Abilita autenticazione a due fattori** e inserisci la password.
2. Scansiona il codice QR con la tua app di autenticazione, o copiaci la chiave, e inserisci il codice a 6 cifre.
3. Conserva i codici di backup in un posto sicuro. Se perdi il dispositivo, fai clic su **Usa un codice di backup** al momento dell'accesso.

<StudioView page="profile" highlight="two-factor" />

## Aggiungere una passkey

In **Passkey**, aggiungi una passkey per accedere con l'impronta digitale, il volto o una chiave di sicurezza invece di una password.

## Collegare GitHub, GitLab o un altro account

In **Account collegati**, fai clic su **Connetti** accanto al provider: Google, GitHub, GitLab, Atlassian, Codeberg, Gitee, LinkedIn o Microsoft.

Per collegare un repository a un progetto, vedi [Collegare un repository Git](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/projects.md#collegare-un-repository-git).

## Usare più account

Fai clic sulla tua email in fondo alla barra laterale, poi su **Aggiungi un altro account**. Lo stesso menu permette di passare da un account all'altro e di uscire da ciascuno.

## Eliminare il tuo account

> [!WARNING]
> L'operazione è irreversibile. Vieni anche rimosso da tutte le organizzazioni e i progetti.

Le tue organizzazioni e i tuoi progetti non vengono eliminati insieme all'account. Se sei l'unico admin di un'organizzazione, prima [promuovi un altro membro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/members.md#cambiare-un-ruolo) o [elimina l'organizzazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/organization.md#eliminare-un'organizzazione). Altrimenti nessuno potrà gestirla.

1. Apri [il tuo profilo](https://studio.intlayer.org/profile) e scorri fino alla zona di pericolo in fondo.
2. Fai clic su **Elimina account**.
3. Digita il tuo indirizzo email, poi tieni premuto il pulsante per confermare.

<StudioView page="profile" highlight="delete" />

## Link utili

- [Dove trovare tutto in Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/navigation.md)
- [Membri e ruoli](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/members.md)
