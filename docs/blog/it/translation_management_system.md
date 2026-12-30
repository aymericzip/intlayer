---
createdAt: 2026-12-10
updatedAt: 2026-12-20
priority: 8
title: "Cos'è un sistema di gestione delle traduzioni (TMS)? Guida 2027"
description: "Cosa fa un sistema di gestione delle traduzioni, come fatturano i TMS, quali sono open source e quando un team di sviluppo che traduce con l'AI può farne a meno."
keywords:
  - sistema di gestione delle traduzioni
  - TMS
  - cos'è un TMS
  - sistema di gestione delle traduzioni open source
  - software di gestione delle traduzioni
  - TMS gratuito
slugs:
  - blog
  - translation-management-system
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=69s
---

# Cos'è un sistema di gestione delle traduzioni, e vi serve ancora?

Un sistema di gestione delle traduzioni (TMS, translation management system) è un software che conserva il testo di un prodotto in tutte le lingue, lo invia a traduttori o alla traduzione automatica e riconsegna i file tradotti al prodotto. Si colloca tra il codice, dove le stringhe vengono usate, e le persone che le traducono.

Per vent'anni questo strato intermedio è stato necessario: i traduttori non potevano lavorare in un repository Git, e tradurre era abbastanza lento e costoso da richiedere un workflow. I grandi modelli linguistici hanno poi reso la traduzione veloce ed economica, togliendo gran parte del motivo di quel workflow. Di seguito: cosa fa oggi un TMS, come viene fatturato, quali sono open source e quando un team di sviluppo può farne a meno.

## Indice

<TOC/>

## Cosa fa un TMS

La maggior parte dei TMS copre gli stessi compiti:

- Sincronizzazione con il codice: una CLI o un'integrazione Git invia le stringhe sorgente alla piattaforma e riporta le traduzioni come file o pull request.
- Un editor per i traduttori: una stringa alla volta, con il sorgente, commenti, screenshot o un'anteprima live della pagina.
- Memoria di traduzione e glossario: le frasi già tradotte vengono riutilizzate e i termini concordati vengono imposti.
- Traduzione automatica e AI: una prima bozza da DeepL, Google o un grande modello linguistico.
- Workflow: assegnare le lingue, revisionare, approvare, seguire l'avanzamento per locale.
- Controlli di qualità: placeholder mancanti, limiti di lunghezza, termini incoerenti.
- Consegna: file nel repo, oppure aggiornamenti over-the-air tramite CDN per le app mobile.

## Come fatturano i TMS

Tre contatori, spesso combinati:

| Contatore       | Cosa viene contato                                                                  | Esempio                                                         |
| :-------------- | :---------------------------------------------------------------------------------- | :-------------------------------------------------------------- |
| Hosted words    | Parole sorgente moltiplicate per le lingue di destinazione, finché sono memorizzate | Crowdin: 500 parole in 10 lingue consumano 5.000 hosted words   |
| Processed words | Ogni parola creata o aggiornata, da una persona, un import o l'AI                   | Lokalise: un passaggio di AI su testo modificato conta di nuovo |
| Posti           | Le persone con accesso, a volte in base al ruolo                                    | Posti per sviluppatori, traduttori e revisori a prezzi diversi  |

Oltre alla piattaforma, alcuni fornitori vendono traduzione umana a parola. Phrase indica traduzione professionale da 0,06 US$ a parola.

