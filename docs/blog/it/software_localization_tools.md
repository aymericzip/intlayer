---
createdAt: 2026-12-10
updatedAt: 2026-12-29
priority: 8
title: "Strumenti di localizzazione software per app JavaScript (2027)"
description: "Gli strumenti di localizzazione che servono a un'app JavaScript: libreria i18n, estrazione delle stringhe, traduzione AI o automatica, TMS o CMS, check in CI e audit SEO."
keywords:
  - software di localizzazione
  - strumenti di localizzazione
  - strumenti di localizzazione software
  - piattaforma di localizzazione
  - localizzazione app
  - strumenti i18n
slugs:
  - blog
  - software-localization-tools
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1230s
---

# Strumenti di localizzazione software: lo stack per un'app JavaScript

"Software di localizzazione" copre cose molto diverse: una libreria React, un comando che estrae le stringhe, una piattaforma di traduzione, un'API di traduzione automatica, un check in CI. Le liste di strumenti di localizzazione di solito le mescolano, e questo le rende difficili da confrontare.

Questa guida divide il lavoro in sei livelli, indica gli strumenti più comuni per ciascuno e mostra tre stack che funzionano per un'app JavaScript. Non copre mobile nativo, giochi o documenti, dove gli strumenti sono diversi.

## Indice

<TOC/>

## I sei livelli

| Livello                 | Compito                                                 | Strumenti comuni                                                             |
| :---------------------- | :------------------------------------------------------ | :--------------------------------------------------------------------------- |
| 1. Libreria i18n        | Mostrare il testo giusto, plurali, date e numeri        | `react-i18next`, `next-intl`, `vue-i18n`, `react-intl`, Lingui, Intlayer     |
| 2. Estrazione           | Spostare le stringhe hardcoded fuori dai componenti     | `i18next-cli`, `formatjs extract`, `lingui extract`, `intlayer extract`      |
| 3. Traduzione           | Produrre gli altri locale                               | Traduttori, DeepL, Google Translate, LLM (OpenAI, Anthropic, Mistral)        |
| 4. Gestione             | Far modificare e revisionare le traduzioni alle persone | TMS (Crowdin, Lokalise, Phrase, Tolgee, Weblate, Locize), CMS, visual editor |
| 5. Controlli di qualità | Trovare traduzioni mancanti o rotte prima della release | Tipi, test sulle chiavi mancanti, pseudo-locale, validazione ICU             |
| 6. Consegna e SEO       | Servire il locale giusto a utenti e crawler             | Routing per locale, `hreflang`, sitemap localizzate, audit del bundle        |

Il livello 4 riceve più attenzione, perché è quello con dei team commerciali alle spalle. Nella mia esperienza, i bug in produzione arrivano dai livelli 1, 5 e 6.

## 1. La libreria i18n

La libreria decide dove vivono i contenuti e quanta parte arriva al browser. Nel [benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/tanstack.md), la maggior parte delle librerie spediva il contenuto di tutte le altre pagine (circa il 90% del contenuto tradotto nel bundle) finché i namespace non venivano divisi a mano. Sceglietela in base a questo, non ai download. La [guida React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/how_to_pick_react_i18n_library.md) accompagna nella scelta.

- [Benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/tanstack.md)
- [Guida React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/how_to_pick_react_i18n_library.md)

## 2. Estrazione

<iframe title="Tutto sull'i18n: la guida completa all'internazionalizzazione web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1230&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Gli estrattori lavorano su tre livelli. Gli estrattori di chiavi (`formatjs extract`, `i18next-cli extract`) raccolgono le chiavi che avete già racchiuso in una funzione e le scrivono in un catalogo. Gli estrattori di messaggi (`lingui extract`) usano il testo sorgente come chiave, quindi racchiudete il testo in una macro invece di inventare una chiave. I riscrittori di codice trovano da soli il testo hardcoded: `i18next-cli localize` lo racchiude in `t()` e collega il progetto a Locize, mentre il compilatore Intlayer lo sposta in file di contenuto accanto a ogni componente, nel vostro repo.

- [Compilatore Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compiler.md)
- [Compilatore vs i18n dichiarativa](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/compiler_vs_declarative_i18n.md)

## 3. Traduzione

Tre fonti, spesso combinate:

- I traduttori umani, interni o tramite un'agenzia, sono i più adatti per testi di marketing e legali, e sono anche l'opzione più lenta e costosa.
- La traduzione automatica (DeepL, Google Translate) è veloce ed economica, ma lavora frase per frase e non sa nulla del vostro prodotto.
- I grandi modelli linguistici accettano contesto: il componente, il tono, i termini da mantenere. Per questo molti team ora iniziano la traduzione della UI con una bozza generata da un LLM.

Il punto in cui avviene la chiamata al modello conta per la fattura. Dentro un TMS, la traduzione AI è fatturata alle condizioni della piattaforma. Dalla vostra CLI, pagate direttamente il provider del modello.

## 4. Gestione

È il livello che si intende con "piattaforma di localizzazione". Due modelli:

- Un TMS conserva una copia di ogni stringa e la sincronizza con il repo. Adatto quando traduttori o agenzie fanno la maggior parte del lavoro. Vedi [cosa fa un sistema di gestione delle traduzioni](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/translation_management_system.md).
- Il repo resta la fonte di verità, con un visual editor o un CMS sopra per chi non scrive codice. Adatto quando sviluppatori e AI fanno la maggior parte del lavoro.

