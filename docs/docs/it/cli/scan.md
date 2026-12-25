---
createdAt: 2026-06-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer scan: verificare i18n e SEO di un sito"
description: Scopri come utilizzare il comando scan della CLI di Intlayer per misurare la dimensione della pagina e controllare la salute i18n/SEO di qualsiasi sito web.
keywords:
  - Scan
  - SEO
  - i18n
  - Controllo
  - CLI
  - Intlayer
  - Dimensione pagina
  - Bundle
slugs:
  - doc
  - concept
  - cli
  - scan
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "Aggiunti i controlli di indicizzabilità e di titolo / descrizione tradotti"
  - version: 9.5.11
    date: 2026-09-26
    changes: "Rileva la strategia di routing e lo stack i18n (librerie, TMS); aggiunge controlli di reciprocità hreflang, og:locale e selettore di lingua; segue sitemap di robots.txt, indici di sitemap e sitemap compresse gzip"
  - version: 9.5.2
    date: 2026-09-12
    changes: "Aggiunto il flag `--ci`"
  - version: 9.0.0
    date: 2026-06-11
    changes: "Aggiunto comando scan"
author: aymericzip
---

# Scansiona il sito web

Il comando `scan` recupera un URL pubblico, misura la dimensione totale della pagina e assegna un punteggio da 0 a 100 alla sua salute i18n e SEO. Controlla attributi HTML, link canonici, tag hreflang e relativi link di ritorno, robots.txt, sitemap, link interni localizzati e il peso delle locale nei bundle JavaScript.

