---
createdAt: 2026-11-27
updatedAt: 2026-12-01
title: "L'i18n di T3 Code: 370 KB prima del primo pixel"
description: "T3 Code dice che la performance è l'unica cosa su cui non scende mai a compromessi. Poi ha rilasciato le traduzioni. Ho smontato i bundle di produzione: 370 KB di i18n prima del primo pixel per un utente francese, il 63% del catalogo per schermate che non ha aperto, ogni stringa spedita due volte, 18.000 chiamate alla libreria e un link a un investitore di cui nessuno ha parlato."
keywords:
  - T3 Code
  - General Translation
  - gt-react
  - gt-react-native
  - i18next
  - Internazionalizzazione
  - i18n
  - Dimensione del bundle
  - Blog
slugs:
  - blog
  - t3code-i18n-reverse-engineered
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=F47ebkFwBKE
---

# Abbiamo fatto il reverse engineering dell'i18n di T3 Code: la qualità non è più una promessa

Meno di una settimana fa, tutti guardavano la telemetria di T3 Code ([buon riassunto qui](https://news.sulat.com/2026/11/25/t3-code-telemetry/)). T3 Code è l'app open source di Theo Browne per gli agenti di coding. Il punto sulla telemetria riguardava i dati che escono dalla tua macchina. Così ho scavato anch'io nel codice. Questo post parla dei dati che entrano.

Il 12 novembre, T3 Code ha mergiato [#31313](https://github.com/pingdotgg/t3code/pull/31313) e [#33169](https://github.com/pingdotgg/t3code/pull/33169) ed è diventato multilingue: web, desktop e mobile. Due settimane dopo: 10 lingue e 10.298 stringhe. Ho compilato i bundle di produzione e li ho smontati pezzo per pezzo.

<iframe title="Abbiamo fatto il reverse engineering dell'i18n di T3 Code: la qualità non è più una promessa" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/F47ebkFwBKE?autoplay=0&amp;start=864&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Cosa riceve un utente francese:

- **370 KB** di i18n compresso con gzip prima che appaia il primo pixel: un runtime da 39 KB più un catalogo da 331 KB.
- **Più della metà** per schermate che non ha aperto.
- **Ogni stringa due volte**: una in inglese, una in francese.
- Un runtime i18n da **38 KB**, il doppio di react-i18next, anche per gli utenti inglesi.
- Un componente `<T>` che percorre, serializza, calcola l'hash e ricostruisce il suo JSX a ogni render: **circa 29 volte** il costo del semplice JSX. Più **tre patch scritte a mano** al codice compilato della libreria, in due settimane, per impedire ad altre chiamate di ricalcolare l'hash e rifare il parsing delle stringhe a ogni render.
- **18.000 chiamate** alla libreria in tutto il codebase, indicizzate da un hash che si rompe quando qualcuno corregge un refuso.
- Su mobile, **tutte e nove le lingue** in ogni installazione (3,6 MB di bytecode). Meno drammatico, ma pur sempre zavorra.

Theo è anche tra gli investitori dell'azienda dietro quella libreria. Ci arrivo.

> "Lots of apps have gotten bogged down with bad tech decisions and 'slop'. We have not, and we're proud of the performance of T3 Code."
>
> `AGENTS.md` di T3 Code, sotto "Performance without compromise"

[![L'AGENTS.md di T3 Code, evidenziato: "the things we can never compromise on", "2. Performance without compromise", "We have not, and we're proud of the performance of T3 Code", "Make sure all changes are considerate of performance impact"](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_agents_md_performance.webp?raw=true)](https://github.com/pingdotgg/t3code/blob/4cc8f4c44f396ae998a9b8fc744e149e69c4920a/AGENTS.md?plain=1#L33)

È una dichiarazione audace da scrivere nel proprio repo. La performance è nella lista delle cose su cui T3 Code "non può mai scendere a compromessi". Quindi l'ho preso in parola.

Theo ha lasciato una regola anche in quello stesso file:

[![Una nota di Theo nell'AGENTS.md di T3 Code, evidenziata: Channel both "measure twice, cut once" and "yagni"](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_agents_md_note_from_theo.webp?raw=true)](https://github.com/pingdotgg/t3code/blob/4cc8f4c44f396ae998a9b8fc744e149e69c4920a/AGENTS.md?plain=1#L15)

Misura due volte, taglia una. Quindi misuriamo.

> **Disclosure:** Ho creato [Intlayer](https://intlayer.org), una libreria i18n concorrente. Leggi questo post come una nota competitiva, NON come una recensione neutrale.

<TOC/>

## La libreria scelta da T3 Code: GT

T3 Code ha scelto [General Translation](https://github.com/generaltranslation/gt) (GT): `gt-react` su web e desktop, `gt-react-native` su mobile.

GT è più un'azienda che una libreria. Gli SDK sono con licenza MIT e gratuiti. I soldi stanno nella traduzione con l'IA: `gt translate` invia le tue stringhe ai server di GT e le restituisce dalla CDN di GT. L'SDK è la porta d'ingresso.

La promessa è "niente chiavi": il testo inglese _è_ la chiave. Avvolgi il JSX in `<T>`, le stringhe in `gt()`, le costanti in `msg()`:

```tsx
const gt = useGT();

<button title={gt("Discard draft")}>…</button>

<T>Clone <Var>{repo}</Var> and bring the local files git does not track.</T>
```

Poi `gt generate` calcola l'hash di ogni stringa inglese e scrive un grande catalogo per lingua, indicizzato da quell'hash:

```json
{
  "6c6e16b9488f8b91": "Faites défiler pour tout lire.",
  "4bcfa3b976a421cf": "Discussion annexe"
}
```

T3 Code non usa affatto il servizio di traduzione di GT. _"There is no GT cloud"_, dice la sua stessa guida all'i18n. Il team scrive le traduzioni direttamente nel JSON. Tienilo a mente per la sezione sul lock-in.

## #1 Il runtime: 38 KB, pagano tutti

Il runtime viene spedito a ogni utente, a ogni caricamento di pagina. Una libreria i18n rileva la lingua, carica le traduzioni giuste, ripiega su un'altra lingua quando ne manca una e formatta plurali, date e numeri. Quelle più diffuse lo fanno in **5-20 KB compressi con gzip**.

GT mette sette pacchetti sul percorso di avvio di T3 Code: **117 KB minificati, circa 39 KB con gzip**. Anche per gli utenti inglesi.

| Pacchetto                        | Minificato |
| -------------------------------- | ---------: |
| `@generaltranslation/react-core` |    23,4 KB |
| `gt-i18n`                        |    23,4 KB |
| `@generaltranslation/icu`        |    20,1 KB |
| `generaltranslation`             |    16,2 KB |
| `@generaltranslation/format`     |    15,9 KB |
| `@generaltranslation/api`        |    12,4 KB |
| `gt-react`                       |     5,7 KB |

`@generaltranslation/api` è il client per il cloud di GT, endpoint inclusi. T3 Code non usa quel cloud, e il client viene comunque spedito all'avvio.

È il runtime più pesante del benchmark: il doppio di react-i18next, più di dieci volte Lingui.

[![Costo a runtime della sola libreria i18n (gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_library_size.webp?raw=true)](https://github.com/intlayer-org/benchmark-i18n)

### Il testo pesa più della libreria

Una libreria più grande non è per forza più completa. E comunque la libreria è raramente la parte pesante.

Prendi una qualsiasi app. Una tipica libreria i18n pesa circa 20 KB. Il testo mostrato in una pagina, circa 30 KB. Ora impila lo stesso testo per ogni lingua: 30 in inglese, 30 in francese, 30 in spagnolo, e così via. È questa pila a fare il peso.

In T3 Code il divario è ancora più ampio: 39 KB di libreria contro 331 KB di testo francese. Tienilo a mente per la prossima sezione.

### Il team lo sapeva

Il team lo sapeva. La PR originale dà la cifra:

[![PR #31313 di T3 Code: "gt-react adds 35.7 kB gzip (109 kB raw) to the startup closure"](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_pr_31313_cost.webp?raw=true)](https://github.com/pingdotgg/t3code/pull/31313)

L'hanno misurato e accettato. Va bene. I cataloghi sono un'altra storia.

## #2 Il catalogo: 331 KB prima del primo pixel

Quella stessa PR ha misurato anche i cataloghi: _"loaded with a lazy `import()` per locale (3.6 kB each)"_. Vero all'epoca, quando era tradotta solo la pagina delle impostazioni.

Due settimane e 10.000 stringhe dopo, ogni locale è un chunk da **705 KB a 1,16 MB**. Il francese pesa **842 KB grezzi, 331 KB con gzip**. Non puoi non vederli nel bundle analyzer: i dieci blocchi giganti (cerchiati in rosso) non sono funzionalità, sono lingue.

![Treemap della build web di T3 Code, con i dieci cataloghi delle lingue cerchiati](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_web_gt_treemap.webp?raw=true)

E l'app non renderizza nulla finché il catalogo non è arrivato:

```ts fileName="apps/web/src/main.tsx"
export const startup = Promise.all([
  managedAuthShellModule?.then((module) => module.default) ?? null,
  // Chained so settings have usually hydrated; English resolves without a chunk load.
  router.load().then(whenLocaleReady),
]);
```

L'intento è buono: nessuno vuole un flash di inglese. Ma prima del primo frame, un utente inglese scarica 39 KB di i18n. Un utente francese: **370 KB**.

![JavaScript i18n scaricato prima del primo paint, app web (gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_first_paint.webp?raw=true)

Sono **+18% di JavaScript compresso con gzip prima del primo frame** per un utente francese.

Su desktop, Electron lo legge dal disco, quindi nessuno se ne accorge. Sul web, se ne accorgono tutti: app.t3.codes, più ogni browser che si connette a un server T3 tramite Tailscale o un tunnel T3 Connect, che il progetto definisce "core to the product". Spesso da un telefono, via rete.

### Il 63% è per altre schermate

Cosa c'è, dunque, in quei 331 KB? Ho associato ciascuna delle 10.298 voci francesi ai chunk JavaScript che contengono il loro sorgente inglese:

![Chi ha bisogno delle 10.298 stringhe del catalogo francese di T3 Code?](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_catalog_usage.webp?raw=true)

**Solo il 35% è usato all'avvio. Il 63% è per schermate che non hai ancora aperto**: la vista del thread (1.014 stringhe), i controlli del layout dei pannelli (630), le impostazioni di connessione (510), la finestra "add provider" (392)… E 177 stringhe non sono usate affatto dal client.

Per onestà, molti framework per app precaricano una pagina non appena passi sul suo link. Il router di T3 Code (TanStack Router, con `defaultPreload: "intent"`) lo fa per i chunk delle rotte, e la barra laterale delle impostazioni precarica le sue sezioni nello stesso modo. Quindi, anche con testi per pagina, ne scaricheresti comunque una parte, ma in background, dopo il primo frame, e solo per le pagine che indichi. Qui, tutto blocca il primo paint.

È questo il problema di un catalogo per lingua. È un gigantesco store globale, collegato a ogni componente. Ogni `<T>` e `gt()` legge dallo stesso oggetto, quindi nessuna pagina può caricare solo il proprio testo. Per mostrare una pagina, le carichi tutte.

### Li avevano avvisati a gennaio

A gennaio, Theo ha twittato che General Translation aveva fatto passare l'internazionalizzazione da "f\*\*\* this" a "trivial". Abbiamo risposto che la magia ha un costo: un enorme file JSON, caricato a ogni pagina.

[![Il thread di gennaio 2026 di Theo che elogia General Translation, la nostra risposta sul JSON caricato a ogni pagina e la risposta di GT](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_tweet_thread_jan_2026.webp?raw=true)](https://x.com/aymericzip/status/2008882180194492774)

La risposta di GT: _"Actually this doesn't happen (zero json loads) when you visit English pages, and we put a lot of work into optimizing translated pages too!"_

Zero caricamenti JSON sulle pagine inglesi. Vero. Molto lavoro per ottimizzare le pagine tradotte? Dieci mesi dopo, un utente francese scarica ancora 331 KB prima del primo pixel.

### Ogni stringa, due volte

GT trova le traduzioni calcolando l'hash dell'inglese, a runtime. Quindi anche l'inglese deve essere spedito:

```tsx
// What the component contains (English, inside the JS):
<button>{gt("Discard draft")}</button>

// What the runtime does: hash("Discard draft") → "4bcfa3b9…" → look it up in fr.json
<button>Abandonner le brouillon</button>
```

Un utente francese scarica ogni stringa due volte: in inglese dentro i componenti, in francese nel catalogo.

![Contenuto vs libreria vs parser ICU, avvio web (gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_icu_share.webp?raw=true)

**39 KB di inglese** per tutti all'avvio (162 KB grezzi). **331 KB di francese** in aggiunta. Al confronto, tutto il resto della libreria pesa 32 KB. Il peso sta nel contenuto.

## #3 Patchato a ogni render

La dimensione non è l'unico costo. Dodici giorni dopo l'adozione di GT, una PR sulla performance ([#42582](https://github.com/pingdotgg/t3code/commit/9b671699d438ef0cf1d712580228c497baa4dd5f), "thread switches paint the timeline in their first frame") ha dovuto patchare i file `dist/` compilati di GT. I commenti delle patch spiegano perché.

In `patches/gt-i18n@1.0.40.patch`:

> `// T3 patch: msg() hashes its template on every render; the hash ignores variable values.`

> `// T3 patch: text without ICU syntax formats to itself, so skip parsing it on every render.`

In `patches/@generaltranslation__format@0.1.9.patch`:

> `// T3 patch: validity is a pure function of the locale and mapping, and useGT asks on every render.`

Finché T3 Code non l'ha patchato, GT calcolava hash, faceva parsing e validava a ogni render. (Una quarta patch, da [#38982](https://github.com/pingdotgg/t3code/pull/38982), corregge il setter del locale di `gt-react-native` su Android.)

Le patch sono bloccate a versioni esatte, e GT rilascia in fretta: **694 versioni di `gt-react` da luglio 2024**, 20 nell'ultimo mese, la v12 è già in pre-release. A ogni aggiornamento, qualcuno le rifà a mano.

### Cosa fa `<T>` quando renderizza

Quando `<T>Clone <Var>{repo}</Var> and bring the local files.</T>` renderizza, il componente deve:

<Steps spacing="xs">
<Step number={1} title="Percorre">

Percorre l'albero JSX che gli hai passato.

</Step>
<Step number={2} title="Serializza">

Lo serializza in JSON (`["Clone ", { k: "repo" }, …]`).

</Step>
<Step number={3} title="Hash">

Ne calcola l'hash (a meno che non venga passato un `$_hash` precalcolato).

</Step>
<Step number={4} title="Cerca">

Cerca l'hash nel catalogo.

</Step>
<Step number={5} title="Ricostruisce">

Ricostruisce una copia tradotta dei tuoi elementi con `cloneElement`.

</Step>
</Steps>

Ogni volta che i suoi children cambiano.

L'ho misurato con un benchmark: 2.000 paragrafi renderizzati con `react-dom/server`, stesso output francese in entrambi i casi.

![Rendering di 2.000 paragrafi tradotti: JSX semplice 1,1 ms vs il componente T 32 ms](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_react_t_render_cost.webp?raw=true)

Circa **16 µs per `<T>`, quasi 30 volte il JSX semplice.** Non è catastrofico: `<T>` usa la memoizzazione su locale, parametri e children, T3 Code compila con il React Compiler che salta una parte del lavoro, e l'app resta utilizzabile. Questo è un limite superiore: un primo render, o un re-render in cui i children sono cambiati.

Intlayer, Paraglide e i18next saltano questo lavoro. Dichiari il contenuto in anticipo, e il componente lo legge senza attraversare alberi né calcolare hash.

### ICU: uno standard, ma pesante

Perché un parser? Il catalogo è solo JSON: testo, nessuna logica. Qualcosa deve trasformare un plurale scritto come `{count, plural, one {# file} other {# files}}` in qualcosa che l'SDK possa eseguire, così che `t.myKey({ count: 2 })` restituisca «2 files». È il ruolo del parser: fare da ponte tra il formato dei messaggi e la logica dell'SDK.

Il parser dietro questi messaggi è ICU MessageFormat. Sì, ICU è diventato uno standard. Ma è pesante: `@generaltranslation/icu` pesa circa **7 KB con gzip** (20 KB minificati) nella build di T3 Code. Ed è stato progettato per Java e C (ICU4J, ICU4C), non per app JavaScript che spediscono il loro codice sulle reti di tutto il mondo. Pesante, e non sempre efficiente: per questo diverse altre librerie (i18next, vue-i18n, Paraglide, Intlayer) hanno scelto un proprio formato dei messaggi. Ne ho scritto più nel dettaglio:

- [ICU non è adatto al JavaScript lato client](https://intlayer.org/blog/why-icu-is-not-made-for-js)

Quando un team ha bisogno di tre patch in due settimane per impedire alla propria libreria i18n di bruciare CPU, il problema sta nel design della libreria.

## Mobile: nove lingue in tasca (e per lo più va bene)

Su mobile, i cataloghi sono "required on demand":

```ts fileName="apps/mobile/src/i18n/I18nProvider.tsx"
// Required on demand: Metro runs every statically imported module at startup, and only one
// locale's catalog is ever used.
const CATALOGS = {
  es: () => require("./translations/es.json"),
  zh: () => require("./translations/zh.json"),
  // …7 more
};
```

Il `require()` lazy ritarda quando _vengono eseguiti_, ma _vengono spediti_ lo stesso: Metro non fa code splitting, quindi tutti e nove i cataloghi sono nell'app.

![Cataloghi di traduzione dentro il bundle iOS di T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_mobile_catalogs.webp?raw=true)

- **Il 21,7% del bundle JavaScript** (4,86 MB su 22,4 MB) sono traduzioni.
- Come bytecode Hermes, **+3,61 MB** (28,53 → 32,14 MB). L'ho compilato con e senza per verificare.
- Un utente inglese non ne legge nessuna. Tutti gli altri ne leggono un nono.

Su mobile, è un problema minore. L'app si installa una volta sola e tutto è già sul dispositivo, quindi nulla blocca il primo frame, e il cambio di lingua è istantaneo. Nemmeno il lazy loading per pagina cambierebbe molto, visto che Metro spedisce comunque un unico bundle.

L'unico costo reale è la dimensione: 3,6 MB in più in ogni installazione, e in ogni aggiornamento over-the-air (`expo-updates`, `frequentUpdates: true`). Fastidioso, non uno scandalo. Molte app mobili multilingue hanno lo stesso problema.

Una soluzione: **far scaricare all'utente la sua lingua dall'app e salvarla in locale**.

Poi c'è Hermes, che non ha `Intl.Locale`, `Intl.DisplayNames` e `Intl.PluralRules`. GT ne ha bisogno, quindi entrano in scena i polyfill FormatJS. Runtime più polyfill: **609 KB minificati, 178 KB con gzip**. `@formatjs/intl-getcanonicallocales` da solo pesa 162 KB.

## #4 Prigionieri: 18.000 chiamate

### "Niente chiavi" non significa niente lavoro

`<T>` traduce solo [il testo scritto direttamente tra i suoi tag](https://github.com/generaltranslation/gt). Ogni placeholder, etichetta, toast e messaggio di errore ha bisogno della sua chiamata di funzione:

```tsx
const gt = useGT();
<input placeholder={gt("Search threads")} />
<button aria-label={gt("Close panel")} />
toast(gt("Copied to clipboard"));
throw new Error(msg("Connection lost"));
<T>Clone <Var>{repo}</Var> locally</T>
```

Le ho contate: **18.087 chiamate a GT in 1.279 file**, tra web (11.576), mobile (4.934) e pacchetti condivisi più desktop (1.577). Sono **8.954 `gt()`, 6.888 `msg()` e 2.245 `<T>`**, più una regola di lint personalizzata per intercettare quelle che le persone dimenticano.

### Correggi un refuso, perdi nove traduzioni

Poi, la manutenzione. La guida all'i18n di T3 Code contiene gli avvertimenti:

> "The English text in the source must not change by one character: the hash is the key, and tests assert on it."

> "A re-export through a local module hides every string behind it, and the next `gt generate` deletes their keys."

L'inglese è la chiave. Correggi "recieve", e l'hash cambia. La traduzione francese sparisce, e con lei le altre otto. Né errori né avvisi: l'app ripiega sull'inglese.

### Chiavi morte

Le chiavi morte si accumulano comunque. La CLI scansiona intere cartelle, invece di seguire ciò che l'app importa. Dopo due settimane, **177 voci (1,7%)** appartengono a codice che l'app web non spedisce mai, come "Enter a project path." Tutti le scaricano, in ogni lingua. Ricontrollerò tra sei mesi. Ci metto la mano sul fuoco che tra il 5 e il 10% del contenuto caricato sarà orfano.

### Difficile da lasciare

Ricordate: T3 Code non usa il cloud di GT. Ha saltato l'unica cosa che GT vende. Ciò che resta è il pezzo di cui ha meno bisogno: il runtime più pesante del confronto, avvolto attorno a **18.000 punti di chiamata**.

E lasciarlo non sarà economico. I cataloghi sono indicizzati dalla funzione di hash di GT, e il codice è pieno di `<T>`, `gt()` e `msg()`.

## Segui i soldi

Allora, perché GT?

A febbraio, General Translation ha [sponsorizzato un video](https://www.youtube.com/watch?v=RYWrK2hsIB8) sul canale di Theo ("Never mind (OpenAI won again)", 6 febbraio 2026: _"Thank you General Translation for sponsoring!"_).

[![Il sito di General Translation nel segmento sponsorizzato del video di Theo](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/theo_gt_sponsored_video.webp?raw=true)](https://youtu.be/RYWrK2hsIB8?t=100)

Il 10 novembre, GT ha [annunciato un round da 27 milioni di dollari](https://slator.com/general-translation-raises-27-million/) (Seed e Serie A, con la A guidata da a16z). Sei giorni dopo, ha annunciato sul suo blog che Paraglide JS "is now part of General Translation". Anche gli utenti di Paraglide vengono indirizzati nella stessa direzione: GT promette "new, optional paths to GT inference", e paraglidejs.com ora raccomanda GT per tradurre i messaggi.

`gt-react` è passato da 3.300 download settimanali un anno fa a **443.000** la settimana scorsa:

[![Download settimanali npm di gt-react](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_react_npm_downloads.webp?raw=true)](https://www.npmjs.com/package/gt-react)

Il modello di business? Vendere traduzione con l'IA. E la loro CLI accetta solo una chiave GT (`GT_API_KEY`). Nessuna chiave OpenAI o Anthropic portata da te.

Ma allarghiamo lo sguardo. Negli ultimi dodici mesi, react-i18next è stato scaricato quasi **700 milioni** di volte. `gt-react`: **3,4 milioni**. Duecento volte meno.

![Download npm negli ultimi 12 mesi](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/i18n_npm_downloads_yearly.webp?raw=true)

I finanziamenti sono una scommessa sul servizio di traduzione. Se l'SDK regga è un'altra domanda. T3 Code è la più grande risposta pubblica finora.

Ora, la parte che ho anticipato. Quello stesso annuncio di finanziamento ringrazia gli angel investor di GT, e **Theo Browne** è nella lista. Theo non ha scritto le PR che hanno portato GT in T3 Code, lo ha fatto un membro del team, e il post non dice quando ha investito. Ma è la sua app, la sua regola ("measure twice"), e i suoi soldi in GT.

Quindi, qualcuno l'ha misurato su scala reale prima di rilasciarlo?

## Dovresti evitare General Translation?

Probabilmente sì. Saltare i nomi delle chiavi è allettante, ma in T3 Code il conto comprende:

<AccordionGroup>
<Accordion header="Runtime più pesante">

Il runtime più pesante che abbia misurato: 38 KB con gzip, con un client cloud che l'app non usa.

</Accordion>
<Accordion header="Lavoro a ogni render">

Hashing e parsing a ogni render, patchati a mano entro due settimane.

</Accordion>
<Accordion header="Catalogo che blocca il primo paint">

Un catalogo da 331 KB che blocca il primo paint, per lo più per schermate che non hai aperto.

</Accordion>
<Accordion header="Testi spediti due volte">

Ogni stringa spedita due volte per gli utenti non inglesi.

</Accordion>
<Accordion header="18.000 chiamate manuali">

18.000 chiamate manuali.

</Accordion>
<Accordion header="Traduzioni perse per un refuso">

Traduzioni che svaniscono per un refuso.

</Accordion>
<Accordion header="Difficile da abbandonare">

Un codebase difficile da lasciare, saldato all'hash di GT.

</Accordion>
<Accordion header="Costo su mobile">

Su mobile, un costo minore: +3,6 MB di bytecode per lingue che non leggi, più i polyfill Intl.

</Accordion>
</AccordionGroup>

GT non è inutile. Saltare i nomi delle chiavi fa risparmiare tempo, ICU è un vero standard, e la traduzione ospitata è comoda se la compri. Ma GT elimina le chiavi e mantiene il lavoro manuale. Un compilatore può estrarre quel testo in fase di build e spedire a ogni pagina solo il proprio contenuto, nella propria lingua. Costa tempo di build, certo. Preferisco pagare sulla macchina di build che nel browser di ogni utente.

Usare il testo sorgente come chiave, tra l'altro, non è una novità. Lo fa anche Lingui, ma calcola l'hash e compila in fase di build, con un runtime da 3,4 KB. GT fa quel lavoro nel browser, al render.

I tre approcci a confronto:

|                          | i18next (+ react-i18next)                           | GT (gt-react)                                 | Intlayer (react-intlayer)                                                                                       |
| ------------------------ | --------------------------------------------------- | --------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Marcatura delle stringhe | Sostituisci ciascuna con `t("key")`, scrivi il JSON | Avvolgi ciascuna in `<T>`, `gt()` o `msg()`   | Niente con il compilatore, che estrae il testo JSX semplice in fase di build. Oppure `useIntlayer("key")`       |
| Chiave                   | Un nome che scegli tu: `t("thread.scrollHint")`     | Un hash del testo inglese                     | Il compilatore ne costruisce una dalle prime parole, modificabile quando il compilatore la scrive nel sorgente  |
| Layout del catalogo      | Namespace, che puoi caricare per rotta              | Un file per locale, generato dalla CLI        | Un dizionario per componente, per locale; quelli condivisi vengono raggruppati in base alle pagine che li usano |
| Formato dei messaggi     | Sintassi `{{var}}` propria, ICU tramite un plugin   | ICU MessageFormat, analizzato a runtime       | Funzioni di contenuto tipizzate (`insert`, `enu`, `cond`…), ICU opzionale                                       |
| Costo a runtime (gzip)   | 18,3 KB                                             | 38,0 KB                                       | 4,8 KB                                                                                                          |
| Lavoro al render         | Legge una chiave                                    | Percorre, serializza e calcola l'hash del JSX | Legge una chiave                                                                                                |
| Traduzione automatica    | Nessuna integrata: usa qualsiasi strumento o TMS    | Il servizio di GT                             | CLI che usa la tua chiave del provider IA. In locale o in CI                                                    |
| Maturità                 | Dal 2012                                            | Giovane, sostenuta da un vendor di traduzioni | Dal 2024                                                                                                        |
| Commit (30 nov 2026)     | 2.804 + 2.085 (due repo)                            | 4.053 (monorepo `generaltranslation/gt`)      | 8.040 (monorepo `aymericzip/intlayer`)                                                                          |

T3 Code ha misurato GT. Una volta, su una pagina delle impostazioni, con un catalogo da 3,6 kB. Nessuno ha misurato di nuovo quando l'intera app è stata tradotta. Quella seconda misurazione è la parte "measure twice".

## Chi scrive il codice oggi?

La guida di T3 Code stessa dice che la maggior parte dei contributi ora arriva da T3 Code stesso:

> "Of note: Most T3 Code contributions will come from T3 Code itself, often controlled remotely."
>
> `AGENTS.md` di T3 Code, "A note from Theo"

Cioè agenti di coding. Il team è ancora attento al suo codice come un tempo, o il codice generato dall'IA e i soldi dei VC stanno peggiorando il software?

Nel 2026, vuoi che un'azienda sostenuta da VC controlli le tue traduzioni?

## La stessa app, su Intlayer (primi risultati)

Così ho migrato l'app web di T3 Code a Intlayer, sopra lo stesso commit: [`030974a`](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3).

Misurato con Intlayer 9.9.4, in inglese (le altre lingue non sono ancora compilate). In breve:

<AccordionGroup>
<Accordion header="Dimensione del runtime">

Il runtime è 6 volte più leggero con Intlayer.

</Accordion>
<Accordion header="i18n prima del primo frame">

Prima del primo frame, un utente inglese scarica 44 KB di i18n con Intlayer, contro 78 KB con GT. Un utente francese: sempre 44 KB, contro 409 KB.

</Accordion>
<Accordion header="Peso delle pagine e tempo di rendering">

Ogni pagina scarica meno JavaScript (da 2,0 a 2,1 MB, contro 2,2 MB). Ma in inglese GT renderizza ancora per primo: la home è pronta in 578 ms contro 948 ms, le pagine delle impostazioni dal 4 al 17% prima. La mia ipotesi: i dizionari caricati all'avvio da Intlayer sono 19 file separati, mentre l'inglese di GT sta direttamente nei componenti.

</Accordion>
<Accordion header="Tempo di build">

La build richiede 33 secondi con il compilatore di Intlayer, contro 19 secondi con GT. È il passaggio in più: a ogni build, il compilatore analizza ogni componente, ne estrae il testo e inietta le chiamate `useIntlayer()`, in memoria. (L'opzione `compiler.saveComponents` riscrive invece questa trasformazione nei file sorgente. Eseguila una volta, o di tanto in tanto quando arriva nuovo testo: i componenti vengono trasformati per sempre, e il passaggio in più sparisce.)

</Accordion>
</AccordionGroup>

<Columns>
  <Column className="flex flex-col justify-between">

[![Byte i18n prima del primo paint, app web (gzip): General Translation vs. Intlayer, utente inglese e francese](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_first_paint_by_language.webp?raw=true)](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)

_Byte i18n prima del primo paint, app web (gzip)_

  </Column>
  <Column className="flex flex-col justify-between">

[![Treemap della build web di T3 Code su Intlayer, con i chunk dei dizionari caricati all'avvio cerchiati](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_web_intlayer_treemap.webp?raw=true)](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)

_Intlayer: i chunk dei dizionari caricati all'avvio_

  </Column>
</Columns>

> **Nota:** I numeri francesi di Intlayer riutilizzano la misurazione inglese. In Intlayer l'inglese è un dizionario tra gli altri, senza uno strato di traduzione sopra, quindi un utente francese carica i dizionari francesi esattamente come un utente inglese carica quelli inglesi.

## Conclusione

Nemmeno Intlayer è perfetto. Dopo anni a smanettare su questo problema, sono convinto che a dic. 2026 non esista un modo perfetto di fare i18n sul web. Si paga sempre da qualche parte: in richieste e lavoro extra a runtime, o in tempo di build extra per post-elaborare tutto. Intlayer paga soprattutto sulla macchina di build.

Ma GT è una delle peggiori implementazioni che abbia visto. Mi ricorda [Lingo.dev](https://github.com/lingodotdev/lingo.dev), un altro vendor di traduzioni con un SDK generato dall'IA come porta d'ingresso. Lingo.dev rilascia ancora fix, ma sembra in declino: il suo package `lingo.dev` ora avvisa a ogni esecuzione che verrà sostituito, con il supporto che termina a fine 2026.

Per essere onesti, GT è giovane. Con i nuovi soldi, e con quello che l'IA sta cambiando, l'SDK potrebbe migliorare. Sul piano del business, 27 milioni di dollari sono impressionanti, uno dei round più grandi negli strumenti di localizzazione:

![Round di finanziamento negli strumenti di localizzazione: Smartling 160 M$, Lokalise 50 M$, Weglot 45 M€, Smartcat 43 M$, General Translation 27 M$, Lingo.dev 4,2 M$](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/localization_funding_rounds.webp?raw=true)

Penso che GT abbia messo i soldi davanti all'SDK. E vendere traduzioni oggi è uno strano modello di business, quando qualsiasi modello di IA può tradurre le tue stringhe (di nuovo, la CLI di Intlayer funziona con la tua chiave del provider IA).

Sì, una parte di questo articolo è un concorrente frustrato che se la prende con una libreria che ha frainteso la sfida.

L'altra parte se la prende con Theo, ed è più difficile da scrivere. È stato un riferimento per me per anni. Oggi teniamo a cose diverse: pubblica sempre più video, insegue sempre più visualizzazioni e ricavi e presta meno attenzione alla qualità di ciò che rilascia. L'i18n di T3 Code è il caso più chiaro che abbia trovato.

**Disclaimer:** non ho mai usato la web app di GT per gestire le traduzioni. Da fuori sembra fatta bene.

## Fonti

- PR di T3 Code: [#31313](https://github.com/pingdotgg/t3code/pull/31313) (i18n web), [#33169](https://github.com/pingdotgg/t3code/pull/33169) (i18n mobile), [#42582](https://github.com/pingdotgg/t3code/commit/9b671699d438ef0cf1d712580228c497baa4dd5f) (patch GT)
- Documentazione di T3 Code: [`AGENTS.md`](https://github.com/pingdotgg/t3code/blob/09f27413eb7832f01aba8dfac8cbbf9ae611cfa1/AGENTS.md), `docs/internals/14_i18n.md`, `docs/user/telemetry.md`
- Telemetria: [riassunto di Sulat](https://news.sulat.com/2026/11/25/t3-code-telemetry/)
- [Codice sorgente dell'SDK di General Translation](https://github.com/generaltranslation/gt)
- Thread di Theo su GT e le risposte, 5-7 gennaio 2026 (X)
- Video sponsorizzato: ["Never mind (OpenAI won again)"](https://youtu.be/RYWrK2hsIB8?si=yAXU1jjkDuHzuWuh&t=100), Theo - t3.gg, 2026-02-06
- Finanziamento di GT: blog di GT, "Raising $27m to localize the world's best companies" (2026-11-10), [Slator](https://slator.com/general-translation-raises-27-million/)
- Download npm: [api.npmjs.org](https://api.npmjs.org/downloads/range/2025-11-27:2026-11-26/gt-react), [gt-react su npm](https://www.npmjs.com/package/gt-react)
- Lingo.dev: avviso di sostituzione in [lingodotdev/lingo.dev#2272](https://github.com/lingodotdev/lingo.dev/pull/2272)
- [Benchmark delle librerie i18n](https://github.com/intlayer-org/benchmark-i18n)
- [Misurazione di Intlayer su T3 Code](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)