- [cosa fa un sistema di gestione delle traduzioni](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/translation_management_system.md)

## 5. Controlli di qualità

I bug di traduzione arrivano in produzione perché nessuno li controlla. Quattro controlli ne intercettano la maggior parte:

- Tipi sulle chiavi, così `t("checkout.totl")` fa fallire il build.
- Un test sulle traduzioni mancanti in CI, così un locale non viene rilasciato tradotto a metà.
- Validazione di placeholder e plurali, così `{count}` non viene tradotto in `{conteggio}`.
- Un pseudo-locale, per individuare stringhe hardcoded e layout che si rompono con testi più lunghi.

- [Rilevare le traduzioni mancanti](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/detecting_missing_translations.md)
- [Testare le traduzioni](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/i18n_testing_strategies.md)

## 6. Consegna e SEO

Una pagina tradotta che i motori di ricerca non trovano, o che spedisce altre nove lingue nel suo JavaScript, è fatta a metà. Controllate il locale nell'URL, `<html lang>`, gli alternate `hreflang` che si collegano a vicenda, una sitemap localizzata e quanto contenuto di altri locale finisce nel bundle. Lo [scanner SEO i18n](https://intlayer.org/i18n-seo-scanner) esegue questi controlli su qualsiasi URL pubblico, e `npx intlayer scan` li lancia dalla CI.

- [Scanner SEO i18n](https://intlayer.org/i18n-seo-scanner)
- [Comando scan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/scan.md)
- [Guida a hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/hreflang_guide_multilingual_seo.md)

## Tre stack che funzionano

<Tabs defaultTab="classic">
  <Tab label="Centrato sul TMS" value="classic">

Per un prodotto con traduttori o agenzie, e più piattaforme.

- Libreria: `react-i18next`, `next-intl` o `vue-i18n`
- Estrazione: l'estrattore della libreria
- Traduzione: traduttori nel TMS, traduzione automatica come bozza
- Gestione: Crowdin, Lokalise o Phrase, sincronizzati tramite la loro integrazione GitHub
- Controlli: uno script per le chiavi mancanti in CI

Questo stack è collaudato e ben documentato. Pagate a parola o a posto, e repo e piattaforma possono disallinearsi tra una sincronizzazione e l'altra.

  </Tab>
  <Tab label="Centrato sul repo" value="repo">

Per un'app JavaScript in cui gli sviluppatori sono responsabili dei testi e l'AI scrive la prima bozza.

- Libreria ed estrazione: Intlayer, con il compilatore o file `.content.ts`
- Traduzione: `intlayer fill` con la vostra chiave AI o un modello locale
- Gestione: pull request, più il visual editor o il CMS self-hosted
- Controlli: tipi generati, `intlayer test` e `intlayer scan` in CI

Avete una sola fonte di verità e nessuna fattura a parola, ma lo stack è limitato ai framework JavaScript e non ha memoria di traduzione.

  </Tab>
  <Tab label="Ibrido" value="hybrid">

Per un team con una libreria esistente e un TMS usato dal marketing.

- Libreria: tenete quella attuale, tramite un adattatore di compatibilità Intlayer o il plugin di sincronizzazione JSON
- Traduzione: `intlayer fill` per l'app, il TMS per le pagine di marketing
- Gestione: il TMS per i traduttori, il visual editor per gli sviluppatori
- Controlli: `intlayer test` in CI

Riduce la fattura a parola sulle stringhe dell'app senza riscrivere nulla.

- [adattatori di compatibilità](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/index.md)
- [Regole di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md)

  </Tab>

</Tabs>

## Domande frequenti

<FAQ>

<Question title="Cos'è un software di localizzazione?">

Un software che adatta un prodotto ad altre lingue e regioni. Per un'app, significa una libreria i18n nel codice, più strumenti per estrarre, tradurre, revisionare, testare e consegnare il testo. Un sistema di gestione delle traduzioni è uno di questi strumenti, non l'intero stack.

</Question>

<Question title="Esiste un software di localizzazione gratuito?">

Sì. Le librerie i18n sono open source. Per la gestione delle traduzioni, Weblate e Intlayer sono gratuiti in self-hosting, e la CLI di Intlayer traduce con la vostra chiave AI. I TMS in hosting offrono di solito un piccolo piano gratuito.

</Question>

<Question title="L'AI può sostituire gli strumenti di localizzazione?">

L'AI sostituisce la maggior parte del passaggio di traduzione, non il resto. Vi servono comunque una libreria per mostrare il testo, controlli per intercettare ciò che il modello ha mancato e un modo perché le persone possano revisionare e correggere.

</Question>

</FAQ>

## Per approfondire

- [Cos'è un sistema di gestione delle traduzioni](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/translation_management_system.md)
- [Come tradurre la tua app in più lingue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/how_to_translate_an_app.md)
- [Alternativa a Crowdin](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/l10n_platform_alternative/crowdin.md)
- [Alternativa a Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/l10n_platform_alternative/Lokalise.md)
- [Alternativa a Phrase](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/l10n_platform_alternative/phrase.md)
- [Benchmark delle librerie i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/index.md)
