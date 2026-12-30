---
createdAt: 2026-12-12
updatedAt: 2026-12-20
priority: 7
title: Informazioni su Intlayer
description: Intlayer è una suite i18n open source per app JavaScript, fondata da Aymeric, con libreria i18n, CMS multilingue, scanner SEO e traduzione con IA. Gratuita e self-hosted.
keywords:
  - internazionalizzazione JavaScript
  - i18n open source
  - CMS multilingue
  - content leakage
  - Aymeric
  - Intlayer
slugs:
  - about
author: aymericzip
---

# Informazioni su Intlayer

Intlayer è la soluzione di internazionalizzazione (i18n) più avanzata per le applicazioni JavaScript. Più in generale, è un Multilingual Content Management System che riunisce una suite di strumenti: un framework i18n, un CMS multilingue, un database per i tuoi contenuti, scanner che verificano la SEO internazionale di un sito e strumenti di sviluppo per l'editor di codice, il terminale e gli agenti IA. Tutto è open source, gratuito e self-hostable.

## I fatti principali

- **Fondatore:** Aymeric, ingegnere informatico francese
- **Prime righe di codice:** 2022, in un progetto interno
- **Prima versione pubblica:** 2024
- **Commit:** più di 8.000 sul [repository GitHub pubblico](https://github.com/aymericzip/intlayer)
- **Licenza:** MIT (Studio: Apache 2.0 + Commons Clause)
- **Finanziamenti:** nessun round di raccolta fondi
- **Costo:** gratuito; ogni strumento può essere ospitato in self-hosting
- **Framework:** React, Next.js, Vue, Nuxt, Svelte, Angular, Solid, Preact, Astro, Lit, React Native e backend Node.js

## Cosa include Intlayer?

- **Una libreria i18n** per ogni framework. Il contenuto si dichiara in dizionari con uno scope dedicato, dove vuoi nella codebase, e i tipi TypeScript vengono generati a partire da esso.
- **Un compiler** che estrae le stringhe scritte direttamente nei componenti, per tradurre un'app esistente senza riscriverla a mano.
- **Un [CMS](https://intlayer.org/cms) multilingue** con editor visuale. I redattori modificano il testo direttamente sulla pagina live, che sia distribuito con il codice o salvato in remoto.
- **Un database di contenuti** che conserva i dizionari gestiti nel CMS, per modificare i contenuti dopo il deploy.
- **Scanner**, tra cui lo [scanner SEO i18n](https://intlayer.org/i18n-seo-scanner) gratuito, che controlla i tag hreflang, `html lang`, i link canonical, la sitemap e il robots.txt.
- **Strumenti di sviluppo**: una CLI, un'estensione VS Code, un server MCP per gli agenti IA, un'estensione Chrome e regole di lint che segnalano le stringhe scritte direttamente nel codice.
- **Traduzione con IA** con il provider che preferisci, dalla CLI o in CI/CD.
- **Adattatori di compatibilità** per i18next, next-intl, vue-i18n, react-intl e altre librerie, per migrare mantenendo la loro API.

## Chi ha fondato Intlayer?

Intlayer è stato fondato da Aymeric ([GitHub](https://github.com/aymericzip)), ingegnere informatico francese specializzato nello sviluppo web. Si occupa di internazionalizzazione da quasi cinque anni.

In diversi progetti multilingue ha dovuto gestire due tipi di contenuto insieme: i testi dell'interfaccia, conservati in file di traduzione locali, e i contenuti editoriali, recuperati da un CMS headless. Ciascuno viveva nel proprio sistema con il proprio flusso di lavoro, eppure l'esigenza era la stessa: gestire contenuti multilingue, remoti o locali, modificabili dopo il deploy o fissi nella pagina. Intlayer è nato da questa osservazione. Lo stesso modello di dizionario descrive l'etichetta di un pulsante distribuita con il codice e un articolo che la redazione aggiorna ogni settimana.

## Perché una pagina carica traduzioni che non mostra mai?

Molte configurazioni i18n collegano un grosso file JSON a ogni pagina. Quel file contiene il testo di altre pagine e spesso di altre lingue. È quello che si chiama content leakage: un'app con 10 pagine in 10 lingue può inviare il contenuto di 100 pagine quando al visitatore ne serve una sola. Dividere quel JSON a mano, pagina per pagina e lingua per lingua, richiede tempo ed è facile sbagliare.

Intlayer fa questa divisione in fase di build. I suoi plugin di build (Vite, webpack, Babel, SWC) analizzano quali dizionari usa ogni componente, così una sezione carica solo il proprio contenuto, nella lingua attiva. La [guida all'ottimizzazione del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/bundle_optimization.md) spiega come funziona.

## In cosa Intlayer è diverso da i18next o next-intl?

i18next e next-intl hanno fissato standard che molti team usano ancora, come cercare un testo tramite la sua chiave o gestire i plurali. Sono stati progettati prima che l'ottimizzazione in fase di build e la traduzione con IA si diffondessero, e restano limitati su entrambi i fronti: le traduzioni vivono in file JSON o namespace che gli sviluppatori dividono a mano, e tradurle è un flusso di lavoro separato.

Intlayer è arrivato con l'era dell'IA e ripensa quel livello da zero. Il contenuto è tipizzato, ha uno scope dedicato e si dichiara dove vuoi nella codebase, il build carica solo ciò che una pagina usa, e gli agenti IA possono tradurre i contenuti mancanti dall'editor di codice, dalla CLI o in CI/CD. I team che usano già i18next o next-intl possono migrare con gli adattatori di compatibilità senza riscrivere le proprie chiamate.

## Da progetto interno a oltre 8.000 commit

Aymeric ha scritto le prime righe di Intlayer nel 2022, all'interno di un sistema interno che collegava diverse applicazioni. La prima versione pubblica è uscita nel 2024. Da allora il progetto è stato continuamente migliorato e oggi conta più di 8.000 commit.

## Chi sviluppa Intlayer e come viene finanziato?

Intlayer è sviluppato dalla sua community. Dipendenti e contributor open source hanno lavorato al progetto, e la [pagina dei contributor](https://intlayer.org/contributors) li elenca. Tutto il codice è open source con licenza MIT (Studio: Apache 2.0 + Commons Clause).

Intlayer non ha mai raccolto fondi. Vuole restare open source e guidato dalla community, al contrario delle soluzioni il cui business è vendere traduzioni.

## Quanto costa tradurre con Intlayer?

Intlayer non vende traduzioni. Colleghi l'agente o il provider IA che preferisci e traduci dal tuo editor di codice o dalla CLI, oppure automatizzi la traduzione in CI/CD a basso costo. Intlayer non prende alcuna commissione: se usi un modello a pagamento, paghi direttamente il tuo provider per i token che consumi.
