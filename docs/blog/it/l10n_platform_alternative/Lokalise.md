---
createdAt: 2025-12-18
updatedAt: 2026-12-10
priority: 8
title: "Alternativa open source a Lokalise per app JavaScript"
description: "Lokalise ora fattura a parole elaborate, AI inclusa. Intlayer è un'alternativa open source per app JS: self-hosted, le vostre chiavi AI, contenuti tipizzati."
keywords:
  - alternativa a lokalise
  - concorrenti di lokalise
  - prezzi lokalise
  - alternativa open source a lokalise
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - lokalise
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: Versione iniziale
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
---

# Un'alternativa open source a Lokalise per app JavaScript

Lokalise si è fatto un nome come il TMS (translation management system) che agli sviluppatori non dispiaceva usare: un editor pulito, un'API solida, un plugin per Figma, aggiornamenti over-the-air per le app mobile. Per un team di prodotto che rilascia web, iOS e Android da un unico set di chiavi, lo fa ancora bene.

Lokalise ora fattura a parole elaborate, e la traduzione AI rientra nel conteggio. Se l'AI produce la maggior parte delle vostre traduzioni, pagate la tariffa a parola del vostro piano per un lavoro che dal provider del modello costa molto meno.

## Indice

<TOC/>

## Risposta breve

Tenete Lokalise se:

- rilasciate app iOS e Android native e contate sugli aggiornamenti over-the-air delle stringhe;
- i designer lavorano i testi in Figma prima che gli sviluppatori scrivano il codice;
- volete una piattaforma in hosting, senza infrastruttura da gestire.

Valutate Intlayer se:

- il vostro prodotto è una web app costruita con React, Next.js, Vue, Nuxt, Svelte, Angular o un altro framework JavaScript;
- l'AI fa la maggior parte della traduzione e quello che pagate è la quota di parole elaborate;
- volete contenuti tipizzati nella codebase, o dovete fare self-hosting.

## Come fattura oggi Lokalise

I piani di Lokalise si basano sulle parole elaborate, non sulle chiavi né sui posti. Secondo il suo help center, una parola conta quando un'operazione crea o aggiorna contenuto nella lingua base o in una lingua di destinazione, a mano, tramite import, con l'AI o con la traduzione automatica. Una chiave eliminata e poi reimportata conta di nuovo.

Piani indicati sulla pagina prezzi di Lokalise il 10 dicembre 2026:

| Piano      | Prezzo       |
| :--------- | :----------- |
| Explorer   | 149 $/mese   |
| Growth     | 379 $/mese   |
| Advanced   | 1.049 $/mese |
| Enterprise | su richiesta |

Per un team che traduce prima con l'AI, ogni modifica al testo sorgente che avvia un nuovo passaggio di AI ricalcola le parole, e il prezzo della traduzione AI segue il piano anziché il costo reale del modello.

## Lo stesso ciclo con Intlayer

<iframe title="Visual Editor + CMS per la vostra web app: Intlayer spiegato" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Intlayer tiene il ciclo dentro il vostro repo e la vostra CI:

- Ogni componente ha un file `.content.ts` o JSON con tutti i locale. I tipi sono generati: `tsc` trova una chiave mancante e la build trova un locale mancante.
- `npx intlayer fill` invia solo i campi nuovi o modificati al vostro provider (OpenAI, Anthropic, Mistral, Gemini) o a un modello locale tramite Ollama o LM Studio. Un file journal registra cosa è già tradotto, quindi un testo invariato non viene mai inviato due volte.
- Chi non sviluppa modifica il testo nel visual editor, che gira sopra la vostra app e riscrive le modifiche nei file di contenuto. Il CMS gestisce i contenuti che devono cambiare senza deploy.
- Potete usare il cloud Intlayer, oppure fare self-hosting del CMS e dell'editor con Docker. La versione self-hosted è Apache-2.0 + Commons Clause, senza limiti di posti, parole o progetti.
- `intlayer scan` analizza una pagina deployata: `hreflang`, link canonici, `<html lang>` e contenuti di altri locale che finiscono nel bundle JavaScript, cosa che un TMS non controlla.

