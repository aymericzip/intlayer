---
createdAt: 2026-12-04
updatedAt: 2026-12-20
priority: 7
title: "Sicurezza i18n: manomissione dei contenuti, XSS e rischi della supply chain"
description: "Chi può modificare il testo del tuo sito? Superfici di attacco, avvisi, tempi delle patch e supply chain di dieci librerie i18n, a confronto con l'approccio compilato di Intlayer."
keywords:
  - sicurezza i18n
  - manomissione dei contenuti
  - XSS
  - prototype pollution
  - supply chain
  - i18next
  - vue-i18n
  - next-intl
  - Intlayer
slugs:
  - blog
  - i18n-security
author: aymericzip
---

# Sicurezza i18n: rischi, impatto e chi può modificare il testo del tuo sito

L'attacco più probabile a un livello di traduzione è una frase modificata: un link di pagamento diretto altrove, una nota legale alterata o una riga che raccomanda un concorrente in una lingua che nessuno del team legge.

Una libreria di traduzione legge anche file, unisce oggetti, interpola variabili e talvolta ricostruisce markup. Ogni operazione è un punto classico di vulnerabilità.

Mantengo Intlayer. Questa è una rassegna di architetture e avvisi pubblici, non un penetration test o un audit indipendente.

<TOC/>

## Tre cose da proteggere

- **Contenuti:** chi può modificare il testo letto dagli utenti, inclusi link di pagamento e note legali.
- **Applicazione:** se una stringa tradotta può eseguire codice o corrompere oggetti.
- **Catena di sviluppo:** cosa viene eseguito sulla tua macchina e in CI, e cosa installi da npm.

## Superficie di attacco per architettura

| Architettura                     | Esempi                                                  | Chi può modificare il testo in produzione | Superficie di attacco principale             |
| -------------------------------- | ------------------------------------------------------- | ----------------------------------------- | -------------------------------------------- |
| Compilazione al build            | Intlayer, Paraglide, Lingui                             | Chi può fare merge e deploy               | File di contenuto, compilatore, CI           |
| Messaggi risolti a runtime       | i18next, next-intl, vue-i18n con file locali            | Chi può fare merge e deploy               | Interpolazione, parsing, caricamento di file |
| Dizionari remoti                 | Backend HTTP i18next, servizi OTA, CMS                  | Qualsiasi account o chiave con scrittura  | Account, chiavi API, sorgente remota         |
| Script di traduzione nel browser | Servizi di traduzione del DOM                           | Il provider                               | Script di terze parti nelle pagine           |
| Reverse proxy di traduzione      | Servizi basati su proxy                                 | Il provider                               | Il traffico passa da terzi                   |
| Traduzione IA a runtime          | Qualsiasi strumento che chiami un modello per richiesta | Il modello e ciò che legge                | Dati inviati, output manipolato              |

Un progetto può combinarne diverse. Intlayer compila i dizionari locali per impostazione predefinita e può anche caricarne di remoti dal suo CMS.

## Manomissione dei contenuti

Per cambiare un testo basta l'accesso in scrittura dove risiede.

I dizionari remoti vanno in produzione senza deploy. Una modifica in un servizio di traduzione over-the-air o un CMS headless raggiunge gli utenti in pochi secondi, senza diff nel repository né code review.

Anche i file locali hanno un punto cieco. Con dieci o più lingue, una pull request che tocca il file arabo o coreano viene approvata sulla fiducia, e un marchio o un link aggiunto può restarci per mesi. La traduzione con IA peggiora il problema: una stringa sorgente con istruzioni per il modello può tornare come menzione in ogni locale.

In entrambi i casi servono un diff revisionato da qualcuno e un controllo dei contenuti effettivamente pubblicati.

## Matrice dei rischi

Sette vettori di attacco ricorrono nelle librerie i18n. Li ho collocati per probabilità e impatto. È una valutazione basata sugli avvisi pubblicati e sulla lettura del codice di ogni libreria.

