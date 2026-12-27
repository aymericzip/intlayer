---
createdAt: 2026-09-22
updatedAt: 2026-12-27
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
    changes: "Testare le funzionalità Intlayer di un sito (statistiche, contenuti live, feature flag, test A/B, database), modificarne i feature flag, connettersi a uno Studio self-hosted"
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

![Estensione Chrome Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension.webp?raw=true)

[Link all'estensione per Chrome](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc)

[Link al componente aggiuntivo per Firefox](https://addons.mozilla.org/en-US/firefox/addon/intlayer-i18n-scanner/)

## Funzionalità

- **Rilevamento delle tecnologie**: identifica il framework (Next.js, Nuxt, Astro, SvelteKit, Angular, Vue.js, Qwik, React, Gatsby, WordPress) e la libreria i18n (Intlayer, i18next, Vue I18n, @nuxtjs/i18n, Angular @angular/localize, next-intl / next-i18next, Weglot, Localize, WPML, Polylang). Ogni rilevamento mostra gli elementi che lo hanno attivato, come una variabile globale, un cookie o un marcatore DOM.
- **Lingue**: elenca le lingue trovate nell'attributo `lang`, nei tag hreflang e `og:locale`, nel prefisso di lingua dell'URL e nei cookie o voci di memorizzazione della lingua.
- **Tag SEO i18n**: controlla `html lang`, `html dir`, il link canonico, i tag hreflang, `x-default`, `og:locale` e la percentuale di link interni localizzati.
- **Navigazione tra le locale**: passa con un clic dalla pagina corrente a una delle sue versioni localizzate, in base ai suoi tag hreflang.
- **Ricerca nella sitemap**: cerca tra tutte le pagine elencate nella sitemap del sito e le apre nella scheda corrente.
- **Audit completo**: esegue lo stesso audit dello [Scanner SEO i18n](https://intlayer.org/i18n-seo-scanner) e mostra un punteggio in tempo reale.
- **Funzionalità Intlayer**: sul tuo sito realizzato con Intlayer, ne testa statistiche e contenuti live, ne modifica i feature flag, mostra in anteprima i test A/B ed elenca le tabelle del database.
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

![Navigazione dell'estensione Chrome Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_navigation.webp?raw=true)

La sezione **Naviga** elenca le **Versioni localizzate** della pagina corrente, lette dai suoi tag hreflang. Clicca su una locale per aprire quella versione nella scheda corrente.

In **Pagine della sitemap**, digita per cercare tra gli URL della sitemap del sito, poi clicca su un risultato per aprirlo.

### Eseguire un audit completo

![Punteggio dell'audit dell'estensione Chrome Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_audit_score.webp?raw=true)

Scorri fino alla sezione **Audit completo** e fai clic su **Esegui audit i18n completo**. I risultati arrivano in streaming al termine di ogni verifica, raggruppati in:

- **Pagina**: attributi `html lang` e `dir`, lingua corrente, tag hreflang, `x-default`, link canonico, link interni localizzati, selettore di lingua, icone delle bandiere e contenuto non utilizzato della lingua incluso nel bundle JavaScript.
- **Robots.txt**: presenza e verifica che i percorsi di lingua rimangano accessibili ai crawler.
- **Sitemap**: presenza, ogni lingua elencata, link alternativi e `x-default`.
- **Dominio**: numero di lingue scoperte nell'intero sito.

Ogni controllo è contrassegnato come superato, avviso o fallito e il punteggio riassume lo stato generale del SEO i18n della pagina.

### Testare le funzionalità Intlayer del tuo sito

Quando Intlayer viene rilevato sulla pagina, sotto le tecnologie rilevate compare una sezione **Funzionalità Intlayer**.

1. Fai clic su **Testa le funzionalità Intlayer**, poi su **Accedi a Studio** se non hai effettuato l'accesso. Per uno Studio self-hosted, [imposta prima il suo indirizzo](#connettersi-a-uno-studio-self-hosted).
2. Torna al pannello. Cerca i tuoi progetti il cui `auth.applicationURL` copre il sito ed elenca le funzionalità usate dalla loro configurazione.
3. Scegli il progetto e l'ambiente se ne hai più di uno, poi testa ogni funzionalità.

**Mostra le funzionalità non usate** elenca le altre, con un link alla documentazione. Se lì compare una funzionalità che usi, esegui di nuovo `npx intlayer config push`: l'estensione legge la configurazione salvata in Studio.

#### Statistiche

Fai clic su **Verifica le statistiche**. Il server Intlayer visita il tuo `auth.applicationURL` per vedere se l'SDK è presente e quale chiave di accesso usa. Il controllo può richiedere fino a un minuto e la visita non viene conteggiata nelle tue statistiche. Il pannello mostra quando Studio ha ricevuto l'ultima visualizzazione di pagina, o cosa correggere. Vedi [Statistiche](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/analytics.md#verificare-che-funzioni).

#### Contenuti live

Fai clic su **Testa il server live**. Studio invia un test al tuo server [`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/live-sync.md) e il pannello mostra se ogni collegamento funziona: da Studio a `intlayer live`, tra `intlayer live` e il tuo web server, poi fino alla pagina. Funziona in modalità proxy e sulla propria porta.

Il pannello elenca quindi i feature flag che il sito riceve. Modifica un flag o un contenuto in Studio: il suo nome compare quando la modifica raggiunge il sito.

#### Feature flag

Fai clic su **Testa** per elencare i [flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/feature_flags.md) dell'ambiente, poi modificane il valore come in Studio. Una modifica si applica a tutti i visitatori dell'ambiente e richiede una conferma in produzione. Un flag con regole mostra quante se ne applicano prima del valore. Il tuo ruolo nel progetto deve consentire la scrittura dei flag, altrimenti l'elenco è di sola lettura.

#### Test A/B

Fai clic su **Testa** per elencare gli [esperimenti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/ab_testing.md) e le loro varianti, poi fai clic su una variante per vederla nella scheda corrente. Cambia solo questa scheda e queste visite non contano nei risultati. **Interrompi l'anteprima** torna alla variante che ti è stata assegnata.

#### Database

Fai clic su **Testa** per elencare le tabelle di [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_database.md), con il numero di record e se i visitatori possono leggerle.

### Connettersi a uno Studio self-hosted

Apri il menu dell'account, espandi **Istanza di Studio**, inserisci `STUDIO_URL` e `BACKEND_URL` della tua [istanza self-hosted](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md) e fai clic su **Connetti**. Il browser chiede l'accesso all'host dell'API. L'account e le funzionalità Intlayer usano quindi la tua istanza; gli audit completi restano su `back.intlayer.org`.

### Uso con un agente IA (WebMCP)

L'estensione supporta [WebMCP](https://webmachinelearning.github.io/webmcp/), lo standard che consente a siti web ed estensioni di esporre strumenti agli agenti IA in esecuzione nel browser. Finché il popup è aperto, un agente può usare l'estensione come te, ad esempio per:

- Spiegare come il sito corrente gestisce l'internazionalizzazione e quale guida di migrazione Intlayer si adatta alla sua libreria i18n.
- Navigare nel sito: passare a una versione localizzata della pagina, oppure trovare e aprire una pagina elencata nella sitemap.
- Eseguire un audit completo, riassumere i controlli non superati e suggerire come correggerli.
- Rispondere a domande su Intlayer a partire dalla sua documentazione.

## Privacy e autorizzazioni

L'estensione richiede autorizzazioni minime:

- **activeTab** e **scripting**: il rilevatore viene eseguito solo sulla scheda attualmente visualizzata e solo quando si apre il popup.
- **back.intlayer.org**: riceve l'URL della pagina ispezionata con le tecnologie rilevate, l'URL da analizzare quando esegui un audit completo e l'origine del sito quando ne testi le funzionalità Intlayer. Legge anche la tua sessione di Studio e modifica un feature flag quando lo richiedi. Un'istanza self-hosted lo sostituisce per la sessione e le funzionalità Intlayer.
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
