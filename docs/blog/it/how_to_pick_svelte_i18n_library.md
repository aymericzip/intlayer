---
createdAt: 2026-09-16
updatedAt: 2026-12-10
priority: 8
title: "i18n per Svelte e SvelteKit: la migliore libreria nel 2027"
description: "svelte-i18n, Paraglide, Tolgee, wuchale e Intlayer a confronto per Svelte 5 e SvelteKit: dimensione del bundle, leak, types delle chiavi e SSR, con i dati del benchmark."
keywords:
  - migliore libreria i18n svelte
  - svelte i18n
  - sveltekit i18n
  - internazionalizzazione svelte
  - localizzazione svelte
  - svelte-i18n
  - Paraglide
  - Tolgee
  - typesafe-i18n
  - wuchale
  - Intlayer
  - confronto librerie i18n svelte
slugs:
  - blog
  - how-to-pick-svelte-i18n-library
author: aymericzip
---

# La migliore libreria i18n per Svelte con SvelteKit e Vite: come scegliere nel 2027

Svelte non include nulla per l'i18n. Nessun `$t`, nessuna primitiva di locale, nessun formato di messaggio. Ogni opzione è una scelta di terze parti, e l'ecosistema Svelte è quello in cui l'i18n a compile-time si è spinta più avanti, quindi i candidati differiscono tra loro più che in React o Vue.

Questa guida copre Vite + Svelte e SvelteKit. I numeri provengono dal [benchmark per Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/svelte.md) eseguito il 5 dicembre 2026: la stessa app Vite + Svelte con 10 pagine e 10 locale, costruita con ciascuna libreria.

- [Benchmark per Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/svelte.md)

## Risposta breve

Queste scelte di default coprono la maggior parte dei progetti.

- **Avete una SPA Vite su `svelte-i18n` e funziona**: tenetela. È l'opzione più documentata e legge ICU. Però ogni catalogo di locale viene inviato per intero: nel benchmark, il 90% del testo tradotto in una pagina apparteneva ad altre pagine.
- **Siete su SvelteKit**: scegliete una libreria che mantenga il locale per richiesta, non in uno store a livello di modulo. Paraglide e Intlayer lo gestiscono. Con `svelte-i18n` il wiring è a vostro carico (vedi la sezione SvelteKit più sotto).
- **Le vostre traduzioni arrivano in formato ICU da un TMS o da un'agenzia**: `svelte-i18n`, oppure Tolgee se volete l'editing in contesto. Entrambe leggono ICU nativamente.
- **Volete il runtime più piccolo e accettate file generati nel repository**: Paraglide. La sua libreria pesa 1.8 KB, ma tutti i locale di un messaggio vengono inviati con la pagina.
- **Volete chiavi tipizzate e il minimo JavaScript per pagina, senza file generati nel repository**: Intlayer. In modalità dinamica ha aggiunto 11.2 KB per pagina rispetto all'app senza i18n, il valore più basso del gruppo.

## Indice

<TOC/>

## Sei domande a cui rispondere prima di confrontare le librerie

1. **SPA con Vite o SvelteKit?** In una SPA uno store a livello di modulo va bene. Su SvelteKit viene condiviso tra le richieste sul server, e questo cambia la rosa dei candidati (vedi la sezione SvelteKit).
2. **Chi scrive le traduzioni?** Sviluppatori, un TMS, un'agenzia che consegna strings ICU o una pipeline AI. `svelte-i18n` e Tolgee parlano ICU. Paraglide e `typesafe-i18n` usano una sintassi propria. Adattatevi al fornitore.
3. **Quanti locale e quante pagine?** Due locale e cinque pagine possono inviare tutto. Dieci locale e quaranta route no, e la differenza tra cataloghi a runtime e messaggi compilati diventa il costo principale.
4. **Avete bisogno di types sulle chiavi?** `$_("cart.totl")` è un errore a runtime in `svelte-i18n`. Le librerie a compile-time lo trasformano in un errore di tipo per costruzione.
5. **Store di Svelte 4 o rune di Svelte 5?** Le rune cambiano la sintassi dello stato del locale, non il problema della condivisione. Ma `$state` in un file `.ts` compila in una semplice variabile, quindi il runtime della libreria deve supportare le rune se siete su Svelte 5.
6. **Potete accettare file generati nel repository?** Paraglide e `typesafe-i18n` generano entrambi JavaScript o TypeScript nel vostro albero dei sorgenti. Alcuni team lo accettano, altri si ritrovano con conflitti di merge su ogni branch parallelo.

