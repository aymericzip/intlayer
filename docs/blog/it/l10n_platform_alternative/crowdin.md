---
createdAt: 2025-12-18
updatedAt: 2026-12-27
priority: 8
title: "Alternativa open source a Crowdin per app JavaScript"
description: "Cercate un'alternativa più economica a Crowdin? Intlayer è open source, self-hostable gratis e traduce con le vostre chiavi AI. Prezzi, limiti, migrazione."
keywords:
  - alternativa a crowdin
  - alternative a crowdin
  - alternativa open source a crowdin
  - prezzi crowdin
  - crowdin vs lokalise
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - crowdin
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: Versione iniziale
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
---

# Un'alternativa open source a Crowdin per app JavaScript

Crowdin è un TMS (translation management system) maturo. Legge quasi ogni formato di file, ospita una grande comunità di traduttori ed è gratuito per i progetti open source pubblici. Se localizzate un'app mobile, un backend PHP e un help center nello stesso posto, è difficile da sostituire.

Questa pagina tratta un caso più ristretto: un'app JavaScript o TypeScript in cui un modello AI produce ormai la maggior parte delle traduzioni e gli sviluppatori le revisionano. Lì, un TMS in hosting aggiunge un passaggio di sincronizzazione, una fattura a parola e una seconda copia dei vostri contenuti accanto al codice.

## Indice

<TOC/>

## Risposta breve

Tenete Crowdin se:

- traducete anche contenuti non JavaScript: XML Android, strings iOS, PHP, documenti Office;
- traduttori volontari o di agenzia lavorano ogni giorno nell'editor di Crowdin;
- il vostro progetto è pubblico e open source, quindi il piano Free lo copre.

Valutate Intlayer se:

- la vostra app gira su React, Next.js, Vue, Nuxt, Svelte, Angular, Solid o un altro framework JavaScript;
- l'AI fa la maggior parte della traduzione e preferite pagare il provider del modello piuttosto che una piattaforma a parola;
- dovete fare self-hosting, o volete contenuti tipizzati e revisionati nella codebase.

## Quanto costa Crowdin

Crowdin fattura in hosted words: le parole dei file sorgente moltiplicate per il numero di lingue di destinazione. Un file di 500 parole in un progetto con 10 lingue di destinazione consuma 5.000 hosted words.

Piani indicati sulla pagina prezzi di Crowdin il 10 dicembre 2026:

| Piano    | Prezzo (fatturazione annuale) | Hosted words                                   |
| :------- | :---------------------------- | :--------------------------------------------- |
| Free     | 0 $                           | 40.000, un progetto privato, progetti pubblici |
| Pro      | da 75 $/mese                  | 80.000                                         |
| Team     | da 450 $/mese                 | 500.000                                        |
| Business | su richiesta                  | personalizzato                                 |

Un'app con 8.000 parole sorgente in 10 lingue riempie già il piano Pro, e ogni nuovo locale aggiunge di nuovo tutto il sorgente.

## Crowdin e le librerie i18n

Crowdin finanzia una buona parte dell'ecosistema i18n JavaScript:

- `next-intl` mostrava Crowdin come partner nel suo README fino alla versione 4.15;
- il README di Lingui riporta un logo partner di Crowdin, e il suo secondo committer più attivo è engineering lead in Crowdin;
- Crowdin sponsorizza il maintainer di `vue-i18n` su GitHub.

Crowdin non ha comprato questi progetti, che restano sotto licenza MIT. Il finanziamento li tiene in vita, e ne orienta anche la roadmap. Crowdin guadagna sulle parole memorizzate ed elaborate sulla sua piattaforma, quindi una libreria che traducesse la vostra app gratis, nel vostro repo, con il vostro modello, farebbe concorrenza al suo prodotto principale.

Intlayer non vende nulla a parola. Il comando `fill` chiama il modello con la vostra chiave, e il CMS self-hosted è lo stesso codice della versione cloud, senza limiti.

## Cosa fa Intlayer di diverso

<iframe title="Visual Editor + CMS per la vostra web app: Intlayer spiegato" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Intlayer è nato come libreria i18n e attorno è cresciuto un CMS. Le parti che sostituiscono un TMS:

- Ogni componente dichiara i suoi contenuti in un file `.content.ts` o JSON accanto a sé. I tipi sono generati da quei contenuti: un locale mancante fa fallire la build, e non c'è nessun progetto remoto da tenere sincronizzato.
- `npx intlayer fill` traduce i campi nuovi o modificati con la vostra chiave OpenAI, Anthropic, Mistral o Gemini, oppure con un modello locale tramite Ollama o LM Studio. Pagate direttamente il provider.
- Il CMS e il visual editor sono distribuiti come immagini Docker, un container all-in-one oppure uno stack Compose. Tutto è Apache-2.0 + Commons Clause, senza limiti di posti, parole o progetti.
- Nel visual editor cliccate su un testo della vostra app in esecuzione e lo modificate. La modifica viene riscritta nel file di contenuto giusto e passa dalla vostra review abituale.
- In CI, `intlayer test` elenca le traduzioni mancanti, e `intlayer scan` analizza una pagina deployata: `hreflang`, link canonici, `<html lang>` e quanto contenuto di altri locale finisce nel JavaScript.
- Gli adapter di compatibilità mantengono le API di `next-intl`, `vue-i18n`, Lingui, `react-i18next` e `react-intl`, e i vostri file JSON o PO restano dove sono.

- [guida al self-hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md)
- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)
- [comando scan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/scan.md)
- [adapter di compatibilità](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/index.md)

