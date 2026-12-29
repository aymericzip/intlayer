---
createdAt: 2026-12-29
updatedAt: 2026-12-29
priority: 9
title: "Come tradurre la tua app: 5 soluzioni a confronto (2027)"
description: "Come tradurre un'app in più lingue: libreria i18n, compilatore, agente di coding, widget per siti o piattaforma di traduzione. Vantaggi, limiti e passaggi."
keywords:
  - come tradurre la mia app
  - tradurre la mia app
  - tradurre un'app in più lingue
  - rendere la mia app multilingue
  - tradurre un sito web
  - traduzione di app
  - traduzione con IA
  - React
  - Next.js
  - Vue
  - Intlayer
  - Internazionalizzazione
slugs:
  - blog
  - how-to-translate-an-app
author: aymericzip
---

# Come tradurre la tua app in più lingue

Per tradurre un'app, sposta i testi fuori dal codice, traducili in ogni lingua e mostra a ogni utente la versione giusta. Per un'app web che mantieni, usa una libreria i18n e lascia che l'IA scriva le prime traduzioni. Se non puoi modificare il codice, usa un widget di traduzione.

Con Intlayer, la libreria open source che sviluppo, a un'app JavaScript esistente bastano quattro comandi:

```bash
npx intlayer init     # rileva il framework e installa i package
npx intlayer extract  # sposta i testi hardcoded nei file di contenuto
npx intlayer fill     # traduce con l'IA ciò che manca
npx intlayer test     # elenca le traduzioni ancora mancanti
```

Se la tua app usa già `next-intl`, `i18next` o un'altra libreria i18n, puoi [tenerla e aggiungere Intlayer sopra](#aggiungere-intlayer-sopra-la-tua-libreria-i18n-attuale).

<TOC/>

## Quale soluzione è adatta alla tua app?

| Soluzione                 | Esempi                                                             | Adatta a                                  | Limite principale                                      |
| :------------------------ | :----------------------------------------------------------------- | :---------------------------------------- | :----------------------------------------------------- |
| Libreria i18n             | `i18next`, `next-intl`, `react-intl`, `vue-i18n`, Lingui, Intlayer | App che mantieni                          | I testi devono uscire dai componenti                   |
| Compilatore o estrattore  | Intlayer, Lingo.dev, `i18next-cli`                                 | App esistenti piene di testi hardcoded    | Il rilevamento è euristico, rivedi il risultato        |
| Agente di coding          | Claude Code, Cursor, Codex                                         | Fare il setup al posto tuo                | Può saltare delle stringhe senza un check da eseguire  |
| Widget o proxy per siti   | Weglot, Localize                                                   | Siti di cui non puoi modificare il codice | Abbonamento, e le traduzioni stanno fuori dal tuo repo |
| Piattaforma di traduzione | Crowdin, Lokalise, Phrase, Tolgee, Intlayer Studio                 | Team con traduttori                       | Richiede comunque una libreria i18n nell'app           |

Puoi combinarle. Una configurazione comune è una libreria i18n, l'IA per la prima bozza e una persona che rivede le pagine importanti.

Le app mobile native hanno i propri formati: String Catalogs in Xcode, `strings.xml` su Android e file ARB in Flutter. Per React Native, segui la [guida a React Native ed Expo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_react_native+expo.md).

## Conviene creare una propria soluzione i18n?

Consiglio di usarne una esistente. Un file JSON per lingua e una funzione `t()` richiedono un pomeriggio, ed è un modo divertente per capire come funziona l'i18n. In produzione devi poi mantenere tutto quello che viene dopo:

- rilevamento della lingua, cookie e redirect
- URL localizzati, `hreflang` e sitemap
- plurali, date, numeri e lingue da destra a sinistra
- rendering lato server senza errori di hydration
- caricamento della sola lingua corrente, per mantenere le pagine leggere
- individuazione delle traduzioni mancanti prima dei tuoi utenti

Chi mantiene le librerie i18n lavora per anni su questi casi. Quando un altro utente segnala un bug o una pagina lenta, ricevi il fix con l'aggiornamento successivo. Solo Intlayer conta circa 9.000 commit (8.980 a dicembre 2026), e i suoi [numeri su test e release](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/is_intlayer_stable.md) sono pubblici. `i18next` è mantenuto dal 2011. Qualunque libreria tu scelga, parti da quel lavoro invece di rifarlo.

## 1. Usare una libreria i18n

Una libreria i18n salva ogni testo una volta per lingua e mostra quello adatto all'utente. Gestisce anche i plurali, le date e, a seconda della libreria, URL localizzati come `/fr/about`.

Con la maggior parte delle librerie sostituisci ogni testo con una chiave e tieni un file JSON per lingua. Con Intlayer le traduzioni stanno in un file accanto al componente:

```tsx fileName="src/Hero.content.ts"
import { t, type Dictionary } from "intlayer";

const heroContent = {
  key: "hero",
  content: {
    title: t({
      it: "Bentornato",
      en: "Welcome back",
      fr: "Bon retour",
      es: "Te damos la bienvenida de nuevo",
    }),
  },
} satisfies Dictionary;

export default heroContent;
```