Il rapporto mostra anche come il sito codifica la locale nei suoi URL (strategia di routing) e quale framework, libreria i18n, sistema di gestione delle traduzioni (TMS) o proxy di traduzione utilizza. Lo [scanner SEO i18n online](https://intlayer.org/i18n-seo-scanner) e l'estensione Chrome di Intlayer eseguono gli stessi controlli.

Non sono richieste dipendenze aggiuntive. Con [puppeteer](https://pptr.dev/) installato, la scansione cattura anche i chunk JavaScript lazy-loaded per un'analisi del bundle più precisa. Senza, vengono ispezionati solo gli script a caricamento immediato dichiarati nell'HTML.

## Utilizzo

```bash packageManager="npm"
npx intlayer scan <url>
```

```bash packageManager="yarn"
yarn intlayer scan <url>
```

```bash packageManager="pnpm"
pnpm intlayer scan <url>
```

```bash packageManager="bun"
bun x intlayer scan <url>
```

### Esempio

```bash packageManager="npm"
npx intlayer scan https://example.com/fr
```

Esempio di output:

```
🔍 Scanned https://example.com/fr (basic mode)

Score: 92/100
Page size: 10.60 MB (HTML 42.31 KB)
Locales: fr, en, es, de
Routing: locale prefix except for the default locale (every hreflang alternate but "en" starts with a locale segment, default locale: en)

Stack:
  Framework Next.js 15.1.0
  i18n library next-intl
  TMS Crowdin
Checks:
  ✓ html lang attribute
  ✓ html dir attribute
  ✓ locale signals consistent (lang, URL, hreflang)
  ⚠ og:locale meta tag
      Missing <meta property="og:locale">: social previews default to en_US
  ✓ page open to indexing
  ✓ canonical link
  ✓ hreflang tags
  ✓ x-default hreflang
  ✓ title and description translated
  ✓ hreflang alternates link back
  ✗ unused bundle locale content
  ✓ localized internal links
  ⚠ all internal links keep the locale
      2 internal links leave the "fr" locale (0 to another locale, 2 without locale)
        <a href="/pricing">Tarifs</a>
  ✓ crawlable language switcher
  ✓ robots.txt present
  ✓ robots.txt keeps localized URLs crawlable
  ✓ sitemap present
  ✓ sitemap lists every locale
  ✓ sitemap has alternate links
  ✓ sitemap has x-default

Bundle locale weight:
  Translations shipped: 120.50 KB
  Unused (other locales): 45.20 KB (38%)
```

## Opzioni

### `<url>` (richiesto)

L'URL da scansionare (ad esempio `https://example.com`). Va bene anche un semplice dominio: `https://` è sottinteso.

### `--no-deep`

Salta la scansione basata sul rendering.

Per impostazione predefinita, [puppeteer](https://pptr.dev/) renderizza la pagina in un browser headless, cattura i chunk JavaScript lazy-loaded e misura la dimensione di ogni risposta caricata. Senza puppeteer, il comando ricorre alla modalità base.

`--no-deep` forza la modalità base anche quando puppeteer è installato.

> Esempio: `npx intlayer scan https://example.com --no-deep`

### `--json`

Mostra il risultato completo come oggetto JSON invece del rapporto formattato, per script e pipeline di CI.

> Esempio: `npx intlayer scan https://example.com --json`

### Opzioni di configurazione standard

- **`--base-dir`**: Directory di base utilizzata per individuare il file `intlayer.config.*`.
- **`-e, --env`**: Ambiente di destinazione (ad esempio, `development`, `production`).
- **`--env-file`**: Percorso di un file `.env` personalizzato.
- **`--no-cache`**: Disabilita la cache di configurazione.
- **`--ci`**: Esegue il comando in ogni progetto Intlayer del monorepo (o solo in quello corrente se lanciato da una directory di progetto). Le credenziali per progetto possono essere iniettate tramite `INTLAYER_PROJECT_CREDENTIALS`, un oggetto JSON che associa ogni percorso di progetto a `{ "clientId", "clientSecret" }`.
- **`--verbose`**: Abilita la registrazione dettagliata (impostazione predefinita in modalità CLI).
- **`--prefix`**: Prefisso di registro personalizzato.

## Strategia di routing

Il pattern condiviso dalle alternative hreflang della pagina rivela la strategia di routing. Con meno di due alternative viene utilizzato solo l'URL scansionato (basso livello di confidenza).

| Strategia           | Esempio                                    |
| ------------------- | ------------------------------------------ |
| `prefix-all`        | `/en/about`, `/fr/about`                   |
| `prefix-no-default` | `/about` (locale predefinita), `/fr/about` |
| `search-params`     | `/about?lang=fr`                           |
| `subdomain`         | `fr.example.com`                           |
| `domain`            | `example.fr`, `example.de`                 |
| `no-prefix`         | Un solo URL per ogni locale (cookie)       |

I controlli su link, link canonici e sitemap leggono ogni URL attraverso questa strategia. Ad esempio, un link senza prefisso è corretto nella locale predefinita di un sito `prefix-no-default`, mentre un link senza `?lang=` abbandona la locale su un sito `search-params`.

## Stack rilevato

Framework, librerie i18n (Intlayer, i18next, react-i18next, next-i18next, next-intl, use-intl, react-intl, vue-i18n, @nuxtjs/i18n, Lingui, svelte-i18n, Paraglide, ngx-translate, Transloco, Polylang, WPML…), sistemi di gestione delle traduzioni (Crowdin, Phrase, Lokalise, locize, Transifex, Tolgee, Localazy, SimpleLocalize, Localizely, Smartling, Intlayer Studio) e proxy di traduzione (Weglot, Localize, GTranslate…) sono identificati dall'HTML, dalle risorse caricate e dai bundle JavaScript. La modalità avanzata legge anche le variabili globali di window e i cookie.

## Cosa viene controllato

| Controllo                          | Descrizione                                                                                                | Peso del punteggio |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------- | ------------------ |
| `html lang`                        | `<html lang>` è presente ed è un tag BCP 47 valido                                                         | 9                  |
| `html dir`                         | `dir="rtl"` è impostato per lingue con scrittura da destra a sinistra (`ltr` è il valore predefinito)      | 3                  |
| `locale signals consistent`        | `<html lang>`, la locale dell'URL e la voce hreflang auto-riferita concordano                              | 5                  |
| `og:locale`                        | `og:locale` è impostato e corrisponde a `<html lang>`                                                      | 3                  |
| `page open to indexing`            | Nessuna direttiva `noindex` o `none` nei meta tag `robots` e `googlebot`                                   | 10                 |
| `title and description translated` | Titolo e descrizione differiscono da quelli delle altre lingue (ignorato senza alternative)                | 6                  |
| `canonical`                        | Esiste un link canonico e non punta a un'altra versione linguistica                                        | 10                 |
| `hreflang`                         | I tag hreflang esistono, con codici validi, URL assoluti, senza duplicati e con auto-riferimento           | 9                  |
| `x-default hreflang`               | Esiste un'alternativa hreflang `x-default`                                                                 | 7                  |
| `hreflang alternates link back`    | Le alternative rispondono con stato 200, non sono reindirizzate, rimandano indietro e dichiarano la lingua | 8                  |
| `localized links`                  | I link interni puntano alla locale della pagina                                                            | 8                  |
| `all links keep the locale`        | Nessun link interno commuta o perde la locale                                                              | 6                  |
| `language switcher`                | Esistono link `<a href>` scansionabili verso le altre versioni linguistiche                                | 6                  |
| `robots.txt present`               | `/robots.txt` restituisce una risposta 200                                                                 | 10                 |
| `robots.txt localized URLs`        | Né il sito né i suoi URL localizzati sono bloccati per Googlebot                                           | 8                  |
| `sitemap present`                  | Viene trovata una sitemap (direttive `Sitemap:` in robots.txt, `/sitemap.xml`, `/sitemap_index.xml`)       | 10                 |
| `sitemap locale coverage`          | Ogni locale è elencata e le voci con alternative elencano se stesse                                        | 9                  |
| `sitemap alternates`               | La sitemap contiene collegamenti alternativi `hreflang`                                                    | 8                  |
| `sitemap x-default`                | La sitemap contiene un hreflang `x-default`                                                                | 7                  |
| `unused bundle content`            | Il bundle JS principale non include traduzioni di altre locale                                             | 8                  |

Un avviso assegna metà del peso. Il punteggio è la somma ponderata dei controlli eseguiti, in percentuale (0–100). Avvisi ed errori stampano i primi problemi; usa `--json` per tutti i dettagli.

## Utilizzo programmatico della funzione di scansione

La funzione `scan` viene anche esportata da `@intlayer/cli` per essere richiamata dai tuoi script:

```ts
import { scan } from "@intlayer/cli";

await scan("https://example.com", {
  deep: false,
  json: false,
});
```

Per l'accesso di livello inferiore, `scanWebsite` da `@intlayer/engine/scan` restituisce un oggetto `ScanResult` strutturato:

```ts
import { scanWebsite } from "@intlayer/engine/scan";

const result = await scanWebsite("https://example.com", { deep: false });
console.log(result.score, result.totalPageSize, result.events);
```
