---
createdAt: 2025-08-23
updatedAt: 2026-12-19
priority: 8
title: Intlayer e next-i18next
description: Integra Intlayer con next-i18next per una soluzione completa di internazionalizzazione in Next.js
keywords:
  - i18next
  - next-i18next
  - Intlayer
  - Internazionalizzazione
  - Blog
  - Next.js
  - JavaScript
  - React
slugs:
  - blog
  - intlayer-with-next-i18next
youtubeVideo: https://www.youtube.com/watch?v=MpGMxniDHNg
history:
  - version: 7.0.6
    date: 2025-11-01
    changes: Aggiunto plugin loadJSON
  - version: 7.0.0
    date: 2025-10-29
    changes: Modificato in plugin syncJSON e riscrittura completa
author: aymericzip
---

# Internazionalizzazione (i18n) in Next.js con next-i18next e Intlayer

<iframe title="Come automatizzare le traduzioni JSON di next-i18next usando Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/MpGMxniDHNg?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Indice

<TOC/>

## Cos'è Intlayer?

**Intlayer** è una libreria di internazionalizzazione innovativa e open-source progettata per affrontare le carenze delle soluzioni i18n tradizionali. Offre un approccio moderno alla gestione dei contenuti nelle applicazioni Next.js.

Consulta un confronto concreto con next-intl nel nostro post del blog [next-i18next vs. next-intl vs. Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/next-i18next_vs_next-intl_vs_intlayer.md).

- [next-i18next vs. next-intl vs. Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/next-i18next_vs_next-intl_vs_intlayer.md)

## Perché combinare Intlayer con next-i18next?

Mentre Intlayer offre un'eccellente soluzione i18n autonoma (consulta la nostra [guida all'integrazione con Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nextjs_16.md)), potresti volerlo combinare con next-i18next per diversi motivi:

- [guida all'integrazione con Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nextjs_16.md)

1. **Codice esistente**: Hai un'implementazione consolidata di next-i18next e desideri migrare gradualmente verso la migliore esperienza sviluppatore di Intlayer.
2. **Requisiti legacy**: Il tuo progetto richiede compatibilità con plugin o flussi di lavoro i18next esistenti.
3. **Familiarità del team**: Il tuo team è a suo agio con next-i18next ma desidera una migliore gestione dei contenuti.

**Per questo, Intlayer può essere implementato come un adattatore per next-i18next per aiutarti ad automatizzare le tue traduzioni JSON in CLI o pipeline CI/CD, testare le tue traduzioni e altro ancora.**

Questa guida ti mostra come sfruttare il sistema superiore di dichiarazione dei contenuti di Intlayer mantenendo la compatibilità con next-i18next.

> Per capire da dove vengono queste librerie, leggi la storia dell'i18n in JavaScript.

- [La storia dell'i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/history_of_i18n.md)

## Guida passo-passo per configurare Intlayer con next-i18next

<Steps>
<Step number={1} title="Installa le dipendenze">

Installa i pacchetti necessari usando il tuo gestore di pacchetti preferito:

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

> il flag `--interactive` è opzionale. Usa `npx intlayer init` se sei un agente IA.

> Questo comando rileverà il tuo ambiente e installerà i pacchetti richiesti. Ad esempio:

```bash packageManager="npm"
npm install intlayer --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer --save-dev
```

```bash packageManager="yarn"
yarn add intlayer --dev
```

```bash packageManager="bun"
bun add intlayer --dev
```

**Spiegazioni dei pacchetti:**

- **intlayer**: Libreria core per la dichiarazione e gestione dei contenuti

</Step>
<Step number={2} title="Punta Intlayer ai tuoi file JSON">

Crea un file di configurazione Intlayer per definire le tue localizzazioni supportate:

Dichiara i tuoi file JSON di i18next con una [regola di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md):

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      content: ({ key, locale }) => `./public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

Intlayer legge e scrive questi file JSON nel formato della libreria, senza cambiarne la struttura.

Se vuoi far coesistere quel JSON con i file di dichiarazione dei contenuti di Intlayer (file `.content`), Intlayer procederà in questo modo:

    1. caricherà sia i file JSON che i file di dichiarazione dei contenuti e li trasformerà in un dizionario Intlayer.

2. se ci sono conflitti tra il JSON e i file di dichiarazione del contenuto, Intlayer unirà tutti quei dizionari in base alla `priority` delle regole e dei file di dichiarazione del contenuto.

Se vengono apportate modifiche utilizzando la CLI per tradurre il JSON, o utilizzando il CMS, Intlayer aggiornerà il file JSON con le nuove traduzioni.

Vedi la [documentazione delle regole di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md).

- [Documentazione delle regole di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md)

</Step>

</Steps>

## Configurazione Git

Escludi i file generati dal controllo di versione:

```plaintext fileName=".gitignore"
# Ignora i file generati da Intlayer
.intlayer
```

Questi file vengono rigenerati automaticamente durante il processo di build e non devono essere aggiunti al tuo repository.

### Estensione VS Code

Per una migliore esperienza di sviluppo, installa l'**Estensione ufficiale Intlayer per VS Code**:

- [Installa dal Marketplace di VS Code](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)