Scrivete le risposte. Tutto ciò che segue fa riferimento a esse.

## Il panorama in un'immagine

L'i18n per Svelte è arrivata più tardi rispetto a React o Vue, ed è passata direttamente alle ondate a compile-time.

![Storia delle librerie i18n JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="Dizionari a runtime (dal 2019 al 2020): svelte-i18n, sveltekit-i18n">

Cataloghi JSON, ICU parsato nel browser tramite `intl-messageformat`, locale in store a livello di modulo (`$locale`, `$_`). Le più adottate e ben documentate, con il wiring SSR a vostro carico.

</Accordion>
<Accordion header="Types generati (dal 2020 al 2022): typesafe-i18n">

Un generatore osserva i cataloghi ed emette accessor tipizzati (`$LL.cart.total()`). Modello solido, file generati nel repository, e il repository ha visto poca attività di recente.

</Accordion>
<Accordion header="Compilatore e contenuti co-locati (dal 2022 al 2026): Paraglide, wuchale, Intlayer">

Paraglide compila ogni messaggio in una funzione esportata, così il bundler elimina con il tree-shaking ciò che una route non chiama mai. `wuchale` estrae le strings dal markup durante la build. Intlayer dichiara i contenuti per componente e genera types e dizionari per componente.

</Accordion>
</AccordionGroup>

La [storia dell'i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/history_of_i18n.md) approfondisce ogni ondata nel dettaglio.

- [Storia dell'i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/history_of_i18n.md)

## La decisione che conta di più: dove vivono i contenuti e quando vengono caricati

Due scelte strutturali spiegano la maggior parte delle differenze di bundle tra le configurazioni:

- **Contenuti centralizzati o per componente.** Un unico `locales/en.json` per l'app, oppure una dichiarazione per componente.
- **Import statico o dinamico.** Tutto all'avvio, oppure il locale attivo (e idealmente la route attiva) recuperato on demand.

Il grafico stima il payload per un'app teorica da 1 a 10 pagine, tradotta in 1-10 locale, con circa 30 KB di testo per pagina.

![Leak teorico di contenuti per architettura](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.webp?raw=true)

`svelte-i18n` si colloca di default in alto a sinistra: `register("fr", () => import("./fr.json"))` vi dà il caricamento dinamico per locale, ma il catalogo di un locale è un unico oggetto e caricarlo significa caricare il testo di tutte le pagine. Paraglide segue la strada opposta: ogni messaggio è un export a sé, quindi il tree-shaking elimina l'asse delle pagine, ma non c'è caricamento per locale. Intlayer gestisce l'asse delle pagine con le dichiarazioni per componente e l'asse dei locale con gli import dinamici.

Se la vostra risposta alla domanda 3 è stata "molte pagine", date a questa sezione più peso che a qualsiasi preferenza di API. L'articolo su [i18n per componente vs centralizzata](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/per-component_vs_centralized_i18n.md) analizza il lato manutenzione dello stesso compromesso.

- [i18n per componente vs centralizzata](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/per-component_vs_centralized_i18n.md)

## I candidati

![Ecosistema delle librerie i18n per Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| Libreria          | Modello dei contenuti                | Types delle chiavi           | Formato dei messaggi             | Dimensione libreria (gzip) |
| :---------------- | :----------------------------------- | :--------------------------- | :------------------------------- | :------------------------- |
| `svelte-i18n`     | Cataloghi JSON per locale            | No (unione scritta a mano)   | ICU                              | 16.6 KB                    |
| `@tolgee/svelte`  | Centralizzato, editing in contesto   | No                           | ICU                              | 13.0 KB                    |
| `svelte-intlayer` | `.content.ts` accanto al componente  | Generati, attivi di default  | Intlayer (+ ICU tramite adapter) | 3.8 KB                     |
| Paraglide         | Funzioni di messaggio generate       | Generati                     | Proprietario                     | 1.8 KB                     |
| `wuchale`         | Estratti dal markup durante la build | Non servono (nessuna chiave) | Proprietario                     | Non misurata               |
| `typesafe-i18n`   | Moduli TS generati                   | Generati                     | Proprietario                     | Non incluso nel benchmark  |

La dimensione della libreria è lo store più l'accessor in un componente vuoto, dopo bundling e minificazione. Da sola dice poco: il runtime di Paraglide è piccolo perché il codice viene generato nel vostro repository. Quello che gli utenti scaricano è la libreria più i contenuti della pagina, ed è ciò che misura la tabella successiva.

### Cosa scarica davvero una pagina

Stessa app, misurata per pagina. L'app senza i18n pesa 31.5 KB di JavaScript (gzip). "JS aggiuntivo" è il miglior risultato ottenuto da ciascuna libreria tra quattro strategie di caricamento. Le colonne dei leak usano il caricamento dinamico senza namespace, oppure l'unica modalità supportata da una libreria.

| Libreria         | JS aggiuntivo per pagina (strategia migliore) | Contenuti di altre pagine | Contenuti di altri locale         |
| :--------------- | :-------------------------------------------- | :------------------------ | :-------------------------------- |
| Intlayer         | +11.2 KB                                      | 58.7%                     | 19.3%                             |
| `@tolgee/svelte` | +17.5 KB                                      | 90.0%                     | 0%                                |
| `svelte-i18n`    | +24.4 KB                                      | 90.0%                     | 23.1%                             |
| Paraglide        | +29.4 KB                                      | 63.1%                     | 50.0% (nessuna modalità dinamica) |
| `wuchale`        | +46.8 KB                                      | 89.8%                     | Non misurato                      |

Versioni: `svelte-i18n` 4.0.1, `@tolgee/svelte` 7.4.0, Paraglide 3.5.0, `wuchale` 0.26.7, `svelte-intlayer` 9.10.0. Tolgee, `svelte-i18n` e `wuchale` hanno risultati parziali in alcune modalità. I [risultati grezzi](https://github.com/intlayer-org/benchmark-i18n/tree/main) includono ogni pagina e ogni locale.

- [Risultati grezzi](https://github.com/intlayer-org/benchmark-i18n/tree/main)

Leggete la colonna delle altre pagine rispetto a una soglia minima: l'app senza i18n arriva già al 61.6%, perché questa SPA Vite raggruppa nello stesso bundle il markup di tutte le pagine. Intlayer e Paraglide restano su quella soglia, quindi aggiungono quasi nulla da altre pagine. Le librerie basate su cataloghi arrivano al 90%. Sull'asse dei locale, Tolgee è stata l'unica allo 0%, e Paraglide invia tutti i locale di ogni messaggio.

Le tabelle non tengono conto dei costi di workflow. Paraglide genera codice nel vostro repository, il che significa un passaggio di rigenerazione prima di ogni commit e conflitti di merge sui file generati. Intlayer richiede un plugin per il bundler (`vite-intlayer`), quindi non può funzionare in un setup senza build.

## i18n su SvelteKit: un locale per richiesta

In una SPA Vite, uno store a livello di modulo è corretto: una scheda, un utente, un locale. Su SvelteKit lo stesso modulo gira sul server per ogni visitatore, quindi un locale impostato durante una richiesta viene letto dalla successiva, e la richiesta B viene renderizzata nella lingua della richiesta A. Il bug si manifesta solo con traffico concorrente, ed è per questo che tende ad arrivare in produzione.

Come lo gestisce ciascun candidato:

- **`svelte-i18n`**: lo store è a livello di modulo. Leggete il locale in `hooks.server.ts`, lo passate tramite `locals` e `load`, poi fate voi il `setContext`.
- **Paraglide**: include un'integrazione SvelteKit che gestisce il routing, e legge il locale a ogni chiamata di messaggio invece che da uno store condiviso.
- **Intlayer**: un segmento di route opzionale `[[locale=locale]]`, il rilevamento del locale da header e cookie in `hooks.server.ts`, e `setupIntlayer(data.locale)` nel root layout, che mette il locale nel context. La [guida SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_svelte_kit.md) illustra ogni file.

- [Guida SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_svelte_kit.md)

Risolvete due questioni di routing prima di scegliere la libreria: se il locale predefinito ha un prefisso (`/en/about` o `/about`), e da dove la prima richiesta legge il locale (URL, cookie o `Accept-Language`). Entrambe contano per la SEO più della libreria stessa.

## Attività dei commit

I commit mostrano quanto lavoro riceve ogni progetto. I monorepo contano ogni package che pubblicano, quindi leggete il numero come un segnale di attività, non di qualità.

<GithubCommits repositories="kaisermann/svelte-i18n,tolgee/tolgee-js,codingcommons/typesafe-i18n,opral/paraglide-js,wuchalejs/wuchale,aymericzip/intlayer" />

## Download npm

<NpmDownloads packages="svelte-i18n,@tolgee/svelte,typesafe-i18n,@inlang/paraglide-js,wuchale,svelte-intlayer" period="last-6-months" />

I download misurano l'inerzia. Una libreria pubblicata anni fa viene ancora installata da ogni progetto che l'ha scelta allora e da ogni esecuzione della CI, e gli assistenti AI suggeriscono le librerie che hanno visto più spesso durante l'addestramento, il che aggiunge altri download.

## Abbinate le vostre risposte a una libreria

<AccordionGroup>
<Accordion header="SPA Vite, team piccolo, pochi locale">

`svelte-i18n`. È l'opzione più documentata, `$_` si legge in modo naturale nel markup, e `register` insieme a `waitLocale()` copre il lazy loading per locale. Subordinate il first paint a `isLoading`, altrimenti vedrete lampeggiare le chiavi grezze. Se l'app potrebbe avere un server in futuro, mettete il locale nel context di Svelte fin dal primo giorno invece di affidarvi allo store di modulo; ora non costa nulla e vi evita in seguito un bug che compare solo in produzione.

</Accordion>
<Accordion header="Le traduzioni arrivano da un TMS o da un'agenzia che consegna ICU">

`svelte-i18n` è nativo ICU tramite `intl-messageformat`, quindi si collega direttamente alla maggior parte dei fornitori. Anche Tolgee legge ICU. Paraglide e `typesafe-i18n` usano una sintassi propria e richiedono una conversione. Intlayer legge ICU tramite il suo adapter `svelte-i18n`, che lascia i vostri cataloghi così come sono. Il suo formato `.content.ts` usa una propria sintassi per i plurali, quindi una pipeline ICU dovrebbe passare dall'adapter.

</Accordion>
<Accordion header="La type safety non è negoziabile">

Qualsiasi soluzione tranne un setup base con `svelte-i18n`, in cui l'unica tipizzazione è un'unione scritta a mano che si disallinea subito dal JSON. `typesafe-i18n`, Paraglide e Intlayer generano tutti i types a partire dai contenuti. Verificate l'attività del repository di `typesafe-i18n` prima di legarci una codebase. L'articolo sul [rilevamento delle traduzioni mancanti](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/detecting_missing_translations.md) confronta cosa rileva ciascuna in fase di build.

- [Rilevamento delle traduzioni mancanti](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/detecting_missing_translations.md)

</Accordion>
<Accordion header="Non volete file generati nel repository">

Questo esclude Paraglide e `typesafe-i18n`. `svelte-i18n` e Intlayer tengono il loro output in `node_modules` o in una directory di build; con Intlayer i file `.content.ts` sono sorgenti scritti a mano, mentre i dizionari compilati e i types vivono in `.intlayer/` e sono ignorati.

</Accordion>
<Accordion header="Le traduzioni saranno prodotte da un'AI">

In questo caso il JSON centralizzato non ha più un consumatore che lo giustifichi. Contenuti co-locati più una CLI che completa i locale mancanti sono la strada più breve. Il comando `fill` di Intlayer funziona con la vostra API key (OpenAI, Anthropic, Mistral, Gemini) o con un modello locale, e traduce solo ciò che è cambiato. Tolgee vende traduzione AI in hosting, e il README di Paraglide ora rimanda a General Translation per lo stesso lavoro.

</Accordion>
</AccordionGroup>

## Dove ogni libreria mostra i suoi limiti

- **`svelte-i18n`**: il runtime più pesante del gruppo, nessun type sulle chiavi, nessuna suddivisione per pagina, e uno store a livello di modulo che su SvelteKit si propaga tra le richieste a meno di configurare voi il context.
- **Tolgee**: nessun type sulle chiavi, nessuna suddivisione per pagina (90% di contenuti di altre pagine), il suo punto di forza è l'editing in contesto.
- **`typesafe-i18n`**: un processo watcher, file generati nel repository e un repository con poca attività recente.
- **Paraglide**: file generati committati nel repository e rigenerati prima di ogni push, conflitti di merge su branch paralleli, tutti i locale di un messaggio vengono inviati insieme a esso, e il locale viene risolto a ogni chiamata invece di essere letto da uno store. Da novembre 2026 il progetto appartiene a General Translation.
- **`wuchale`**: idea di estrazione interessante, ancora acerba. Solo risultati parziali nel benchmark Svelte, problemi di reattività in quello React e documentazione scarna.
- **Intlayer**: plugin di build obbligatorio, ecosistema più piccolo, ICU solo tramite l'adapter, e contenuti distribuiti nella codebase per progettazione, quindi esportare un unico JSON per un traduttore richiede del tooling. In modalità dinamica il benchmark ha comunque trovato il 19.3% di contenuti di altri locale in una pagina.

## Come si presenta ogni opzione nel codice

Lo stesso componente, un riepilogo del carrello con un titolo e un plurale, scritto con ciascun candidato. Confrontate dove vivono i contenuti, come viene memorizzato il locale e cosa sa il type checker.

<Tabs defaultTab="svelte-i18n">
  <Tab label="svelte-i18n" value="svelte-i18n">

  <Tabs group="locale">
  <Tab value="en" label="Inglese">

```json fileName="src/locales/en.json"
{
  "cart": {
    "title": "Your cart",
    "items": "{count, plural, one {# item} other {# items}}"
  }
}
```

  </Tab>
  <Tab value="fr" label="Francese">

```json fileName="src/locales/fr.json"
{
  "cart": {
    "title": "Votre panier",
    "items": "{count, plural, one {# article} other {# articles}}"
  }
}
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { _ } from "svelte-i18n";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{$_("cart.title")}</h2>
  <p>{$_("cart.items", { values: { count } })}</p>
</section>
```

ICU tramite `intl-messageformat`, locale in uno store a livello di modulo. `$_` accetta qualsiasi string; l'unica tipizzazione è un'unione che scrivete a mano.

  </Tab>
  <Tab label="Paraglide" value="paraglide">

  <Tabs group="locale">
  <Tab value="en" label="Inglese">

```json fileName="messages/en.json"
{
  "cart_title": "Your cart",
  "cart_items": "{count} items"
}
```

  </Tab>
  <Tab value="fr" label="Francese">

```json fileName="messages/fr.json"
{
  "cart_title": "Votre panier",
  "cart_items": "{count} articles"
}
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { m } from "$lib/paraglide/messages.js";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{m.cart_title()}</h2>
  <p>{m.cart_items({ count })}</p>
</section>
```

Ogni messaggio è una funzione generata e tipizzata, eliminata dal tree-shaking se non viene mai chiamata. La cartella `paraglide/` viene generata nel vostro repository, e il locale viene letto a ogni chiamata invece che da uno store.

  </Tab>
  <Tab label="typesafe-i18n" value="typesafe-i18n">

  <Tabs group="locale">
  <Tab value="en" label="Inglese">

```ts fileName="src/i18n/en/index.ts"
import type { BaseTranslation } from "../i18n-types";

const en = {
  cart: {
    title: "Your cart",
    items: "{count} item{{s}}",
  },
} satisfies BaseTranslation;

export default en;
```

  </Tab>
  <Tab value="fr" label="Francese">

```ts fileName="src/i18n/fr/index.ts"
import type { Translation } from "../i18n-types";

const fr = {
  cart: {
    title: "Votre panier",
    items: "{count} article{{s}}",
  },
} satisfies Translation;

export default fr;
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import LL from "$i18n/i18n-svelte";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{$LL.cart.title()}</h2>
  <p>{$LL.cart.items({ count })}</p>
</section>
```

Accessor tipizzati generati da un processo watcher. Il modello è solido; i file generati vivono nel repository e il progetto è poco attivo di recente.

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/lib/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({ it: "Il tuo carrello", en: "Your cart", fr: "Votre panier" }),
    items: t({
      it: plural({ one: "{{count}} articolo", other: "{{count}} articoli" }),
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  let { count }: { count: number } = $props();
  const content = useIntlayer("cart-summary");
</script>

<section>
  <h2>{$content.title}</h2>
  <p>{$content.items(count)}</p>
</section>
```

Tutti i locale in un unico file accanto al componente. `useIntlayer` restituisce uno store leggibile, quindi `$content` è l'auto-sottoscrizione che già conoscete, e il locale è tenuto nel context (sicuro per l'SSR) invece che in un singleton di modulo.

  </Tab>
</Tabs>

Usate già `svelte-i18n`? L'[adapter di compatibilità `@intlayer/svelte-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/svelte-i18n.md) crea un alias del package a livello di bundler, così `$_`, `$date`, `$number` e le vostre chiavi piatte continuano a funzionare mentre Intlayer serve i contenuti.

- [Adapter di compatibilità `@intlayer/svelte-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/svelte-i18n.md)

## Prima di scegliere definitivamente

**Verificate l'attività del repository.**

Commit, tempi di risposta alle issue, e se l'ultima release minor è di quest'anno. Un buon design senza manutentore è una migrazione in attesa.

**Non scegliete in base ai download su npm.**

La libreria più installata è quella uscita per prima, non quella adatta a una codebase Svelte del 2027. I download misurano la storia, non l'adeguatezza.

![Classifica delle librerie i18n JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**Chiedetevi chi paga il manutentore, e cosa vende.**

Due dei candidati Svelte portano a un'azienda che vende traduzione:

- Paraglide: è entrato in General Translation il 16 novembre 2026, e il suo README ora raccomanda GT per tradurre i file di messaggi.
- Tolgee: la libreria è il punto d'ingresso alla piattaforma di Tolgee.

I manutentori hanno bisogno di finanziamenti, e le sponsorizzazioni sono il modo in cui sopravvive gran parte dell'open source. Però influenzano la roadmap: un'azienda che fattura per parola ospitata o per parola elaborata ha pochi motivi per rendere gratuita la traduzione all'interno della vostra toolchain. Intlayer non fa pagare per parola. `intlayer fill` chiama il modello con la vostra chiave, e il [CMS self-hosted](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md) non ha limiti di postazioni, parole o progetti.

- [CMS self-hosted](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md)

**È pronta per gli agenti AI?**

Gli agenti fanno ancora fatica con l'i18n: dimenticano locale, inventano chiavi e mescolano sintassi di messaggi. La libreria include [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/agent_skills.md) o un [server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/mcp_server.md) perché l'agente possa elencare, completare e testare i contenuti? E il caricamento dei contenuti è ottimizzato di default, o qualcuno deve rivedere namespace e lazy import ogni trimestre?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/agent_skills.md)
- [Server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/mcp_server.md)

**Rilevamento dei contenuti inutilizzati.**

I cataloghi crescono e basta. La build di Intlayer elimina i campi inutilizzati e li registra nei log (`build.purge`). Paraglide ci arriva per architettura, dato che una funzione di messaggio mai chiamata viene eliminata dal tree-shaking. Tutte le altre lasciano a voi la pulizia.

**Developer experience.**

Il tempo per arrivare alla prima string tradotta, il supporto nell'editor ([estensione VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md) con hover e go-to-definition), un [compilatore](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compiler.md) che estrae le strings hardcoded dai vostri componenti, e un modo per permettere a chi non sviluppa di modificare i contenuti ([editor visuale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)) senza una pull request.

- [Estensione VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md)
- [Compilatore](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compiler.md)
- [Editor visuale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)

## Domande frequenti

<FAQ>

<Question title="svelte-i18n è ancora la scelta di default giusta nel 2027?">

Per una SPA Vite con un catalogo piccolo, sì. È l'opzione più documentata e la compatibilità ICU conta per molti team. Su SvelteKit o oltre qualche decina di pagine, i suoi costi (niente types, niente suddivisione, store condiviso) iniziano a sommarsi.

</Question>

<Question title="Quale libreria i18n per Svelte è sicura con l'SSR di SvelteKit?">

Una che mantenga il locale per richiesta: Paraglide lo risolve a ogni chiamata, Intlayer lo tiene nel context di Svelte. Funziona anche `svelte-i18n`, una volta che passate voi il locale tramite `locals`, `load` e `setContext`.

</Question>

<Question title="Il tree-shaking di Paraglide funziona davvero?">

Per le pagine sì: nel benchmark Paraglide ha aggiunto quasi nulla da altre pagine. Non suddivide per locale, quindi tutti i locale di un messaggio vengono inviati con la pagina. Verificate entrambi gli aspetti sul vostro stack.

</Question>

<Question title="La scelta della libreria influisce sulla SEO?">

Indirettamente. Ai crawler interessano il routing, `hreflang`, `<html lang>` e la presenza del testo nell'HTML renderizzato lato server. Consultate la [guida hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/hreflang_guide_multilingual_seo.md).

- [Guida hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## Per approfondire

- [Benchmark i18n per Svelte: dimensione del bundle, leak e tempi di cambio locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/svelte.md)
- [Adapter di compatibilità drop-in per `svelte-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/svelte-i18n.md)
- [La storia dell'i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/history_of_i18n.md)
- [i18n a compilatore vs dichiarativa](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/compiler_vs_declarative_i18n.md)
- [i18n per componente vs centralizzata](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/per-component_vs_centralized_i18n.md)
- [Come funziona l'ottimizzazione del bundle in fase di build](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/bundle_optimization.md)
- [Configurare l'i18n in un'app Vite + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_vite+svelte.md)
- [App SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_svelte_kit.md)

La stessa guida per

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/how_to_pick_react_i18n_library.md)
- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/how_to_pick_vue_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/how_to_pick_solid_i18n_library.md)
