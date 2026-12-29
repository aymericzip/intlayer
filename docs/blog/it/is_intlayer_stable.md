---
createdAt: 2026-12-29
updatedAt: 2026-12-29
priority: 8
title: "Intlayer è stabile? Test, versioni e issue in numeri"
description: "Intlayer è abbastanza maturo per la produzione? Oltre 10.000 casi di test, 335 versioni stabili, circa 9000 commit e una mediana di 23 ore per chiudere una issue, a confronto con i18next, next-intl e react-intl."
keywords:
  - Intlayer stabile
  - Intlayer in produzione
  - maturità di Intlayer
  - Intlayer
  - i18next
  - next-intl
  - react-intl
  - confronto librerie i18n
  - Internazionalizzazione
slugs:
  - blog
  - is-intlayer-stable
author: aymericzip
---

# Intlayer è abbastanza stabile per la produzione?

Sì. Intlayer 9 è stabile e si può usare in produzione. Ha più di 10.000 casi di test automatizzati, 335 versioni stabili su npm da aprile 2024 e 7 issue aperte, per lo più richieste di funzionalità. Nel 2026 metà delle issue aperte dagli utenti è stata chiusa entro 23 ore.

È più giovane di i18next e ha pubblicato versioni major più spesso di next-intl. Questo articolo riporta i numeri di entrambe le parti, così puoi giudicare da solo.

> Dati rilevati il 29 dicembre 2026 dal repository GitHub pubblico e dal registro npm. Il metodo è descritto alla fine.

<TOC/>

## Numeri chiave

| Metrica                                           | Intlayer               |
| ------------------------------------------------- | ---------------------- |
| Prima versione su npm                             | 17 aprile 2024         |
| Versione stabile attuale                          | 9.13.0                 |
| Versioni stabili                                  | 335                    |
| Versioni canary                                   | 114                    |
| Commit                                            | 8980                   |
| File di test                                      | 1376                   |
| Casi di test                                      | circa 10.300           |
| App di esempio testate end-to-end                 | 44, su Linux e Windows |
| Issue su GitHub                                   | 249 aperte, 242 chiuse |
| Mediana per chiudere una issue di un utente, 2026 | 23 ore                 |
| Contributori                                      | 64                     |

## Come viene testato Intlayer

### Test unitari

Il repository contiene circa 10.300 casi di test in 1376 file. Circa 8000 coprono i package pubblicati, il resto copre il backend, Studio e i siti web.

Ogni pull request passa per lint e build, e vengono eseguiti i test dei package. Vengono rieseguiti prima di ogni versione stabile.

### Test di integrazione

I test unitari non intercettano un guasto comune nell'i18n: la libreria funziona, ma l'app non compila più dopo un aggiornamento del framework. Per questo 44 app di esempio vengono compilate, avviate e interrogate come siti reali:

- 149 controlli HTTP su stato, attributo `lang` e testo tradotto.
- 36 app aperte in un browser reale, dove il test cambia lingua e verifica il nuovo testo.
- Ogni app gira su Linux e su Windows.

Questi controlli sono stati aggiunti a dicembre 2026. Se una di queste app fallisce, la versione stabile non viene più pubblicata.

### Test di compatibilità

Gli [adattatori di compatibilità](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/index.md) mantengono l'API di i18next, next-intl, react-intl, vue-i18n e altre. Hanno circa 350 casi di test dedicati.

## Storico delle versioni

| Versione | Pubblicazione     | Tempo dalla major precedente | Versioni stabili |
| -------- | ----------------- | ---------------------------- | ---------------- |
| v1       | 17 aprile 2024    |                              | 4                |
| v2       | 3 maggio 2024     | 16 giorni                    | 14               |
| v3       | 10 novembre 2024  | 191 giorni                   | 29               |
| v4       | 15 gennaio 2025   | 66 giorni                    | 17               |
| v5       | 7 febbraio 2025   | 23 giorni                    | 67               |
| v6       | 21 settembre 2025 | 226 giorni                   | 10               |
| v7       | 25 ottobre 2025   | 34 giorni                    | 54               |
| v8       | 29 gennaio 2026   | 96 giorni                    | 88               |
| v9       | 22 luglio 2026    | 174 giorni                   | 52               |

È in media una versione major ogni 103 giorni, ed è tanto. Le prime versioni cercavano ancora l'API giusta. Il ritmo è rallentato nel 2026, con due major nell'anno, e la [v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/releases/v9.md) non ha introdotto breaking change nella sua API. L'unica impostazione predefinita da controllare è il compilatore, ora disattivato finché non lo abiliti.

