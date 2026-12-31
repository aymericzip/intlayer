---
createdAt: 2026-12-23
updatedAt: 2026-12-31
priority: 6
title: "Gestire i contenuti in Intlayer Studio: dizionari e traduzioni"
description: "Crea, modifica, traduci, unisci ed elimina dizionari in Intlayer Studio, modifica i contenuti sul tuo sito e organizzali con tag, raccolte e varianti."
keywords:
  - Dizionari
  - Traduzioni
  - Gestione dei contenuti
  - Editor visivo
  - Tag
  - Raccolte
  - Varianti
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - content
author: aymericzip
---

# Gestire i contenuti in Intlayer Studio

I contenuti vivono nei dizionari. Modificali da un elenco, traducili fianco a fianco o modificali direttamente sul tuo sito.

| Pagina                                                | Usala per                                          |
| ----------------------------------------------------- | -------------------------------------------------- |
| [/](https://studio.intlayer.org)                      | Vedere l'avanzamento delle traduzioni e cosa manca |
| [/dictionary](https://studio.intlayer.org/dictionary) | Trovare, creare, modificare ed eliminare dizionari |
| [/translate](https://studio.intlayer.org/translate)   | Tradurre più dizionari in un'unica pagina          |
| [/editor](https://studio.intlayer.org/editor)         | Modificare i contenuti sul tuo sito in esecuzione  |

Tutte e quattro usano l'ambiente selezionato nella barra in alto. Controllalo prima di modificare.

> I membri del progetto possono creare e modificare dizionari, ma solo gli admin possono eliminarli. I revisori modificano le traduzioni, non la lingua di origine. Vedi [Membri e ruoli](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/members.md#ruoli-del-progetto).

## Indice dei contenuti

<TOC/>

## Aggiungere dizionari

- **Dal tuo codice**: esegui [`npx intlayer dictionary push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/push.md).
- **Da Studio**: apri [/dictionary](https://studio.intlayer.org/dictionary), fai clic su **Crea** e inserisci una chiave. La tua applicazione legge il dizionario tramite questa chiave.

<StudioView page="dictionary" highlight="create" />

## Riordinare le colonne di un elenco

Trascina l'intestazione di una colonna a sinistra o a destra, oppure una riga del menu **Colonne** quando l'elenco ne ha uno. Da tastiera, porta il focus sull'intestazione e premi `Alt + Shift + ←` o `→`. Il browser ricorda l'ordine di ogni elenco.

## Importare ed esportare un elenco

Fai clic su **Esporta JSON** nella barra degli strumenti di un elenco per scaricarne gli elementi. Scegli cosa contiene il file:

| Scelta                           | Elementi esportati                                                                       |
| -------------------------------- | ---------------------------------------------------------------------------------------- |
| **Tutti i dati**                 | Tutti gli elementi, in tutte le pagine dell'elenco                                       |
| **Filtri della pagina**          | Gli elementi che corrispondono alla ricerca e ai filtri. Appare quando ne usi almeno uno |
| **Selezione**                    | Le righe selezionate. Appare quando almeno una riga è selezionata                        |
| **Limita il numero di elementi** | Al massimo il numero inserito                                                            |

**Importa JSON** legge un file esportato dalla stessa pagina. Controlla il numero di elementi, poi fai clic su **Importa**. Un elemento già esistente viene aggiornato, gli altri vengono aggiunti e nulla viene eliminato. Alla fine, la finestra elenca gli elementi che non è stato possibile importare.

| Elenco                          | Un elemento viene aggiornato se coincide                     | Permesso richiesto per importare               |
| ------------------------------- | ------------------------------------------------------------ | ---------------------------------------------- |
| Dizionari, collezioni, varianti | L'ID, oppure chiave, item e variante                         | Modificare i contenuti, senza limiti di lingua |
| Tag                             | La chiave                                                    | Modificare i tag                               |
| Glossario                       | Il termine. I termini della configurazione vengono mantenuti | Modificare il glossario                        |
| Funnel                          | Il nome                                                      | Modificare gli analytics                       |
| Record di una tabella           | L'ID                                                         | Modificare i record                            |

Tabelle, asset, feature flag ed esperimenti si possono esportare, ma non importare. L'esportazione degli asset contiene i loro dati, non i file delle immagini.

## Modificare un dizionario

Fai clic su un dizionario [nell'elenco](https://studio.intlayer.org/dictionary), oppure apri `/dictionary/<dictionary-key>`. La pagina ha queste schede:

- **Contenuto**: i campi e le loro traduzioni.
- **Dettagli**: titolo, descrizione, tag, posizione e tipo.
- **Metadati**: dati aggiuntivi come uno slug o una data.

Modifica i campi, poi fai clic su **Salva le modifiche**. Passa il mouse sul pulsante per rivedere ogni modifica prima di salvare. **Annulla modifiche** torna alla versione salvata.

Il tuo sito mostra il nuovo contenuto alla build successiva, o subito con [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/live-sync.md).

## Tradurre i contenuti

- **Un dizionario**: nella scheda **Contenuto**, filtra su **Mancanti**, poi digita le traduzioni o usa i pulsanti IA per compilare una riga o una colonna. Controlla i valori dell'IA prima di salvare.
- **Più dizionari**: apri [/translate](https://studio.intlayer.org/translate), modifica, poi fai clic su **Salva tutto**.
- **Automaticamente**: attiva l'[auto-fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/projects.md#configurare-l'ia-e-l'auto-fill). Il pulsante **Stato della traduzione** compare allora nella barra in alto e mostra i job in corso.

La traduzione con IA usa i [crediti IA](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/organization.md#seguire-crediti-ia-e-spazio) della tua organizzazione, a meno che il progetto non abbia una propria chiave IA.

<StudioView page="translate" />

## Definire il glossario

Apri [/glossary](https://studio.intlayer.org/glossary) per scegliere come l'IA traduce i nomi dei tuoi prodotti e i termini chiave. La pagina è nascosta nella barra laterale finché non selezioni **Glossario** in **Sezioni visibili**.

Fai clic su **Aggiungi un termine**, poi inserisci la traduzione in ogni lingua. Seleziona **Non tradurre** per un termine da lasciare invariato, come il nome di un marchio. **Significato** aiuta l'IA quando una parola ha più significati.

| Origine            | Dove modificarlo                                                                                                                                                                                                   |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Studio**         | In questa pagina                                                                                                                                                                                                   |
| **Configurazione** | In [`ai.glossary`](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md#configurazione-ia-(ai)>) di `intlayer.config.ts`, poi esegui `npx intlayer config push`. Sola lettura in Studio |

Se entrambi dichiarano lo stesso termine, prevale la configurazione.

- Gli **admin** aggiungono, modificano ed eliminano termini.
- I **membri** aggiungono e modificano termini. Un membro limitato ad alcune lingue ha su queste i permessi di un revisore.
- I **revisori** modificano le traduzioni delle loro lingue, tranne la lingua di origine. Possono anche aggiungere un termine per queste lingue.

> I termini aggiunti in Studio si applicano alle traduzioni fatte da Intlayer: l'auto-fill e `intlayer fill` con il tuo account Intlayer. Se esegui `fill` con `@intlayer/ai` e la tua chiave, si applica solo il glossario della configurazione.

Un nuovo termine non modifica le traduzioni esistenti.

## Modificare i contenuti sul tuo sito

Apri [/editor](https://studio.intlayer.org/editor). Studio mostra la tua applicazione: tieni premuto su un testo, o fai `Ctrl`/`⌘` + clic, per modificare il suo dizionario.

La pagina richiede l'URL dell'applicazione nella [configurazione del progetto](https://studio.intlayer.org/projects#configuration) e il package `@intlayer/editor` nella tua applicazione. Vedi la [guida di configurazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md#installare-i-pacchetti-dell'editor-e-di-analytics).

<StudioView page="editor" />

## Eliminare dizionari

- **Uno**: aprilo e fai clic su **Elimina dizionario**, poi tieni premuto il pulsante per confermare.
- **Più di uno**: selezionali [nell'elenco](https://studio.intlayer.org/dictionary), fai clic su **Elimina**, poi tieni premuto il pulsante per confermare.

Eliminare un dizionario in Studio non elimina il file `.content` nel tuo codice.

## Unire i duplicati

Se due dizionari condividono la stessa chiave, compare un pulsante **Unisci** sopra [l'elenco](https://studio.intlayer.org/dictionary). Scegli quale tenere: i suoi valori hanno la precedenza e l'altro viene eliminato.

## Organizzare con tag, raccolte e varianti

| Pagina                                                | Usala per                                                                                                                                                                     |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [/tags](https://studio.intlayer.org/tags)             | Raggruppare i dizionari e dare istruzioni all'IA, come un tono                                                                                                                |
| [/collection](https://studio.intlayer.org/collection) | Gestire elenchi di elementi che condividono una chiave. Vedi [Collections](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/collections.md) |
| [/variants](https://studio.intlayer.org/variants)     | Gestire più versioni dello stesso contenuto. Vedi [Variants](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/variants.md)                  |

Queste pagine possono essere nascoste dalla barra laterale. Vedi [Mostrare una sezione nascosta](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/navigation.md#mostrare-una-sezione-nascosta).

## Caricare immagini

Apri [/assets](https://studio.intlayer.org/assets), fai clic su **Carica immagine**, poi su **Copia l'URL** per usare l'immagine nei tuoi contenuti.

Usa la barra di ricerca per trovare un'immagine per nome e **Modalità di visualizzazione** per passare da griglia a elenco.

### Mostrare un'immagine diversa per lingua

In un progetto multilingue, dopo ogni caricamento si apre **Lingue**. Per un'immagine esistente, fai clic sull'icona **Lingue** sulla sua scheda. Fai clic su **Aggiungi immagine** accanto a una lingua per impostarne l'immagine.

Fai clic su **Ingrandisci** su un'immagine per sfogliarne le versioni: prima l'immagine predefinita, poi ogni lingua, che puoi sostituire o rimuovere da lì.

L'URL che usi nei contenuti non cambia. L'immagine viene scelta in questo ordine:

1. Il search param `locale`: `https://…/image.png?locale=fr`
2. Il cookie `INTLAYER_LOCALE` del visitatore
3. L'immagine predefinita

`fr-CA` usa l'immagine di `fr` se non ne ha una. Se l'URL era già in uso prima che aggiungessi una lingua, le cache possono servire l'immagine precedente fino a un'ora.

> Un browser invia il cookie solo al dominio per cui è stato impostato. Se il tuo sito e l'API di Intlayer sono su domini diversi (sempre così con la versione hosted), aggiungi `?locale=` all'URL.

## Domande frequenti

<FAQ>

<Question title="Perché il mio dizionario non è nell'elenco?">

Controlla il progetto e l'ambiente nella barra in alto, poi i filtri dell'elenco. Se il dizionario esiste solo nel tuo codice, prima fai il push.

</Question>
<Question title="Perché non posso modificare o salvare un dizionario?">

Per creare e modificare dizionari serve il ruolo **Admin** o **Membro** nel progetto. I revisori possono modificare solo le traduzioni, non la lingua di origine, e un membro limitato ad alcune lingue modifica solo quelle. Alcuni campi sono anche in sola lettura perché provengono dal tuo codice.

</Question>
<Question title="Devo usare un dizionario o una tabella di database?">

Usa i dizionari per i testi della tua interfaccia e le [tabelle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_database.md#dizionario-o-tabella?) per i tuoi dati, come prodotti o articoli.

</Question>

</FAQ>

## Link utili

- [Dove trovare tutto in Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/navigation.md)
- [Configurazione di Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)
- [Feature flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/feature_flags.md)
