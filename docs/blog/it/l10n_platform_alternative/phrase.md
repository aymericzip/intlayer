---
createdAt: 2025-12-18
updatedAt: 2026-12-27
priority: 8
title: "Alternativa open source a Phrase Strings per app JS"
description: "Phrase Strings e Intlayer a confronto per app JavaScript: modello di prezzo, workflow dello sviluppatore, traduzione AI con le vostre chiavi, self-hosting e limiti."
keywords:
  - alternativa a phrase
  - alternativa a phrase strings
  - alternativa a memsource
  - phrase tms
  - tms open source
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - phrase
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: Versione iniziale
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
---

# Un'alternativa open source a Phrase Strings per app JavaScript

Phrase sono due prodotti sotto un unico marchio. Memsource, un TMS (translation management system) per documenti, ha comprato Phrase, uno strumento basato su chiavi per le stringhe software, a gennaio 2021. I marchi si sono fusi a settembre 2022: Memsource è diventato Phrase TMS e il prodotto originale è diventato Phrase Strings.

Questa storia spiega per chi è fatto Phrase: team di localizzazione che gestiscono la traduzione come un reparto, con agenzie, memorie di traduzione, punteggi di qualità e workflow che coprono documenti, app e contenuti marketing. Molti team non assomigliano affatto a questo: pochi sviluppatori rilasciano un'app JavaScript e ne traducono gran parte con l'AI.

## Indice

<TOC/>

## Risposta breve

Tenete Phrase se:

- un team di localizzazione coordina agenzie e traduttori freelance, con memoria di traduzione e punteggi di qualità;
- traducete documenti, file InDesign o sottotitoli oltre alla vostra app;
- l'ufficio acquisti richiede un fornitore enterprise con SSO, log di audit e contratto di supporto.

Valutate Intlayer se:

- sono gli sviluppatori a occuparsi delle traduzioni e non c'è un reparto di localizzazione da attrezzare;
- la vostra app gira su React, Next.js, Vue, Nuxt, Svelte, Angular o un altro framework JavaScript;
- volete una traduzione AI fatturata dal vostro provider di modelli, e la possibilità di ospitare tutto da soli.

## Come guadagna Phrase

Phrase vende i suoi piani su tre linee: aziende, sviluppatori e designer, freelance e LSP. La sua pagina prezzi vende anche traduzione professionale tramite la piattaforma, a partire da 0,06 US$ a parola (verificato il 10 dicembre 2026).

È un modello legittimo, e la piattaforma è costruita attorno a esso: bozze AI, punteggi di qualità che segnalano i segmenti da far rivedere a una persona, fornitori a un clic di distanza. Se la vostra app ha bisogno solo di traduzioni AI revisionate dallo sviluppatore che ha scritto la funzionalità, pagate una pipeline che non usate.

## Il workflow dello sviluppatore a confronto

Con Phrase Strings il codice contiene le chiavi e la piattaforma contiene il testo. Un ciclo tipico:

1. Uno sviluppatore aggiunge chiavi a un file JSON o YAML e le invia con la CLI di Phrase o la sincronizzazione GitHub.
2. Traduttori o l'AI completano gli altri locale in Phrase.
3. Lo sviluppatore riscarica le traduzioni prima della release.

Con Intlayer il ciclo resta nel repo:

1. Uno sviluppatore scrive il componente e il suo file `.content.ts`, oppure lascia che `npx intlayer extract` estragga le stringhe dal componente.
2. `npx intlayer fill` traduce i locale mancanti con la vostra chiave AI.
3. `npx intlayer test` fa fallire la CI se manca ancora un locale.

<iframe title="Come automatizzare le traduzioni JSON di next-intl usando Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Senza passaggio di sincronizzazione non ci sono conflitti tra repo e piattaforma, né release bloccate da un pull che nessuno ha lanciato. Chi non sviluppa ha comunque un'interfaccia: il visual editor modifica l'app in esecuzione e riscrive i file di contenuto, e il CMS modifica i contenuti che cambiano senza deploy.

- [comando extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/extract.md)
- [comando fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/fill.md)
- [comando test](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/test.md)
- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)

## A confronto

