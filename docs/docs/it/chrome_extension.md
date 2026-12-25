---
createdAt: 2026-09-22
updatedAt: 2026-12-24
priority: 6
title: Estensione Chrome & Firefox, Scanner i18n & SEO
description: Ispeziona la configurazione i18n di qualsiasi sito web con l'estensione Chrome di Intlayer. Rileva framework, libreria i18n, lingue, tag hreflang e SEO ed esegui un audit SEO i18n completo.
keywords:
  - Estensione Chrome
  - Scanner i18n
  - Controllo hreflang
  - SEO multilingue
  - Intlayer
  - Localizzazione
  - Strumenti di sviluppo
slugs:
  - doc
  - chrome-extension
history:
  - version: 10.0.0
    date: 2026-12-24
    changes: "Verifica delle statistiche di un sito, connessione a uno Studio self-hosted, test del server live"
  - version: 9.5.13
    date: 2026-09-30
    changes: "Aggiunto il supporto WebMCP per gli agenti IA del browser"
  - version: 9.5.6
    date: 2026-09-22
    changes: "Inizializzazione cronologia"
author: aymericzip
---

# Estensione Chrome & Firefox: Scanner i18n & SEO

## Panoramica

[**Intlayer i18n Scanner**](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc) è l'estensione ufficiale di Chrome per **Intlayer**. Aprila su qualsiasi sito web per vedere come il sito gestisce l'internazionalizzazione: quale framework e libreria i18n utilizza, quali lingue espone e se i suoi tag SEO multilingue sono impostati correttamente.

Funziona su qualsiasi sito web, indipendentemente dal fatto che utilizzi o meno Intlayer.

![Estensione Chrome Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension.png?raw=true)