- [comando fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/fill.md)
- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)
- [guida al self-hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md)
- [comando scan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/scan.md)

## A confronto

|                     | Lokalise                                     | Intlayer                                  |
| :------------------ | :------------------------------------------- | :---------------------------------------- |
| Licenza             | Proprietaria                                 | Apache-2.0 (CMS: Commons Clause)          |
| Hosting             | Cloud Lokalise                               | Self-hosted gratis, oppure cloud Intlayer |
| Fatturazione        | Parole elaborate, in base al piano           | Gratis in self-hosting, costo del modello |
| Traduzione AI       | Integrata, conteggiata come parole elaborate | La vostra chiave o un modello locale      |
| Fonte di verità     | Progetto Lokalise, sincronizzato con il repo | Il repo, opzionalmente il CMS             |
| Type safety         | Dipende dalla vostra libreria i18n           | Generata dai contenuti                    |
| Strumenti di design | Plugin Figma                                 | Nessuno                                   |
| Mobile              | SDK iOS e Android, over-the-air              | Solo React Native ed Expo                 |
| Piattaforme         | Tutte                                        | Solo framework JavaScript                 |
| Audit i18n e SEO    | No                                           | `intlayer scan`, estensione Chrome        |

## Dove Intlayer non arriva

- Copre solo i framework JavaScript: niente iOS o Android nativi, niente PHP, Ruby, Python, Java o .NET.
- Non c'è integrazione con strumenti di design, quindi i testi scritti in Figma vanno riportati a mano.
- Non c'è memoria di traduzione né gestione dei glossari. Terminologia e tono vanno nel prompt `applicationContext`.
- Il self-hosting richiede tempo di gestione. Se non volete gestire nulla, usate la versione cloud o restate su un TMS in hosting.

## Domande frequenti

<FAQ>

<Question title="Libreria i18n open source o TMS: cosa conviene a un team guidato dagli sviluppatori?">

Per un team in cui gli sviluppatori scrivono e revisionano i testi, di solito vince una libreria con la traduzione AI nella CLI: un'unica fonte di verità, nessuna sincronizzazione e tipi su ogni chiave. Un TMS si giustifica quando chi non sviluppa traduce la maggior parte dei contenuti, o quando il prodotto copre piattaforme che la libreria non gestisce.

</Question>

<Question title="Quali sono i principali concorrenti di Lokalise?">

TMS in hosting: Crowdin, Phrase, Transifex, Smartling. Open source: Weblate sotto GPL, e Tolgee, che è open core. Per le app JavaScript che traducono con l'AI, Intlayer sostituisce il TMS con una libreria, una CLI e un CMS self-hostable.

</Question>

<Question title="Quale piattaforma di traduzione per una startup senza team ops?">

Una in hosting. Con Intlayer significa la versione cloud, oppure solo la CLI: `fill` e `test` girano nella vostra CI esistente senza server. Il self-hosting è gratuito, ma backup e aggiornamenti diventano responsabilità vostra.

</Question>

<Question title="Posso lasciare Lokalise senza riscrivere i componenti?">

Sì. Scaricate i vostri file da Lokalise, poi usate l'adapter di compatibilità della vostra libreria (`react-i18next`, `next-intl`, `vue-i18n`, `react-intl`, Lingui) o il plugin di sincronizzazione JSON. I componenti mantengono la loro API attuale.

- [adapter di compatibilità](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/index.md)
- [plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/plugins/sync-json.md)

</Question>

</FAQ>

## Per approfondire

- [Alternativa a Crowdin](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/l10n_platform_alternative/crowdin.md)
- [Alternativa a Phrase](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/l10n_platform_alternative/phrase.md)
- [Automatizzare le traduzioni in CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/i18n_in_ci_cd_pipelines.md)
- [Rilevare le traduzioni mancanti](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/detecting_missing_translations.md)