|                           | Phrase Strings                                  | Intlayer                                   |
| :------------------------ | :---------------------------------------------- | :----------------------------------------- |
| Pensato per               | Team di localizzazione, agenzie, grandi aziende | Sviluppatori che rilasciano app JavaScript |
| Licenza                   | Proprietaria                                    | MIT (Studio: Apache 2.0 + Commons Clause)  |
| Hosting                   | Cloud Phrase                                    | Self-hosted gratis, oppure cloud Intlayer  |
| Traduzione AI             | Integrata, nei piani Phrase                     | La vostra chiave o un modello locale       |
| Traduzione umana          | Venduta sulla piattaforma, da 0,06 US$ a parola | I vostri revisori                          |
| Memoria di traduzione, QA | Sì                                              | No                                         |
| Fonte di verità           | Progetto Phrase, sincronizzato con il repo      | Il repo, opzionalmente il CMS              |
| Type safety               | Dipende dalla vostra libreria i18n              | Generata dai contenuti                     |
| Agenti AI                 | Server MCP                                      | Server MCP, Agent Skills, LSP              |
| Documenti                 | Sì, tramite Phrase TMS                          | Solo Markdown (`intlayer doc translate`)   |
| Piattaforme               | Tutte                                           | Solo framework JavaScript                  |
| Audit i18n e SEO          | No                                              | `intlayer scan`, estensione Chrome         |

## Dove Intlayer non arriva

- Non ha nessuno degli strumenti su cui conta un team di localizzazione: niente memoria di traduzione, gestione dei glossari, punteggi di qualità o gestione dei fornitori. Terminologia e tono vanno nel prompt `applicationContext`.
- Markdown è l'unico formato di documento. Word, InDesign e sottotitoli non sono supportati.
- Copre solo i framework JavaScript: niente PHP, Ruby, Python, Java, .NET, iOS nativo o Android nativo. React Native ed Expo sono supportati.
- Se fate self-hosting, backup, aggiornamenti e costo del modello sono a carico vostro.

## Cosa copre "gratis"

Intlayer è MIT (Studio: Apache 2.0 + Commons Clause) dall'inizio alla fine: la libreria, la CLI, il visual editor, il backend del CMS e la dashboard. In modalità self-hosted il backend disattiva del tutto la fatturazione: nessun limite di posti, progetti o spazio, e l'AI gira con la configurazione del vostro provider. Il cloud Intlayer ospitato ha piani a pagamento per i team che preferiscono non gestire server.

Pagate comunque due cose: la macchina su cui gira e i token consumati dal vostro modello.

- [guida al self-hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md)

## Domande frequenti

<FAQ>

<Question title="Phrase e Memsource sono la stessa cosa?">

Memsource ha comprato Phrase a gennaio 2021, e i due marchi si sono fusi a settembre 2022. Memsource TMS è diventato Phrase TMS, e il prodotto Phrase originale è diventato Phrase Strings.

</Question>

<Question title="Esiste un'alternativa open source a Phrase?">

Per le app JavaScript, Intlayer sostituisce Phrase Strings e si può ospitare da soli sotto Apache-2.0 + Commons Clause. Per la traduzione di documenti e i workflow TMS classici, Weblate è completamente open source sotto GPL. Tolgee è open core: la maggior parte del codice è Apache-2.0, e le funzioni enterprise richiedono una chiave di licenza.

</Question>

<Question title="Intlayer si integra con uno stack esistente?">

Sì, se lo stack è JavaScript. Gli adapter di compatibilità mantengono le API di `next-intl`, `vue-i18n`, `react-i18next`, `react-intl` e Lingui, e i plugin di sincronizzazione lasciano i vostri file JSON o PO come sono.

- [adapter di compatibilità](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/index.md)

</Question>

<Question title="Posso usare Phrase e Intlayer insieme?">

Sì. Intlayer può scrivere i suoi contenuti in file JSON o PO, che Phrase Strings importa. Potete tenere Phrase per i documenti marketing e lasciare che gli sviluppatori gestiscano l'app con Intlayer.

</Question>

</FAQ>

## Per approfondire

- [Alternativa a Crowdin](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/l10n_platform_alternative/crowdin.md)
- [Alternativa a Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/l10n_platform_alternative/Lokalise.md)
- [Automatizzare le traduzioni in CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/i18n_in_ci_cd_pipelines.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)