```tsx fileName="src/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = () => {
  const { title } = useIntlayer("hero");

  return <h1>{title}</h1>;
};
```

Per scegliere una libreria in base al tuo framework:

- [Come scegliere una libreria i18n per React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/how_to_pick_react_i18n_library.md)
- [Come scegliere una libreria i18n per Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/how_to_pick_vue_i18n_library.md)
- [Come scegliere una libreria i18n per Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/how_to_pick_svelte_i18n_library.md)
- [Come scegliere una libreria i18n per Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/how_to_pick_solid_i18n_library.md)
- [Librerie i18n per Angular a confronto](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/ngx-translate_vs_angular-i18n_vs_transloco_vs_intlayer.md)

## 2. Estrarre i testi automaticamente

In un'app esistente, trovare tutti i testi hardcoded richiede più tempo che tradurli. Due tipi di strumenti fanno questo lavoro:

- Gli estrattori riscrivono il codice una volta. `i18next-cli instrument` racchiude i testi in chiamate a `t()`, e `intlayer extract` li sposta nei file di contenuto.
- I compilatori girano durante la build, quindi continui a scrivere testo semplice nei componenti. L'[Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compiler.md) e Lingo.dev funzionano così.

Entrambi indovinano quali stringhe sono visibili agli utenti. Rivedi il diff e metti in conto di gestire tu i testi che esistono solo a runtime, come gli errori delle API.

