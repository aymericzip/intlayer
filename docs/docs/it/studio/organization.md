---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Gestire l'organizzazione Intlayer Studio: piano, fatturazione e SSO"
description: "Cambia piano in Intlayer Studio, trova le fatture, segui crediti IA e spazio, configura l'SSO o un mailer personalizzato ed elimina un'organizzazione."
keywords:
  - Organizzazione
  - Fatturazione
  - Piano
  - Fatture
  - Crediti IA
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

# Gestire la tua organizzazione Intlayer Studio

Un'organizzazione raggruppa i tuoi membri, i tuoi progetti e il tuo piano. Solo gli admin dell'organizzazione possono cambiarne le impostazioni.

**Dove:** [https://studio.intlayer.org/organization](https://studio.intlayer.org/organization). Le sue sezioni compaiono nella barra laterale quando apri la pagina.

## Indice dei contenuti

<TOC/>

## Creare o cambiare organizzazione

Apri il menu dell'organizzazione nella barra in alto. Seleziona un'altra organizzazione o fai clic su **Crea nuova organizzazione**. Un nome come `my-company` diventa **My Company**.

Per rinominare quella corrente, apri [/organization#general](https://studio.intlayer.org/organization#general).

<StudioView page="organization#general" highlight="rename" />

## Cambiare piano e trovare le fatture

**Dove:** [/organization#plan](https://studio.intlayer.org/organization#plan)

- **Aggiorna**: apre la [pagina dei prezzi](https://studio.intlayer.org/pricing).
- **Vedi fatturazione**: mostra le fatture e il metodo di pagamento. Compare dopo che ti sei abbonato.
- **Annulla piano**: termina l'abbonamento.

Un'istanza self-hosted non ha un piano, quindi questa sezione mostra solo i crediti IA.

<StudioView page="organization#plan" highlight="upgrade" />

## Seguire crediti IA e spazio

- [/organization#plan](https://studio.intlayer.org/organization#plan): crediti usati questo mese e spazio dell'organizzazione.
- [/projects#usage](https://studio.intlayer.org/projects#usage): utilizzo dell'IA per giorno. Gli admin dell'organizzazione possono passare da **Progetto** a **Organizzazione**. Vedi [Seguire l'utilizzo di un progetto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/projects.md#seguire-l'utilizzo-di-un-progetto).
- **Utilizzo personale** mostra il provider IA, il modello e la chiave del progetto corrente, quando ha una chiave propria. Un admin del progetto può fare clic sulla matita accanto a **Modello** per cambiarlo.
- L'anello nella barra in alto mostra quanto resta.

Una volta usati tutti i crediti, le funzionalità IA si fermano fino al reset mensile. Per continuare, passa a un piano superiore o [usa la tua chiave IA](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/projects.md#configurare-l'ia-e-l'auto-fill).

## Configurare l'SSO

**Dove:** [/organization#security](https://studio.intlayer.org/organization#security)

1. Attiva **Abilita SSO** e scegli il tipo di provider: OIDC o SAML.
2. Inserisci i domini email della tua azienda. Gli utenti con questi domini dovranno accedere con SSO.
3. Inserisci i dati del tuo identity provider: URL dell'issuer, client ID e client secret per OIDC, oppure entity ID, URL SSO e certificato per SAML.
4. Fai clic su **Salva configurazione SSO**.

## Inviare email dal tuo provider

**Dove:** [/organization#email](https://studio.intlayer.org/organization#email)

Attiva **Usa un mailer personalizzato** per inviare inviti e notifiche tramite SMTP o Resend invece del mailer predefinito di Intlayer.

## Eliminare un'organizzazione

> [!WARNING]
> L'operazione è irreversibile. Gli account dei suoi membri vengono conservati.

1. [Elimina prima tutti i progetti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/projects.md#eliminare-un-progetto) dell'organizzazione. Un'organizzazione che ha ancora progetti non può essere eliminata.
2. Apri [/organization#danger-zone](https://studio.intlayer.org/organization#danger-zone), fai clic su **Elimina organizzazione**, poi tieni premuto il pulsante per confermare.

<StudioView page="organization#danger-zone" highlight="delete" />

## Link utili

- [Dove trovare tutto in Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/navigation.md)
- [Membri e ruoli](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/members.md)
- [Self-hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md)
