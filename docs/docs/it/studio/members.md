---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Membri e ruoli: invitare il team in Intlayer Studio"
description: "Invita membri nella tua organizzazione Intlayer Studio, aggiungili a un progetto, scegli il loro ruolo e limita il loro accesso ad alcuni ambienti o lingue."
keywords:
  - Membri
  - Ruoli
  - Permessi
  - Team
  - Invito
  - Revisore
  - Accesso per traduttori
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - members
author: aymericzip
---

# Membri e ruoli in Intlayer Studio

Invita una persona nell'**organizzazione**, poi aggiungila a ogni **progetto** su cui lavora.

| Livello        | Dove                                                                      |
| -------------- | ------------------------------------------------------------------------- |
| Organizzazione | [/organization#members](https://studio.intlayer.org/organization#members) |
| Progetto       | [/projects#members](https://studio.intlayer.org/projects#members)         |

## Indice dei contenuti

<TOC/>

## Invitare qualcuno

<Steps>
<Step number={1} title="Invitalo nell'organizzazione">

Apri [Organizzazione > Membri](https://studio.intlayer.org/organization#members), inserisci la sua email in **Invita un membro**, scegli un ruolo e fai clic su **Invita**. Riceve un'email. Se non ha ancora un account, ne viene creato uno per quell'indirizzo.

Solo gli admin dell'organizzazione possono invitare. Il numero di membri dipende dal tuo [piano](https://studio.intlayer.org/pricing).

<StudioView page="organization#members" highlight="invite" />

</Step>
<Step number={2} title="Aggiungilo al progetto">

Seleziona il progetto, apri [Progetto > Membri](https://studio.intlayer.org/projects#members), scegli la persona in **Aggiungi un membro**, scegli un ruolo e fai clic su **Aggiungi**.

<StudioView page="projects#members" highlight="add" />

</Step>
</Steps>

## Ruoli dell'organizzazione

| Ruolo      | Può                                                                        |
| ---------- | -------------------------------------------------------------------------- |
| **Admin**  | Gestire membri, ruoli, fatturazione, SSO e tutti i progetti                |
| **Membro** | Far parte dell'organizzazione e lavorare sui progetti a cui viene aggiunto |

## Ruoli del progetto

| Ruolo        | Può                                                                                                                             |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| **Admin**    | Gestire impostazioni, membri, chiavi di accesso e tutti i contenuti del progetto, dizionari compresi                            |
| **Membro**   | Creare e modificare dizionari, tag e record del database, leggere le analytics, attivare i feature flag ed eseguire esperimenti |
| **Revisore** | Leggere i contenuti e le analytics e modificare le traduzioni di dizionari e record del database, non la loro lingua di origine |

Gli admin dell'organizzazione hanno i diritti di un admin di progetto su tutti i progetti, tranne sui record del database, che richiedono un ruolo nel progetto.

> Solo gli admin possono eliminare dizionari e tag.

## Cambiare un ruolo

Apri l'elenco dei membri dell'organizzazione o del progetto e scegli un altro ruolo nella colonna **Ruolo**. La modifica viene salvata subito.

Puoi anche fare clic sull'avatar di un membro nell'intestazione della pagina dell'organizzazione o del progetto. Si apre il suo profilo, e gli admin possono cambiare il ruolo o rimuovere il membro da lì.

Un'organizzazione e un progetto mantengono sempre almeno un admin. Per lasciare il ruolo se sei l'ultimo admin, prima promuovi qualcun altro.

<StudioView page="projects#members" highlight="role" />

## Limitare un membro ad alcuni ambienti o lingue

Ad esempio, qualcuno che lavora solo sulla versione francese dei tuoi contenuti, o un collaboratore esterno che non deve toccare la produzione.

1. Apri [Progetto > Membri](https://studio.intlayer.org/projects#members).
2. Fai clic su **Configura l'accesso** sulla riga del membro. Gli admin del progetto hanno sempre accesso completo, quindi per loro il pulsante non viene mostrato.
3. Seleziona **Limita agli ambienti specifici** o **Limita alle lingue specifiche** e spunta quelli che può usare.
4. Fai clic su **Salva**.

Un membro limitato ad alcune lingue modifica nei dizionari solo le traduzioni di quelle lingue. Non può creare un dizionario, aggiungere o rimuovere un campo, né cambiare un valore condiviso da tutte le lingue. Le sue [chiavi di accesso](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/access_keys.md#scegliere-i-diritti) non possono scrivere dizionari.

Un membro che non può usare la produzione apre Studio sul primo ambiente a cui ha accesso.

## Rimuovere un membro

- **Da un progetto**: fai clic su **Rimuovi membro** in [Progetto > Membri](https://studio.intlayer.org/projects#members). Resta nell'organizzazione.
- **Dall'organizzazione**: fai clic su **Rimuovi membro** in [Organizzazione > Membri](https://studio.intlayer.org/organization#members), poi tieni premuto il pulsante per confermare.
- **Da un profilo**: fai clic sull'avatar del membro nell'intestazione della pagina, poi tieni premuto **Rimuovi membro**. Così viene rimosso dal progetto o dall'organizzazione che stai visualizzando.

Le chiavi di accesso appartengono al progetto, non alla persona. Se il membro conosceva un client secret, [aggiorna la chiave](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/access_keys.md#aggiornare-una-chiave).

## Link utili

- [Dove trovare tutto in Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/navigation.md)
- [Chiavi di accesso](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/access_keys.md)
- [Configurare l'SSO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/organization.md#configurare-l'sso)