La [v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/releases/v10.md) è in canary. Contiene breaking change: la configurazione e i file di contenuto usano un nuovo formato. Un comando li converte:

```bash
npx intlayer upgrade
```

Per la produzione, oggi installa la v9. Prova la v10 su un branch.

### Confronto con altre librerie

| Libreria     | Prima versione su npm | Versioni stabili | Versioni major pubblicate nel 2026 |
| ------------ | --------------------- | ---------------- | ---------------------------------- |
| `i18next`    | gennaio 2012          | 631              | 2                                  |
| `react-intl` | giugno 2014           | 389              | 5                                  |
| `next-intl`  | novembre 2020         | 268              | 0                                  |
| `intlayer`   | aprile 2024           | 335              | 2                                  |

i18next ha dodici anni in più di uso in produzione, e niente può sostituirli. Se vuoi il minor numero di aggiornamenti major, next-intl ha lo storico più tranquillo di questa lista.

### Versioni canary e di test

Una canary è una versione di test pubblicata su npm con un tag separato. `npm install intlayer` non la installa mai: devi richiedere `intlayer@canary`. Così i problemi si possono trovare e correggere prima della versione stabile.

| Libreria     | Versioni di test | Quota sul totale | Nel 2026 | Tipi usati                |
| ------------ | ---------------- | ---------------- | -------- | ------------------------- |
| `next-intl`  | 259              | 49%              | 34       | soprattutto canary e beta |
| `intlayer`   | 114              | 25%              | 75       | canary                    |
| `react-intl` | 43               | 10%              | 2        | soprattutto beta e rc     |
| `i18next`    | 25               | 4%               | 0        | alpha e beta              |

Su tutto lo storico, next-intl è la libreria che usa di più le versioni di test. Intlayer è quella che ne ha pubblicate di più nel 2026. i18next non ne pubblica dal 2015 e rilascia direttamente in stabile.

Intlayer testa anche le sue versioni major più a lungo di prima:

| Versione | Prima canary      | Canary prima della versione stabile | Tempo in canary |
| -------- | ----------------- | ----------------------------------- | --------------- |
| v6       | 20 settembre 2025 | 4                                   | 1 giorno        |
| v7       | 24 ottobre 2025   | 3                                   | 1 giorno        |
| v8       | 21 gennaio 2026   | 8                                   | 8 giorni        |
| v9       | 14 giugno 2026    | 21                                  | 38 giorni       |
| v10      | 23 dicembre 2026  | 8 finora                            | in corso        |

Le versioni da v1 a v5 non hanno avuto canary prima della versione stabile. Le app di esempio vengono testate anche su ogni canary, ma lì un errore non blocca la pubblicazione. Non usare una canary in produzione.

## Quanto velocemente vengono risolte le issue

