---
createdAt: 2025-01-16
updatedAt: 2026-12-29
priority: 9
title: "Significato di i18n: cos'è l'internazionalizzazione? (vs l10n)"
description: "i18n sta per internationalization (internazionalizzazione): i, 18 lettere, n. Cosa copre, come si differenzia da l10n, g11n e t9n, con esempi di codice ed errori comuni."
keywords:
  - significato i18n
  - cosa significa i18n
  - cos'è i18n
  - i18n
  - i18n vs l10n
  - l10n
  - internazionalizzazione
  - localizzazione
  - blog
  - sviluppo web
  - multilingua
  - JavaScript
slugs:
  - blog
  - what-is-internationalization
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us
---

# Significato di i18n: cos'è l'internazionalizzazione e come si differenzia dalla l10n

**i18n** è l'abbreviazione di internationalization (internazionalizzazione): la prima lettera i, l'ultima lettera n e le 18 lettere che stanno in mezzo. Indica il fatto di costruire un software in modo che possa essere adattato a qualsiasi lingua e regione (testi, date, numeri, valute, direzione del testo) senza modificarne il codice.

<iframe title="Tutto sull'i18n: la guida completa all'internazionalizzazione web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Indice

<TOC/>

## Cosa significa i18n?

"i18n" è un numeronimo: una parola abbreviata con la sua prima lettera, il numero di lettere rimosse e la sua ultima lettera. Gli sviluppatori lo usano perché la parola intera è lunga da scrivere. Altri numeronimi comuni sono l10n (localization, localizzazione) e a11y (accessibility, accessibilità).

In pratica, un'app internazionalizzata tiene testi e formati fuori dal codice. Invece di un'etichetta hardcoded:

```jsx
<button>Submit</button>
```

il componente legge una chiave e l'app carica il dizionario giusto per la lingua dell'utente:

```jsx
<button>{t("submit_button")}</button>
```

Per aggiungere il giapponese, aggiungi un dizionario giapponese e lasci il componente così com'è.

## i18n vs l10n, g11n e t9n

| Termine | Sta per              | Cosa copre                                                                                                             | Esempio                                                                              |
| :------ | :------------------- | :--------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------- |
| i18n    | internationalization | Rendere il codice pronto per qualsiasi locale: strings estratte, formattazione per locale, layout da destra a sinistra | Sostituire `<button>Submit</button>` con `t("submit_button")`                        |
| l10n    | localization         | Adattare il prodotto a un locale: testi tradotti, formati locali, immagini, contenuti legali                           | Pubblicare la versione francese con "Envoyer" e le date nel formato giorno/mese/anno |
| g11n    | globalization        | La strategia complessiva per vendere in più mercati, che combina i18n e l10n                                           | Decidere di lanciarsi in Germania e in Giappone, poi fare il lavoro per entrambi     |
| t9n     | translation          | Convertire un testo da una lingua a un'altra. È una parte della l10n                                                   | Tradurre "Submit" in "Envoyer"                                                       |

L'i18n si fa una volta sola, soprattutto da parte degli sviluppatori. La l10n si ripete per ogni nuovo locale, spesso da parte dei traduttori. Pensa all'i18n come alla costruzione di un'auto il cui volante può stare su entrambi i lati, e alla l10n come allo spostamento del volante a destra per vendere l'auto nel Regno Unito.

## Come si presenta l'i18n nel codice

Una versione minima, senza libreria:

```js
const messages = {
  en: { greeting: "Hello, {name}!" },
  fr: { greeting: "Bonjour, {name} !" },
};

const t = (locale, key, params = {}) =>
  messages[locale][key].replace(/\{(\w+)\}/g, (_, name) => params[name]);

t("fr", "greeting", { name: "Ada" }); // "Bonjour, Ada !"

new Intl.DateTimeFormat("fr-FR").format(new Date(2026, 11, 25)); // "25/12/2026"
new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(
  1000.5
); // "1.000,50 €"
```

Le app reali hanno bisogno di altro: plurali, lazy loading per pagina e per locale, chiavi tipizzate, routing per locale. È quello che gestiscono le librerie i18n. Per sceglierne una per il tuo stack:

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/how_to_pick_react_i18n_library.md)
- [Vue e Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/how_to_pick_vue_i18n_library.md)
- [Svelte e SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/how_to_pick_solid_i18n_library.md)
- [Next.js: next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/next-i18next_vs_next-intl_vs_intlayer.md)
- [Angular: ngx-translate vs Angular i18n vs Transloco vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/ngx-translate_vs_angular-i18n_vs_transloco_vs_intlayer.md)
- [Come tradurre la tua app in più lingue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/how_to_translate_an_app.md)

## Cosa va internazionalizzato?

1. Testi: titoli, testo del corpo, pulsanti, placeholder.
2. Messaggi di errore: "Invalid email address" diventa "Indirizzo email non valido" in italiano.
3. Email e notifiche: reset della password, conferme d'ordine, notifiche push.
4. Etichette di accessibilità: i testi `alt` e i valori `aria-label`, in modo che gli screen reader parlino la lingua dell'utente.
5. Numeri: "1,000.50" negli Stati Uniti, "1.000,50" in Germania.
6. Valute: il simbolo, la sua posizione e i separatori cambiano ("$1,000.50" vs "1.000,50 €"). La conversione dell'importo è una scelta di pricing che esula dall'i18n.
7. Unità di misura: 68°F per gli utenti statunitensi, 20°C per quasi tutti gli altri.
8. Direzione del testo: l'arabo e l'ebraico si leggono da destra a sinistra, quindi il layout deve essere specchiato.
9. Date e orari: "12/25/2026, 3:00 PM" negli Stati Uniti, "25/12/2026 15:00" in Francia.
10. Fusi orari: un webinar alle 3:00 PM EST corrisponde alle 8:00 PM GMT per chi lo segue da Londra.