## A confronto

|                      | Crowdin                                         | Intlayer                                  |
| :------------------- | :---------------------------------------------- | :---------------------------------------- |
| Licenza              | Piattaforma proprietaria, CLI e SDK open source | Apache-2.0 (CMS: Commons Clause)          |
| Hosting              | Cloud Crowdin                                   | Self-hosted gratis, oppure cloud Intlayer |
| Fatturazione         | Hosted words, in base al piano                  | Gratis in self-hosting, costo del modello |
| Traduzione AI        | Integrata, nei piani Crowdin                    | La vostra chiave o un modello locale      |
| Fonte di verità      | Progetto Crowdin, sincronizzato con il repo     | Il repo, opzionalmente il CMS             |
| Type safety          | Dipende dalla vostra libreria i18n              | Generata dai contenuti                    |
| Modifica in contesto | Sì                                              | Sì, riscrive i file di contenuto          |
| Formati di file      | Decine: JSON, XLIFF, PO, Android, iOS, Office…  | JSON, PO, `.content.ts`, Markdown         |
| Piattaforme          | Tutte                                           | Solo framework JavaScript                 |
| Traduttori umani     | Marketplace di fornitori e community            | I vostri revisori                         |
| Audit i18n e SEO     | No                                              | `intlayer scan`, estensione Chrome        |

## Dove Intlayer non arriva

- Copre solo i framework JavaScript. Nessun supporto per PHP, Ruby, Python, Java, .NET, iOS nativo o Android nativo. React Native ed Expo sono supportati.
- Non c'è memoria di traduzione, gestione dei glossari né marketplace di fornitori. Terminologia e tono vanno nel prompt `applicationContext` della configurazione AI.
- Il self-hosting non costa nulla in licenze, ma backup, aggiornamenti, server di posta e costo del modello sono a carico vostro.
- L'ecosistema è più piccolo. Crowdin ha anni di integrazioni con strumenti di design, help center e agenzie di traduzione.

## Lasciare Crowdin

<Steps>
<Step number={1} title="Scaricate le traduzioni un'ultima volta">

Eseguite `crowdin download` così il vostro repo contiene l'ultima versione di ogni locale.

</Step>
<Step number={2} title="Tenete la vostra libreria attuale">

Installate l'adapter di compatibilità della vostra libreria, oppure il plugin di sincronizzazione JSON o PO. Componenti e file dei messaggi restano come sono.

- [plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/plugins/sync-json.md)
- [plugin sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/plugins/sync-po.md)

</Step>
<Step number={3} title="Traducete dalla vostra macchina, poi dalla CI">

Aggiungete un provider AI in `intlayer.config.ts`, eseguite `npx intlayer fill` e revisionate il diff. Poi eseguite lo stesso comando in CI a ogni pull request.

- [guida CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/CI_CD.md)

</Step>
<Step number={4} title="Date un editor a chi non sviluppa, se serve">

Avviate il visual editor per i contenuti gestiti dagli sviluppatori, oppure fate self-hosting del CMS per i contenuti gestiti da un team marketing.

</Step>
</Steps>

<iframe title="Come automatizzare le traduzioni JSON di next-intl usando Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Domande frequenti

<FAQ>

<Question title="Crowdin è open source?">

No. La piattaforma è proprietaria. La sua CLI e diversi SDK sono open source su GitHub, e i progetti open source pubblici possono usare la piattaforma gratis.

</Question>

<Question title="Esiste un'alternativa gratuita a Crowdin?">

Per le app JavaScript, Intlayer self-hosted è gratuito e senza limiti d'uso: pagate solo il vostro provider AI. Per qualsiasi formato di file, Weblate è un TMS completamente open source sotto GPL, più vicino al modo di lavorare di Crowdin. Tolgee è open core: la maggior parte del codice è Apache-2.0, e le funzioni enterprise richiedono una chiave di licenza.

</Question>

<Question title="Esiste un'alternativa più economica a Crowdin che usa l'AI invece di traduttori umani?">

Sì. Con Intlayer la chiamata AI parte direttamente dalla vostra macchina o dalla vostra CI verso il vostro provider, quindi una traduzione costa quello che il modello fa pagare per i token, senza ricarico a parola.

</Question>

<Question title="Crowdin o Lokalise?">

Entrambi sono TMS in hosting fatturati a parole, con un contatore diverso. Crowdin conta le hosted words, cioè le parole memorizzate per le lingue di destinazione. Lokalise conta le processed words, ogni parola creata o aggiornata, anche dall'AI o dalla traduzione automatica. Contenuti stabili favoriscono il modello di Lokalise; aggiornamenti frequenti favoriscono quello di Crowdin. Vedete l'[alternativa a Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/l10n_platform_alternative/Lokalise.md).

- [alternativa a Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/l10n_platform_alternative/Lokalise.md)

</Question>

<Question title="Posso tenere next-intl, Lingui o vue-i18n?">

Sì. Gli adapter di compatibilità ne mantengono l'API, quindi potete adottare prima la CLI, l'editor e il CMS, e migrare i componenti più avanti se volete.

</Question>

</FAQ>

## Per approfondire

- [Alternativa a Phrase](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/l10n_platform_alternative/phrase.md)
- [Alternativa a Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/l10n_platform_alternative/Lokalise.md)
- [Automatizzare le traduzioni in CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/i18n_in_ci_cd_pipelines.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)
- [La migliore libreria i18n per React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/how_to_pick_react_i18n_library.md)