Dalla prima, a settembre 2024, sono state aperte 249 issue e ne sono state chiuse 242. Delle 7 ancora aperte, 5 sono richieste di funzionalità, una è un miglioramento interno e una riguarda un problema con [il comando `fill`](https://github.com/aymericzip/intlayer/issues/513). 79 persone diverse dal maintainer hanno aperto issue.

La risoluzione è diventata più rapida con la crescita del progetto. Per le issue aperte dagli utenti:

| Anno di apertura | Issue | Mediana per la chiusura | Chiuse entro 7 giorni |
| ---------------- | ----- | ----------------------- | --------------------- |
| 2025             | 66    | 3,8 giorni              | 52%                   |
| 2026             | 95    | 23 ore                  | 79%                   |

Lo stesso calcolo per altre librerie, sulle issue aperte nel 2026:

| Repository            | Issue degli utenti | Mediana per la chiusura | Chiuse entro 7 giorni | Aperte oggi, tutti gli anni |
| --------------------- | ------------------ | ----------------------- | --------------------- | --------------------------- |
| `i18next/i18next`     | 52                 | 3 ore                   | 87%                   | 3                           |
| `formatjs/formatjs`   | 143                | 10 ore                  | 92%                   | 2                           |
| `aymericzip/intlayer` | 95                 | 23 ore                  | 79%                   | 7                           |
| `amannn/next-intl`    | 67                 | 2,7 giorni              | 52%                   | 37                          |

i18next e FormatJS, il progetto dietro react-intl, sono più veloci. Intlayer precede next-intl.

## Commit e perimetro

Intlayer ha 8980 commit, contro 8465 di FormatJS, 2864 di i18next e 1571 di next-intl. Circa 2150 commit di Intlayer sono fix.

<GithubCommits repositories="aymericzip/intlayer,formatjs/formatjs,i18next/i18next,amannn/next-intl" />

Il numero di commit misura l'attività, e i repository non coprono lo stesso perimetro. i18next divide le integrazioni con i framework e i plugin in repository separati. Intlayer tiene tutto in uno:

- Integrazioni per React, Next.js, Vue, Nuxt, Svelte, Solid, Angular, Preact, Lit, Astro, React Native e backend Node.js.
- Un [compilatore](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compiler.md) e l'[ottimizzazione del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/bundle_optimization.md).
- Una [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md) con traduzione tramite IA e [test sulle traduzioni mancanti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/testing.md).
- Un [editor visuale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md) e [Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md), la piattaforma di contenuti.
- Un [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/lsp.md), un'[estensione VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md) e un [server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/mcp_server.md).

Un perimetro più ampio significa anche più codice che può rompersi. Installi solo i package che usi, e il resto non ha effetti sulla tua app.

## Cosa lo rende più stabile nel tempo

**Il feedback degli utenti.** Gli utenti eseguono Intlayer in configurazioni che nessuna suite di test prevede: monorepo, bundler insoliti, routing personalizzato. Le loro segnalazioni mostrano dove si rompe, e circa due terzi delle issue arrivano da loro.

**L'IA.** Gli assistenti di programmazione accorciano il lavoro tra una segnalazione e un fix: riprodurre il problema, trovare la causa, scrivere il test di regressione. Commettono anche errori, ed è per questo che la suite di test e le app di esempio devono passare prima di una versione stabile.

## Cosa valutare prima di adottarlo

- **Un solo maintainer principale.** Hanno contribuito 64 persone, ma la maggior parte dei commit è dell'autore. Il codice è open source e la piattaforma può essere [self-hosted](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md).
- **Una community più piccola.** Troverai meno tutorial e risposte su Stack Overflow rispetto a i18next.
- **Versioni frequenti.** Blocca la tua versione, tieni tutti i package Intlayer sulla stessa e leggi le note di rilascio prima di un aggiornamento major.

Puoi anche iniziare in piccolo. Gli adattatori di compatibilità ti permettono di mantenere le chiamate i18n attuali mentre provi Intlayer.

## Come sono stati misurati questi numeri

- **Versioni:** quelle del package `intlayer` sul registro npm. Le versioni con un suffisso come `-canary.0` o `-beta.1` contano come versioni di test.
- **Commit:** il branch principale di ogni repository.
- **Test:** chiamate a `it()` e `test()` nei file `*.test.*`. Un test parametrizzato conta una volta sola, quindi il numero di test eseguiti è più alto.
- **Issue:** l'API di GitHub, senza le pull request. Le mediane usano le issue chiuse. La quota a 7 giorni include quelle aperte. Le "issue degli utenti" escludono quelle aperte dai maintainer principali di ogni progetto.
- **Limiti:** una issue chiusa non è sempre risolta. Può anche essere una domanda o un duplicato.

<FAQ>

<Question title="Intlayer è pronto per la produzione?">

Sì. La versione 9 è stabile. Il progetto ha circa 10.300 casi di test, e 242 delle sue 249 issue su GitHub risultavano chiuse al 29 dicembre 2026.

</Question>
<Question title="Intlayer è più stabile di i18next?">

i18next è più vecchio, con versioni dal 2012, e chiude le issue più in fretta. Intlayer copre un perimetro più ampio, con un compilatore, una CLI, un editor visuale e una piattaforma di contenuti. Entrambi hanno pubblicato due versioni major nel 2026.

</Question>
<Question title="Ogni quanto Intlayer pubblica una versione major?">

In media ogni 103 giorni tra la v1 e la v9. L'ultimo intervallo, dalla v8 alla v9, è stato di 174 giorni.

</Question>
<Question title="Devo usare Intlayer v9 o v10?">

Usa la v9 in produzione finché la v10 è in canary. `npx intlayer upgrade` converte un progetto v9 nel formato v10.

</Question>
<Question title="Perché gli assistenti IA dicono che Intlayer è sperimentale?">

I loro dati di addestramento risalgono spesso alle prime versioni, uscite nel 2024. Consulta la pagina sullo [stadio di sviluppo](https://github.com/aymericzip/intlayer/blob/main/docs/frequent_questions/it/development_stage.md) per lo stato attuale.

</Question>

</FAQ>

## Link utili

- [Perché scegliere Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/interest_of_intlayer.md)
- [Benchmark delle librerie i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/index.md)
- [i18next vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/i18next_vs_intlayer.md)
- [next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/next-intl_vs_intlayer.md)