[Link all'estensione per Chrome](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc)

[Link al componente aggiuntivo per Firefox](https://addons.mozilla.org/en-US/firefox/addon/intlayer-i18n-scanner/)

## Funzionalità

- **Rilevamento delle tecnologie**: identifica il framework (Next.js, Nuxt, Astro, SvelteKit, Angular, Vue.js, Qwik, React, Gatsby, WordPress) e la libreria i18n (Intlayer, i18next, Vue I18n, @nuxtjs/i18n, Angular @angular/localize, next-intl / next-i18next, Weglot, Localize, WPML, Polylang). Ogni rilevamento mostra gli elementi che lo hanno attivato, come una variabile globale, un cookie o un marcatore DOM.
- **Lingue**: elenca le lingue trovate nell'attributo `lang`, nei tag hreflang e `og:locale`, nel prefisso di lingua dell'URL e nei cookie o voci di memorizzazione della lingua.
- **Tag SEO i18n**: controlla `html lang`, `html dir`, il link canonico, i tag hreflang, `x-default`, `og:locale` e la percentuale di link interni localizzati.
- **Navigazione tra le locale**: passa con un clic dalla pagina corrente a una delle sue versioni localizzate, in base ai suoi tag hreflang.
- **Ricerca nella sitemap**: cerca tra tutte le pagine elencate nella sitemap del sito e le apre nella scheda corrente.
- **Audit completo**: esegue lo stesso audit dello [Scanner SEO i18n](https://intlayer.org/i18n-seo-scanner) e mostra un punteggio in tempo reale.
- **Verifica delle statistiche**: su un sito creato con Intlayer, verifica che le statistiche arrivino al tuo progetto in Studio.
- **Test del server live**: su un sito creato con Intlayer, mostra i feature flag inviati dal suo server live e ogni modifica fatta in Studio appena arriva.
- **Strumenti per agenti IA (WebMCP)**: consente a un agente IA in esecuzione nel browser di ispezionare, navigare e analizzare il sito corrente al posto tuo.

## Installazione

<Tabs group="browser">
  <Tab label="Chrome" value="chrome">

Installa [**Intlayer i18n Scanner**](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc) dal Chrome Web Store, quindi fissala sulla barra degli strumenti.

L'estensione funziona su Chrome e su qualsiasi browser basato su Chromium che supporta le estensioni del Chrome Web Store (Edge, Brave, Arc, Opera).

  </Tab>
  <Tab label="Firefox" value="firefox">

Installa [**Intlayer i18n Scanner**](https://addons.mozilla.org/en-US/firefox/addon/intlayer-i18n-scanner/) dai componenti aggiuntivi di Firefox, quindi fissala sulla barra degli strumenti.

  </Tab>
</Tabs>

## Utilizzo

### Ispezionare una pagina

1. Apri il sito web che desideri ispezionare.
2. Fai clic sull'icona di **Intlayer i18n Scanner** nella barra degli strumenti.
3. Il popup mostra le sezioni **Tecnologie rilevate**, **Lingue** e **Tag SEO i18n** per la pagina corrente.

Il rilevamento viene eseguito localmente nel browser, solo sulla scheda attiva.

### Navigare tra le locale

![Navigazione dell'estensione Chrome Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_navigation.png?raw=true)

La sezione **Naviga** elenca le **Versioni localizzate** della pagina corrente, lette dai suoi tag hreflang. Clicca su una locale per aprire quella versione nella scheda corrente.

In **Pagine della sitemap**, digita per cercare tra gli URL della sitemap del sito, poi clicca su un risultato per aprirlo.

### Eseguire un audit completo

![Punteggio dell'audit dell'estensione Chrome Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_audit_score.png?raw=true)

Scorri fino alla sezione **Audit completo** e fai clic su **Esegui audit i18n completo**. I risultati arrivano in streaming al termine di ogni verifica, raggruppati in:

- **Pagina**: attributi `html lang` e `dir`, lingua corrente, tag hreflang, `x-default`, link canonico, link interni localizzati, selettore di lingua, icone delle bandiere e contenuto non utilizzato della lingua incluso nel bundle JavaScript.
- **Robots.txt**: presenza e verifica che i percorsi di lingua rimangano accessibili ai crawler.
- **Sitemap**: presenza, ogni lingua elencata, link alternativi e `x-default`.
- **Dominio**: numero di lingue scoperte nell'intero sito.

Ogni controllo è contrassegnato come superato, avviso o fallito e il punteggio riassume lo stato generale del SEO i18n della pagina.

### Verificare le statistiche del tuo sito

1. Apri il tuo sito. Quando Intlayer viene rilevato, tra le tecnologie rilevate appare una riga **Statistiche**.
2. Fai clic su **Accedi a Studio** se non hai effettuato l'accesso, poi torna al pannello.
3. Fai clic su **Verifica le statistiche**. Può richiedere fino a un minuto.

Intlayer cerca tra i tuoi progetti quello il cui `auth.applicationURL` copre il sito, poi visita quell'URL dal suo server per vedere quale chiave di accesso usa. Il pannello mostra quando Studio ha ricevuto l'ultima visualizzazione, o cosa correggere. La visita non viene conteggiata nelle statistiche.

### Testare il server live

Fai clic su **Testa il server live** nella riga **Contenuti live**, visibile quando Intlayer viene rilevato. Non serve accedere. Il pannello elenca i feature flag che il sito riceve da [`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/live-sync.md). Modifica un flag o un contenuto in Studio: il suo nome appare nel pannello quando la modifica raggiunge il sito. Se il test fallisce, il pannello indica se il server live manca o se il suo flusso di eventi è bloccato, ad esempio da un proxy che bufferizza le risposte.

### Connettersi a uno Studio self-hosted

Apri il menu dell'account, espandi **Istanza di Studio**, inserisci `STUDIO_URL` e `BACKEND_URL` della tua [istanza self-hosted](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md) e fai clic su **Connetti**. Il browser chiede l'accesso all'host dell'API. L'account e la verifica delle statistiche usano poi la tua istanza; gli audit completi restano su `back.intlayer.org`.

### Uso con un agente IA (WebMCP)

L'estensione supporta [WebMCP](https://webmachinelearning.github.io/webmcp/), lo standard che consente a siti web ed estensioni di esporre strumenti agli agenti IA in esecuzione nel browser. Finché il popup è aperto, un agente può usare l'estensione come te, ad esempio per:

- Spiegare come il sito corrente gestisce l'internazionalizzazione e quale guida di migrazione Intlayer si adatta alla sua libreria i18n.
- Navigare nel sito: passare a una versione localizzata della pagina, oppure trovare e aprire una pagina elencata nella sitemap.
- Eseguire un audit completo, riassumere i controlli non superati e suggerire come correggerli.
- Rispondere a domande su Intlayer a partire dalla sua documentazione.

## Privacy e autorizzazioni

L'estensione richiede autorizzazioni minime:

- **activeTab** e **scripting**: il rilevatore viene eseguito solo sulla scheda attualmente visualizzata e solo quando si apre il popup.
- **back.intlayer.org**: riceve l'URL della pagina ispezionata con le tecnologie rilevate, l'URL da analizzare quando avvii un audit completo e l'origine del sito quando ne verifichi le statistiche. Legge anche la tua sessione di Studio. Un'istanza self-hosted lo sostituisce per la sessione e la verifica delle statistiche.
- **mcp.intlayer.org**: contattato solo quando è disponibile un agente del browser WebMCP, per caricare gli strumenti di documentazione di Intlayer.

Non viene raccolta alcuna cronologia di navigazione e nulla viene eseguito in background.

## FAQ

<FAQ>

<Question title="Il sito web deve utilizzare Intlayer?">

No. L'estensione ispeziona qualsiasi sito web, indipendentemente dal framework o dalla libreria i18n utilizzata.

</Question>
<Question title="Perché una tecnologia non viene rilevata?">

Il rilevamento si basa su ciò che la pagina espone nel browser: variabili globali, cookie, meta tag e marcatori DOM. Alcune build di produzione rimuovono questi marcatori, quindi una libreria può essere in uso senza lasciare una traccia visibile.

</Question>
<Question title="Come posso risolvere i problemi riscontrati dall'audit?">

La maggior parte dei controlli corrisponde a un'impostazione di routing o di metadati. Con Intlayer, hreflang, canonico, `x-default`, link localizzati, sitemap e robots.txt vengono generati dalla tua [configurazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md). Consulta la guida all'integrazione per il tuo framework, ad esempio [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nextjs_16.md), [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nuxt.md) o [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_tanstack.md).

- [configurazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md)
- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nextjs_16.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nuxt.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_tanstack.md)

</Question>

</FAQ>

## Strumenti correlati

- [Estensione VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md)
- [Server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/mcp_server.md)
- [Server LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/lsp.md)