- [Rendere multilingue un'app Next.js esistente](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/transform_existing_nextjs_app_using_compiler.md)
- [Rendere multilingue un'app Vite e React esistente](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/transform_existing_vite_react_app_using_compiler.md)
- [i18n con compilatore o dichiarativa](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/compiler_vs_declarative_i18n.md)

## 3. Chiedere a un agente di coding

"Traduci la mia app" è un prompt vago. Indica le lingue, le parole da mantenere e il check che dimostra che il lavoro è finito:

```md
Translate this app into French, Spanish and German.

1. Run `npx intlayer init`, then add the three locales to `intlayer.config.ts`.
2. Run `npx intlayer extract -f <files>` on the components that contain
   hardcoded text, and review the diff.
3. Translate the content files. Do not translate the product name.
4. Run `npx intlayer test` and continue until no translation is missing.
5. Build the app and open one page per language.
```

Se l'agente traduce i file da solo, non ti serve una chiave API per `intlayer fill`. Le [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/agent_skills.md) e il [server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/mcp_server.md) gli forniscono la documentazione aggiornata.

- [Quale libreria i18n dovrebbero consigliare gli agenti IA?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/best_i18n_library_for_ai_agents.md)

## 4. Aggiungere un widget di traduzione

Un widget o un proxy traduce la pagina renderizzata, quindi il codice cambia appena. Va bene per un sito di marketing fatto con un website builder, o per un sito che nessuno può rideployare.

Controlla tre cose prima di abbonarti: come cresce il prezzo con parole e lingue, se ogni lingua ha un proprio URL indicizzabile dai motori di ricerca e che fine fanno le traduzioni se disdici. Per le pagine dietro un login, guarda anche quali dati legge il servizio.

## 5. Lavorare con i traduttori su una piattaforma

Un sistema di gestione delle traduzioni (TMS) offre ai traduttori un'interfaccia, una fase di revisione e uno storico. Si sincronizza con i file di traduzione dell'app e non li mostra, quindi ti serve comunque la soluzione 1.

Conviene quando più persone modificano i testi. Per un progetto individuale bastano i file di traduzione in Git.

- [Che cos'è un sistema di gestione delle traduzioni?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/translation_management_system.md)
- [Strumenti di localizzazione per app JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/software_localization_tools.md)

## Aggiungere Intlayer sopra la tua libreria i18n attuale

Non devi scegliere tra la tua libreria i18n attuale e Intlayer. Ci sono due modi per usarle entrambe.

![Intlayer in uso con le librerie i18n esistenti](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/interop.svg?raw=true)

**Tieni la libreria e usa Intlayer per tradurre.** Indica a Intlayer i tuoi file di messaggi con una [regola di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md). `intlayer fill` completa i file JSON o PO, `intlayer test` trova le lacune e l'app continua a usare la libreria originale.

**Tieni il codice e sostituisci il motore.** Un [adattatore compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/index.md) espone l'API della tua libreria e serve i contenuti da Intlayer. Le chiamate a `useTranslations()` o `t()` e i file di messaggi restano, e puoi passare a `useIntlayer` un componente alla volta.

`npx intlayer init` rileva la libreria, installa l'adattatore corrispondente e scrive la config. Per la prima opzione, segui invece la guida "senza adattatore" della tua libreria.

| La tua libreria | Senza adattatore                                                                                      | Adattatore compat                                                                                   |
| :-------------- | :---------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------- |
| `next-intl`     | [Guida](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/intlayer_with_next-intl.md)     | [Adattatore](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/next-intl.md)     |
| `next-i18next`  | [Guida](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/intlayer_with_next-i18next.md)  | [Adattatore](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/next-i18next.md)  |
| `react-i18next` | [Guida](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/intlayer_with_react-i18next.md) | [Adattatore](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/react-i18next.md) |
| `i18next`       | [Guida](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/intlayer_with_i18next.md)       | [Adattatore](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/i18next.md)       |
| `react-intl`    | [Guida](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/intlayer_with_react-intl.md)    | [Adattatore](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/react-intl.md)    |
| `vue-i18n`      | [Guida](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/intlayer_with_vue-i18n.md)      | [Adattatore](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/vue-i18n.md)      |
| `@nuxtjs/i18n`  |                                                                                                       | [Adattatore](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/nuxtjs-i18n.md)   |
| Lingui          |                                                                                                       | [Adattatore](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/lingui.md)        |
| `svelte-i18n`   |                                                                                                       | [Adattatore](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/svelte-i18n.md)   |
| `ngx-translate` |                                                                                                       | [Adattatore](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/ngx-translate.md) |

Paraglide non ha un adattatore, ma esiste una [guida alla migrazione](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/migrate_from_paraglide_to_intlayer.md). I widget come Weglot tengono le traduzioni sul proprio servizio, quindi un adattatore non può leggerle.

## Tradurre un'app esistente passo dopo passo

<Steps>
<Step number={1} title="Configurare il progetto">

Esegui questo comando nella root del progetto:

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

Poi elenca le lingue e il provider di IA:

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    provider: "anthropic",
    apiKey: process.env.ANTHROPIC_API_KEY,
    applicationContext: "Invoicing app for freelancers. Friendly tone.",
  },
};

export default config;
```

`applicationContext` spiega al modello cosa fa la tua app, il che aiuta con le etichette brevi come "Save" o "Home".

</Step>
<Step number={2} title="Estrarre i testi">

```bash
npx intlayer extract
```

Scegli i componenti da convertire. Inizia da una pagina e verifica che venga ancora renderizzata prima di passare al resto.

</Step>
<Step number={3} title="Tradurre">

```bash
npx intlayer fill
```

![Il comando npx intlayer fill traduce un titolo in inglese, francese e spagnolo](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

Il comando traduce i contenuti mancanti e mantiene le traduzioni esistenti. Paghi i token al tuo provider di IA, oppure esegui un modello locale con Ollama.

</Step>
<Step number={4} title="Controllare il risultato">

```bash
npx intlayer test
```

Chiedi a un madrelingua di leggere le pagine più importanti: home, prezzi, checkout e testi legali. Cerca anche i pulsanti che traboccano, perché il testo in tedesco o francese è spesso più lungo dell'inglese.

</Step>
<Step number={5} title="Rendere ogni lingua raggiungibile da utenti e motori di ricerca">

Aggiungi un selettore di lingua, assegna a ogni lingua un proprio URL e dichiara i link `hreflang`. La guida del tuo framework mostra il codice.

- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nextjs_16.md)
- [Vite e React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_tanstack.md)
- [Vite e Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_vite+vue.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nuxt.md)
- [SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_svelte_kit.md)
- [Angular](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_angular_21.md)
- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_astro.md)
- [Guida a hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/hreflang_guide_multilingual_seo.md)

</Step>
</Steps>

## Domande frequenti

<FAQ>

<Question title="Come posso tradurre la mia app gratis?">

Usa una libreria i18n open source e scrivi tu le traduzioni, oppure affidale a un agente di coding che già paghi o a un modello locale. La libreria e la CLI di Intlayer sono gratuite con licenza Apache 2.0, e `intlayer fill` funziona con Ollama, quindi puoi tradurre senza pagare un'API.

</Question>
<Question title="Posso tradurre la mia app senza riscrivere il codice?">

Sì. Un compilatore estrae i testi durante la build mentre nei componenti resta testo semplice. Un widget va oltre e lascia il codice quasi intatto, ma le traduzioni dipendono da un servizio esterno.

</Question>
<Question title="ChatGPT o Claude possono tradurre la mia app?">

Sì, entrambi possono tradurre i tuoi file di traduzione. Fornisci al modello lo scopo dell'app e un elenco di parole da mantenere, poi esegui un check come `intlayer test`, perché i modelli possono saltare stringhe nei file grandi.

</Question>
<Question title="Meglio creare un proprio sistema di traduzione o usare una libreria?">

Usa una libreria per tutto ciò che va in produzione. Una funzione di lookup si scrive in fretta, ma i problemi nascono con URL per lingua, cookie, plurali, rendering lato server e SEO, e le librerie esistenti li gestiscono già.

</Question>
<Question title="Posso usare Intlayer con next-intl o i18next?">

Sì. Intlayer può completare i tuoi file di messaggi mentre la tua libreria continua a mostrarli, oppure sostituire il motore dietro la stessa API con un adattatore compat. Le chiamate di traduzione restano le stesse in entrambi i casi.

</Question>
<Question title="In quali lingue dovrei tradurre prima la mia app?">

Guarda i paesi e le lingue dei browser nelle tue analytics e parti dalla lingua o dalle due lingue che ti portano già utenti. Aggiungerne un'altra in seguito richiede una riga nella config e una nuova esecuzione di `intlayer fill`.

</Question>

</FAQ>