## Perché l'i18n è importante

Chi non legge l'inglese può usare il tuo prodotto solo se parla la sua lingua, e date, prezzi e unità di misura nel formato a cui è abituato si leggono più facilmente senza errori. I motori di ricerca possono anche posizionare ogni versione linguistica nel suo mercato, a patto che URL, tag `hreflang` e `<html lang>` siano configurati correttamente. Consulta [SEO e i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/internationalization_and_SEO.md) e la [guida a hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/hreflang_guide_multilingual_seo.md).

- [SEO e i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/internationalization_and_SEO.md)
- [Guida a hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/hreflang_guide_multilingual_seo.md)

## Sfide comuni dell'i18n

![i18n pain illustration](https://github.com/aymericzip/intlayer/blob/main/docs/assets/pain_i18n.svg)

- Manutenzione: ogni modifica ai contenuti deve arrivare in tutte le lingue, altrimenti le versioni divergono.
- Concatenazione di strings: `"Hello, " + username + "!"` non funziona nelle lingue con un ordine delle parole diverso. Usa dei placeholder come `Hello, {username}!`.
- Plurali: l'inglese ha due forme, l'arabo ne ha sei, il giapponese una. Usa ICU MessageFormat o l'API dei plurali della tua libreria. Consulta [ICU message format](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/icu_message_format.md).
- Lunghezza del testo: le strings tedesche sono spesso più lunghe di quelle inglesi, quindi i pulsanti a larghezza fissa traboccano.
- Codifica: usa UTF-8 ovunque, altrimenti gli alfabeti non latini diventano testo illeggibile.
- Cambio di lingua: gli utenti si aspettano di cambiare lingua senza ricaricare l'app né rifare il login.
- Supporto da destra a sinistra: aggiungere l'RTL in ritardo significa rifare il layout.
- Significato culturale: icone, colori e gesti non hanno lo stesso significato ovunque.

- [ICU message format](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/icu_message_format.md)

## Best practice

- Pianifica l'i18n fin dal primo commit. Aggiungerla dopo significa andare a caccia di strings hardcoded in tutta la codebase.
- Usa una libreria. Plurali, interpolazione e formattazione sono problemi già risolti.
- Non lasciare alcun testo hardcoded nei componenti. Una regola di lint può imporlo.
- Usa le API `Intl` per date, numeri, valute ed elenchi invece di formattarli a mano. Consulta [formattazione di date, orari e numeri](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/date_time_number_formatting_locales.md).
- Intercetta le traduzioni mancanti nella CI, prima che arrivino agli utenti. Consulta [rilevare le traduzioni mancanti](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/detecting_missing_translations.md).
- Dai contesto ai traduttori: screenshot, un editor visuale o un ambiente di anteprima evitano traduzioni che non entrano nella UI.

- [Formattazione di date, orari e numeri](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/date_time_number_formatting_locales.md)
- [Rilevare le traduzioni mancanti](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/detecting_missing_translations.md)

## File di traduzione vs un CMS

Per un blog o un sito marketing, un CMS come WordPress, Wix o Drupal di solito gestisce più lingue senza configurazioni aggiuntive. Per un'applicazione con logica di business, i contenuti tendono a stare in file di traduzione dentro la codebase, gestiti da una libreria i18n.

I file di traduzione hanno un difetto: una modifica ai contenuti richiede una modifica al codice e un deploy. Spostare i contenuti in un CMS headless risolve il problema, ma ha i suoi costi:

- Non tutti i CMS supportano bene più lingue, quindi plugin e soluzioni di ripiego si accumulano.
- I locale vanno configurati due volte, una nel CMS e una nell'app.
- I contenuti divisi tra CMS e codice sono più difficili da mantenere coerenti.
- I piani CMS premium e gli add-on i18n costano.

Scegli in base a chi modifica i contenuti. Se lo fanno gli sviluppatori, i file nel repository bastano. Se lo fa un team di contenuti, prevedi un CMS o un editor collegato ai tuoi file di traduzione.

## Domande frequenti

<FAQ>

<Question title="Cosa significa i18n?">

Internationalization, cioè internazionalizzazione. Il "18" sostituisce le 18 lettere tra la prima "i" e l'ultima "n" della parola inglese.

</Question>

<Question title="Come si pronuncia i18n?">

Di solito si legge "i-diciotto-n" (in inglese "i-eighteen-n"). Alcuni dicono semplicemente "internazionalizzazione".

</Question>

<Question title="Qual è la differenza tra i18n e l10n?">

L'i18n prepara il codice a supportare qualsiasi locale. La l10n (localizzazione) adatta il prodotto a un locale specifico, traducendo i testi e applicando i formati locali.

</Question>

<Question title="L'i18n è la stessa cosa della traduzione?">

No. La traduzione (t9n) riguarda solo il testo. L'i18n copre anche plurali, date, numeri, valute, direzione del testo e la struttura del codice che rende tutto questo sostituibile.

</Question>

<Question title="Si può aggiungere l'i18n a un'app esistente in un secondo momento?">

Sì, ma costa di più che partire con l'i18n fin dall'inizio: ogni string hardcoded va trovata ed estratta, e i layout pensati per una sola lingua spesso vanno rivisti per testi più lunghi o per alfabeti da destra a sinistra.

</Question>

</FAQ>