Per confrontare i prezzi, proiettateli sulla vostra crescita: le hosted words aumentano con ogni nuovo locale, le processed words con ogni modifica (comprese quelle dell'AI), e i posti con il team.

## Il panorama dei TMS

Prezzi rilevati sulla pagina prezzi di ciascun fornitore il 10 dicembre 2026.

| TMS      | Licenza                                   | Self-hosting           | Base di fatturazione                               |
| :------- | :---------------------------------------- | :--------------------- | :------------------------------------------------- |
| Crowdin  | Proprietaria                              | No                     | Hosted words, Pro da 75 $/mese (annuale)           |
| Lokalise | Proprietaria                              | No                     | Processed words, da 149 $/mese                     |
| Phrase   | Proprietaria                              | No                     | Piani di piattaforma, più traduzione a parola      |
| Locize   | Proprietaria, creata dal team di i18next  | No                     | Parole e lingue, piano gratuito poi da 7 $/mese    |
| Tolgee   | Open core: Apache-2.0 più una licenza EE  | Sì                     | Cloud da 59 €/mese (annuale), chiave di licenza EE |
| Weblate  | GPL-3.0                                   | Sì                     | Self-hosted gratis, hosting a pagamento            |
| Intlayer | MIT (Studio: Apache 2.0 + Commons Clause) | Sì, senza limiti d'uso | Self-hosted gratis, piani cloud                    |

Diversi fornitori di TMS finanziano anche librerie i18n. Il README di i18next presenta Locize come il servizio ufficiale dei suoi creatori. Crowdin ha sponsorizzato `next-intl`, Lingui e `vue-i18n`. Paraglide è entrato in General Translation a novembre 2026. Una libreria finanziata da una piattaforma che fattura a parola ha pochi motivi per rendere gratuita la traduzione dentro il vostro repo.

## TMS open source

Se dovete possedere la piattaforma, guardate questi tre:

- Weblate è completamente open source sotto GPL e legge la maggior parte dei formati di file. È l'equivalente open source più vicino a un TMS in hosting classico, memoria di traduzione inclusa.
- Tolgee è open core. La maggior parte del codice è Apache-2.0, ma i binari ufficiali includono moduli enterprise con una licenza separata, sbloccati da una chiave.
- Intlayer è MIT (Studio: Apache 2.0 + Commons Clause) dall'inizio alla fine: libreria, CLI, visual editor, backend del CMS e dashboard. In modalità self-hosted il backend non ha limiti di posti, parole o progetti, e l'AI gira con il vostro provider. Si rivolge solo ai framework JavaScript e non ha memoria di traduzione.

- [Guida al self-hosting di Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md)

## Vi serve ancora un TMS?

<iframe title="Tutto sull'i18n: la guida completa all'internazionalizzazione web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=69&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Un TMS presuppone un catalogo centrale per locale, modificato fuori dal codice da persone che non usano Git. Quando è così, è lo strumento giusto.

Probabilmente vi serve se:

- traduttori o agenzie fanno la maggior parte del lavoro e hanno bisogno di memoria di traduzione e glossari;
- il prodotto copre più piattaforme: web, iOS e Android nativi, email del backend, documenti;
- una revisione legale o di brand deve approvare ogni stringa prima della release.

Probabilmente potete farne a meno se:

- gli sviluppatori scrivono i testi e revisionano le traduzioni nelle pull request;
- un modello AI produce la prima bozza di ogni locale;
- l'app è costruita con un solo framework JavaScript.

In questo secondo caso, i compiti del TMS si spostano nel repo. I contenuti vivono accanto al componente, la CLI completa i locale mancanti con la vostra chiave AI, la CI fallisce se manca una traduzione, e un visual editor o un CMS copre chi non scrive codice. È attorno a questo funzionamento che è costruito il [TMS di Intlayer](https://intlayer.org/tms).

- [TMS di Intlayer](https://intlayer.org/tms)
- [Automatizzare le traduzioni in CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/i18n_in_ci_cd_pipelines.md)
- [i18n per componente o centralizzata](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/per-component_vs_centralized_i18n.md)

## Domande frequenti

<FAQ>

<Question title="Che differenza c'è tra un TMS e uno strumento CAT?">

Uno strumento CAT (traduzione assistita dal computer) è l'editor in cui lavora il traduttore, con memoria di traduzione e suggerimenti terminologici. Un TMS gestisce tutto il flusso intorno: progetti, file, persone, scadenze e consegna. La maggior parte dei TMS moderni include un editor CAT.

</Question>

<Question title="Che differenza c'è tra un TMS e un CMS?">

Un CMS gestisce contenuti: pagine, articoli, dati di prodotto, di solito prima in una sola lingua. Un TMS gestisce la traduzione di contenuti che vivono altrove. I CMS headless con localizzazione integrata, come il Intlayer Studio, rendono meno netto il confine per i contenuti di un'app.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)

</Question>

<Question title="Esiste un sistema di gestione delle traduzioni gratuito?">

Weblate e Intlayer sono gratuiti in self-hosting, senza limiti d'uso. La versione self-hosted di Tolgee è gratuita per la parte Apache-2.0. Crowdin è gratuito per i progetti open source pubblici, e diversi TMS in hosting hanno un piccolo piano gratuito.

</Question>

<Question title="Qual è il TMS migliore per gli sviluppatori?">

Dipende da chi traduce. Se sono i traduttori, scegliete il TMS con la migliore integrazione Git per il vostro stack e un contatore adatto al vostro ritmo di release. Se sono gli sviluppatori e l'AI, una libreria con la traduzione AI nella CLI elimina del tutto il passaggio di sincronizzazione. Le [pagine sulle alternative](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/l10n_platform_alternative/crowdin.md) confrontano le opzioni principali.

- [pagine sulle alternative](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/l10n_platform_alternative/crowdin.md)

</Question>

</FAQ>

## Per approfondire

- [Alternativa a Crowdin](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/l10n_platform_alternative/crowdin.md)
- [Alternativa a Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/l10n_platform_alternative/Lokalise.md)
- [Alternativa a Phrase](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/l10n_platform_alternative/phrase.md)
- [Strumenti di localizzazione software per app JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/software_localization_tools.md)
- [Cos'è l'internazionalizzazione](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/what_is_internationalization.md)