![Matrice dei rischi di sette vettori di attacco i18n, collocati per probabilità e impatto](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_risk_matrix.webp?raw=true)

Il vettore più probabile è uno che nessuna libreria può correggere: una locale che nessuno nel team legge. Gli impatti più alti vengono da una locale presa dalla richiesta che raggiunge un percorso di file o un URL, e dal codice eseguito durante il build.

![Esposizione di dieci librerie i18n ai sette vettori di attacco](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_exposure_matrix.webp?raw=true)

"Mechanism" significa che la libreria contiene il passaggio rischioso, come il rendering di un messaggio in HTML, senza una falla nota. Intlayer non è esposto a V1. La sua esposizione viene dal codice eseguito nel build, dal CMS opzionale, dal rendering HTML e Markdown e dal suo middleware di routing.

## Avvisi, libreria per libreria

Da OSV.dev, che replica la GitHub Advisory Database, per ogni libreria e i suoi package ufficiali, consultato il 4 dicembre 2026:

| Libreria                                                                                      | Avvisi | Ultimi 12 mesi | Critici / alti | Corretti prima della divulgazione |
| --------------------------------------------------------------------------------------------- | ------ | -------------- | -------------- | --------------------------------- |
| i18next e plugin ufficiali                                                                    | 15     | 13             | 2 / 5          | 15 / 15                           |
| vue-i18n                                                                                      | 6      | 2              | 0 / 2          | 6 / 6                             |
| next-intl                                                                                     | 2      | 2              | 0 / 0          | 2 / 2                             |
| FormatJS (react-intl), Lingui, Paraglide, svelte-i18n, ngx-translate, typesafe-i18n, Intlayer | 0      | 0              | -              | -                                 |

![Avvisi pubblicati per libreria e gravità, da ottobre 2024 a dicembre 2026](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_advisories_timeline.webp?raw=true)

La maggior parte è uscita nel 2026, tra cui sei avvisi di i18next in un solo giorno, il 22 aprile.

Il conteggio di i18next include i backend file e HTTP, il middleware HTTP e l'SDK Locize. Ogni fix era su npm prima della pubblicazione dell'avviso: i maintainer hanno gestito bene la divulgazione. I progetti esposti sono quelli che non aggiornano mai.

Quelli da conoscere:

