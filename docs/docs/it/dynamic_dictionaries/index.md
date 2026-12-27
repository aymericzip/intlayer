---
createdAt: 2026-06-12
updatedAt: 2026-12-26
priority: 8
title: "Dizionari dinamici: collezioni e varianti"
description: Panoramica delle funzionalità dei dizionari dinamici di Intlayer, collezioni e varianti, per creare contenuti i18n flessibili e guidati a runtime.
keywords:
  - Dizionari dinamici
  - Collezioni
  - Varianti
  - Intlayer
  - Internazionalizzazione
slugs:
  - doc
  - concept
  - dynamic-dictionaries
history:
  - version: 9.10.0
    date: 2026-12-07
    changes: "Aggiunti l'ottimizzazione del build e il comportamento di caricamento"
  - version: 9.1.0
    date: 2026-06-26
    changes: "Unione dei record dinamici nelle varianti, `variant` ora accetta una stringa o un oggetto"
  - version: 9.0.0
    date: 2026-06-12
    changes: "Rilascio della funzionalità dei dizionari dinamici"
author: aymericzip
---

# Dizionari dinamici

Due campi di metadati di primo livello permettono a una chiave di avere più di un dizionario statico. Si dichiarano nel file di contenuto, senza funzione wrapper.

| Funzionalità                                                                                                    | Campo di metadati                      | Selettore in `useIntlayer`                     |
| --------------------------------------------------------------------------------------------------------------- | -------------------------------------- | ---------------------------------------------- |
| [Collezioni](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/collections.md) | `item: N`                              | `{ item: N }`                                  |
| [Varianti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/variants.md)      | `variant: "name"` _o_ `variant: { … }` | `{ variant: "name" }` _o_ `{ variant: { … } }` |

Entrambi si combinano con l'argomento locale e supportano il caricamento lazy tramite `importMode`.

## Quando usare cosa

- **Collezioni**: elenco ordinato di elementi gestiti in file separati (voci di FAQ, articoli di blog, prodotti).
- **Varianti**: alternative di contenuto con nome o strutturate:
  - una variante **stringa** per test A/B, banner stagionali o feature flag;
  - una variante **oggetto** per record di Studio, contenuti specifici per utente o qualsiasi contenuto indirizzato da un insieme di campi (i precedenti «record dinamici»).

> Il precedente campo `meta` per contenuti indicizzati per record fa ora parte di `variant`: passa un **oggetto** a `variant`.

## Disambiguazione del selettore

Una chiave può dichiararli entrambi (es. una collezione i cui elementi hanno una variante). Ordine di risoluzione:

```
variant → item
```

Quindi `{ variant: "promo" }` su una chiave variante × item restituisce tutti gli elementi promo come array, e aggiungere `{ item: 2 }` lo restringe a una singola voce.

## Domande frequenti

<FAQ>

<Question title="Più file di contenuto possono condividere la stessa chiave di dizionario?">

Sì. I file semplici con la stessa `key` vengono uniti in un unico dizionario, e `priority` decide quale valore vince in caso di conflitto. Aggiungere `item` o `variant` invece tiene separati i file: `item` costruisce una lista che leggi per intero o una voce alla volta, e `variant` fornisce alternative tra cui ne viene selezionata una.

</Question>

<Question title="Come carico contenuto tradotto tramite ID del database in React o Next.js?">

Vanno bene entrambi i campi. Usa `item: "<record id>"` quando i record formano una lista, come prodotti o post, e leggine uno con `useIntlayer("products", { item: id })`. Usa un `variant` a oggetto quando più campi identificano una voce, come `{ id, userId }`. Un ID sconosciuto restituisce `null`. Vedi [collections](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/collections.md).

</Question>

</FAQ>