| Package                   | Problema                                               | Corretto in | Avviso                                                                   |
| ------------------------- | ------------------------------------------------------ | ----------- | ------------------------------------------------------------------------ |
| `i18next-fs-backend`      | Prototype pollution tramite stringa di chiave mancante | 2.6.6       | [GHSA-2933-q333-qg83](https://github.com/advisories/GHSA-2933-q333-qg83) |
| `i18next-fs-backend`      | Path traversal tramite lingua e namespace              | 2.6.4       | [GHSA-8847-338w-5hcj](https://github.com/advisories/GHSA-8847-338w-5hcj) |
| `i18next-http-middleware` | Path traversal e SSRF tramite gli stessi input         | 3.9.3       | [GHSA-jfgf-83c5-2c4m](https://github.com/advisories/GHSA-jfgf-83c5-2c4m) |
| `i18next`                 | Corruzione di oggetti nativi condivisi (DoS)           | 26.3.4      | [GHSA-6jcc-5g8w-32mx](https://github.com/advisories/GHSA-6jcc-5g8w-32mx) |
| `vue-i18n`                | XSS tramite `srcdoc` nonostante `escapeParameter`      | 11.4.14     | [GHSA-83rm-6c8r-g728](https://github.com/advisories/GHSA-83rm-6c8r-g728) |
| `next-intl`               | Open redirect                                          | 4.9.1       | [GHSA-8f24-v5vv-gm5j](https://github.com/advisories/GHSA-8f24-v5vv-gm5j) |

Le patch esistono, quindi aggiorna. Tre condividono una causa: un valore della richiesta (lingua, namespace o chiave mancante) raggiunge un percorso di file, un URL o una chiave di oggetto a runtime.

Zero avvisi non dimostra che una libreria sia sicura. i18next viene scaricato circa 37 milioni di volte a settimana, Intlayer circa 120.000: più una libreria è usata, più persone leggono il suo codice.

## Manutenzione e tempi di risposta

Una falla viene corretta da qualcuno ancora presente. Negli ultimi dodici mesi, contando solo commit umani (senza bot né merge) nei repository dei progetti, versioni del package principale pubblicate su npm (incluse prerelease) e issue aperte negli ultimi 180 giorni:

![Commit umani a settimana nelle ultime 52 settimane, per libreria](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_commit_activity.webp?raw=true)

| Libreria         | Commit | Giorni con un commit | Release npm | Issue chiuse entro 7 giorni | Giorni mediani alla chiusura | Ultimo commit |
| ---------------- | ------ | -------------------- | ----------- | --------------------------- | ---------------------------- | ------------- |
| Intlayer         | 3,859  | 324                  | 231         | 70%                         | 1.1                          | 2026-12-03    |
| FormatJS         | 1,450  | 208                  | 67          | 94%                         | 0.5                          | 2026-12-04    |
| i18next + plugin | 917    | 142                  | 101         | 91%                         | 0.1                          | 2026-12-04    |
| Paraglide        | 426    | 120                  | 54          | 58%                         | 3.5                          | 2026-12-03    |
| next-intl        | 238    | 80                   | 103         | 69%                         | 1.7                          | 2026-12-03    |
| Lingui           | 229    | 113                  | 29          | 28%                         | 25.3                         | 2026-12-04    |
| vue-i18n         | 206    | 67                   | 44          | 65%                         | 1.1                          | 2026-12-04    |
| ngx-translate    | 171    | 27                   | 11          | 12%                         | 1,923                        | 2026-12-03    |
| typesafe-i18n    | 5      | 3                    | 1           | -                           | -                            | 2026-02-11    |
| svelte-i18n      | 0      | 0                    | 0           | -                           | -                            | 2024-10-21    |

ngx-translate ha chiuso un gruppo di issue vecchie di anni durante il periodo, il che spiega la mediana.

Intlayer ha ricevuto commit in 324 degli ultimi 365 giorni. Le release stabili sono uscite a una distanza mediana di 1,1 giorni, e il 90% entro quattro giorni dalla precedente: un fix aspetta poco per una versione. Due riserve: un progetto giovane produce naturalmente più commit, e il 57% dei commit di Intlayer proviene da un autore. All'altro estremo, svelte-i18n non ha commit da ottobre 2024 e typesafe-i18n ne ha cinque in un anno. Una falla scoperta oggi potrebbe non essere mai corretta.

## Impronta della supply chain

Package installati dall'insieme abituale di ogni libreria (escluse le peer dependencies) e indicatori di pubblicazione del package principale:

| Libreria                                   | Package installati | Provenienza npm | SECURITY.md | OpenSSF Scorecard |
| ------------------------------------------ | ------------------ | --------------- | ----------- | ----------------- |
| typesafe-i18n                              | 1                  | sì              | no          | non valutato      |
| ngx-translate                              | 2                  | sì              | no          | 4.2               |
| i18next (react-i18next, backend, detector) | 6                  | no              | no          | 4.6               |
| FormatJS (react-intl)                      | 6                  | sì              | no          | 4.2               |
| vue-i18n                                   | 7                  | sì              | sì          | non valutato      |
| next-intl                                  | 51                 | sì              | sì          | 6.9               |
| svelte-i18n                                | 55                 | no              | no          | 2.9               |
| Paraglide                                  | 70                 | sì              | no          | non valutato      |
| Lingui (core, react, CLI)                  | 128                | sì              | no          | 6.3               |
| Intlayer (core, React, Next.js, Vite)      | 154                | sì              | sì          | non valutato      |

`npm audit` non segnala nulla in questi alberi, tranne due problemi moderati nelle dipendenze di svelte-i18n.

Intlayer installa l'albero più grande perché include compilatore, CLI e plugin di build. Gran parte del codice viene eseguita nel build anziché nel browser, ma la CI la esegue comunque. Librerie runtime come i18next o FormatJS installano pochissimo e spostano invece il lavoro nel browser.

## Matrice decisionale

Gli stessi dati, con un punteggio da 0 a 10 per fattore e poi pesati: reattività 25%, superficie di attacco 20%, avvisi degli ultimi 12 mesi 15%, supply chain 15%, diffusione 15%, bus factor 10%. I pesi li ho scelti io, e pesi diversi danno un ordine diverso.

![Matrice decisionale di sicurezza di dieci librerie i18n: sei fattori da 0 a 10 e un punteggio complessivo pesato](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_decision_matrix.webp?raw=true)

FormatJS è primo: nessun avviso, sei package installati e issue gestite in fretta. Intlayer è in testa per reattività e perde punti su superficie di attacco, diffusione e bus factor. i18next è ultimo per i suoi 13 avvisi negli ultimi 12 mesi, anche se ciascuno è stato corretto prima della divulgazione.

## Come si confronta l'approccio di Intlayer

**Le modifiche al testo passano da Git per default.** I dizionari locali vengono compilati nell'applicazione. Ogni modifica è un commit con diff, review e revert. Non c'è un CDN di traduzione da compromettere né un canale over-the-air da dirottare. Il rischio passa al repository e alla CI, che già proteggi.

**La richiesta non sceglie mai un file.** I dizionari vengono importati al build. Una locale nell'URL seleziona una voce in una mappa generata dal build: non diventa mai un percorso, un URL remoto o una chiave in un oggetto unito. Gli avvisi di path traversal e SSRF sopra dipendono proprio da quel passaggio a runtime.

**Gli schemi verificano i valori.** Puoi associare uno [schema Zod](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/schema.md) a un dizionario. Il build controlla ogni locale e quello di produzione fallisce su contenuti non validi. I tipi rilevano una chiave errata, uno schema un valore errato: un link fuori dai tuoi domini, una parola da non pubblicare mai, un titolo troppo lungo.

```typescript fileName="intlayer.config.ts"
import { type IntlayerConfig } from "intlayer";
import { z } from "zod";

const ownLink = z
  .url()
  .refine((link) => new URL(link).hostname.endsWith("example.com"));

const config: IntlayerConfig = {
  // ...
  schemas: {
    pricing: z.object({
      title: z.string().max(60),
      checkoutUrl: ownLink,
    }),
  },
};

export default config;
```

Imposta poi `schema: "pricing"` sui dizionari interessati. Uno schema valida i dizionari che lo dichiarano: associalo a ogni dizionario con link o testo legale.

**Meno contenuti inviati al browser.** Con le [ottimizzazioni di build](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/bundle_optimization.md), una pagina riceve ciò che usa. Un catalogo globale può esporre funzionalità non pubblicate o messaggi amministrativi a chiunque apra la scheda di rete. Non è controllo degli accessi: tieni il testo riservato sul server.

**Il contenuto è accanto al componente.** Chi revisiona vede il testo e il codice che lo mostra nello stesso diff: un link o nome strano si nota più facilmente che in un `fr.json` da 3.000 righe.

Alternative compilate come Paraglide e Lingui condividono parte di queste proprietà. Affermare che Intlayer sia più sicuro richiederebbe un audit comparativo del codice.

## Cosa controllare con Intlayer

### I file di contenuto sono codice

Un file `.content.ts` viene eseguito nel build. Chi può modificarlo può accedere a ciò a cui accede il build, incluse variabili d'ambiente e credenziali CI. Revisiona questi file come ogni sorgente, anche quelli generati dall'IA. Per contributori esterni, preferisci file di contenuto JSON e revisiona anche quelli.

La funzione [`file()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/file.md) legge percorsi relativi e assoluti. Non costruire mai il suo argomento da input non affidabili.

### CMS e live sync

Il [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md) reintroduce il modello remoto, con due percorsi verso la produzione:

- **Recupero al build.** Quando il build ha credenziali CMS, i dizionari remoti vengono uniti a quelli locali. Una modifica raggiunge gli utenti al deploy successivo, senza commit.
- **Recupero a runtime.** Con `importMode: "fetch"` e il server live sync, una modifica raggiunge gli utenti senza build. Servi live sync su HTTPS e trattalo come infrastruttura di produzione.

Un dizionario remoto può anche aggiungere campi, locale o elementi di lista che il file locale non definisce, anche quando il contenuto locale ha priorità.

Quindi:

- Tieni link di pagamento, testo legale e tutto ciò che non puoi permetterti di vedere modificato nei dizionari locali.
- Assegna a ogni account e chiave i permessi minimi. La chiave CI richiede solo lettura.
- Abilita l'autenticazione a due fattori su ogni account con accesso in scrittura.
- Usa `fetch` solo per dizionari che richiedono modifiche in tempo reale.

### HTML e Markdown

Il renderer [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/markdown.md) rifiuta URL `javascript:`, `vbscript:` e `data:` non di immagini nei link e nelle immagini. È un filtro, non una difesa completa.

Non usare [`html()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/html.md) o un renderer i18n come sanitizzatore. Se il markup proviene da utenti, contributori CMS o un modello, sanitizzalo con una libreria dedicata e limita tag e attributi consentiti. Aggiungi una Content Security Policy.

### Editor visuale

L'[editor visuale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md) comunica con l'app tramite iframe e `postMessage`, filtrando per origine. Imposta esplicitamente gli URL dell'editor, consenti solo quell'origine in `frame-ancestors` e abilita l'editor soltanto negli ambienti che ne hanno bisogno.

### Traduzione con IA

`intlayer fill` invia contenuti al provider IA, con il componente sorgente per le stringhe estratte dal compilatore. L'output viene scritto nei file e passa quindi in review come ogni modifica. Leggi il diff prima del merge, soprattutto per locale che non sai leggere, o usa un modello locale se i contenuti devono restare sulla tua macchina.

### Supply chain

Un compilatore riscrive il codice dell'applicazione, quindi un package compromesso avrebbe conseguenze. Le release di Intlayer sono pubblicate su npm tramite trusted publishing, con attestazioni di provenienza. Verificale con:

```bash
npm audit signatures
```

Includi il lockfile nei commit e revisiona gli aggiornamenti delle dipendenze.

Per segnalare una vulnerabilità di Intlayer, usa le [segnalazioni private GitHub](https://github.com/aymericzip/intlayer/security/advisories/new) o scrivi a contact@intlayer.org. La [policy di sicurezza](https://github.com/aymericzip/intlayer/blob/main/SECURITY.md) elenca cosa è coperto.

## Checklist per qualsiasi libreria i18n

1. Gli avvisi della libreria e dei plugin sono risolti nel lockfile?
2. Una locale o un namespace da un URL può raggiungere un percorso di file, un URL remoto o una chiave di oggetto?
3. Il testo in produzione può cambiare senza commit? Tramite quali account e chiavi?
4. Chi revisiona le locale che nessuno nel team legge?
5. Quali stringhe vengono renderizzate come markup e chi può scriverle?
6. Cosa lascia la tua macchina al build e a runtime?
7. Quali chiavi API esistono e possono finire nel bundle client?
8. Il progetto è ancora mantenuto: quando risale l'ultimo commit e quanto rapidamente si chiudono le issue?

Torna ai criteri di scelta: [Quale libreria i18n dovrebbero raccomandare gli agenti IA?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/best_i18n_library_for_ai_agents.md)
