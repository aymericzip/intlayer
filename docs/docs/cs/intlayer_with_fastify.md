---
createdAt: 2025-12-30
updatedAt: 2026-12-09
priority: 9
title: "Fastify i18n - Kompletní průvodce překladem vaší aplikace"
description: "Žádný i18next. Průvodce 2026 pro vytváření vícejazyčné (i18n) aplikace Fastify. Překládejte pomocí agentů AI a optimalizujte velikost bundlu, SEO a výkon."
keywords:
  - Internacionalizace
  - Dokumentace
  - Intlayer
  - Fastify
  - JavaScript
  - Backend
slugs:
  - doc
  - environment
  - fastify
applicationTemplate: https://github.com/aymericzip/intlayer-fastify-template
history:
  - version: 8.9.0
    date: 2026-05-04
    changes: "Aktualizace použití API useIntlayer v Solid na přímý přístup k vlastnostem"
  - version: 7.6.0
    date: 2025-12-31
    changes: "Přidán příkaz init"
  - version: 7.6.0
    date: 2025-12-31
    changes: "Inicializována historie"
author: aymericzip
---

# Přeložte svůj backendový web ve Fastify pomocí Intlayer | Internacionalizace (i18n)

`fastify-intlayer` je výkonný plugin pro internacionalizaci (i18n) pro aplikace Fastify, navržený tak, aby zpřístupnil vaše backendové služby globálně poskytováním lokalizovaných odpovědí na základě preferencí klienta.

> Podívejte se na [implementaci balíčku na GitHubu](https://github.com/aymericzip/intlayer/tree/main/packages/fastify-intlayer).

## Praktické případy použití

- **Zobrazení chyb backendu v jazyce uživatele**: Když dojde k chybě, zobrazení zpráv v rodném jazyce uživatele zlepšuje porozumění a snižuje frustraci. To je užitečné zejména pro dynamické chybové zprávy, které se mohou zobrazovat v komponentách front-endu, jako jsou toasty nebo modální okna.
- **Načítání vícejazyčného obsahu**: U aplikací, které načítají obsah z databáze, internacionalizace zajišťuje, že můžete tento obsah podávat ve více jazycích. To je klíčové pro platformy, jako jsou e-shopy nebo systémy pro správu obsahu, které potřebují zobrazovat popisy produktů, články a další obsah v preferovaném jazyce uživatele.
- **Odesílání vícejazyčných e-mailů**: Ať už jde o transakční e-maily, marketingové kampaně nebo oznámení, odesílání e-mailů v jazyce příjemce může výrazně zvýšit zapojení a efektivitu.
- **Vícejazyčná push oznámení**: U mobilních aplikací může odesílání push oznámení v preferovaném jazyce uživatele zlepšit interakci a retenci. Tento osobní dotek může způsobit, že oznámení budou působit relevantněji a akčněji.
- **Další komunikace**: Jakákoli forma komunikace z backendu, jako jsou SMS zprávy, systémová upozornění nebo aktualizace uživatelského rozhraní, těží z toho, že je v jazyce uživatele, což zajišťuje srozumitelnost a zlepšuje celkový uživatelský dojem.

Internacionalizací backendu vaše aplikace nejen respektuje kulturní rozdíly, ale také se lépe přizpůsobuje potřebám globálního trhu, což je klíčový krok pro celosvětové škálování vašich služeb.

## Začínáme

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-fastify-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Jak internacionalizovat vaši aplikaci pomocí Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

Podívejte se na [šablonu aplikace](https://github.com/aymericzip/intlayer-fastify-template) na GitHubu.

### Rychlé nastavení pomocí `intlayer init`

Spusťte příkaz `init` v kořenovém adresáři projektu:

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

Rozpozná Fastify a váš správce balíčků a poté:

- nainstaluje balíčky Intlayer
- vytvoří konfigurační soubor `intlayer.config.ts`
- přidá typy Intlayer do `tsconfig.json` a `.intlayer` do `.gitignore`
- zaregistruje plugin Intlayeru ve vstupním souboru vašeho serveru (`fastify.register(intlayer)`)
- zaregistruje pluginy Intlayer pro lint a Prettier, pokud projekt používá ESLint, oxlint nebo Prettier

S přepínačem `--interactive` se také zeptá, jak deklarujete obsah, a pak nabídne volitelné nástroje: překlad pomocí AI, workflowy GitHub Actions, skills pro agenty, MCP server, rozšíření VS Code a CMS.

> AI agenti a CI joby nemohou odpovídat na dotazy v terminálu: spusťte `npx intlayer init` bez `--interactive`.

Příkaz přeskočí vše, co už je nastavené, takže ho lze bezpečně spustit znovu. Všechny volby a podpříkazy najdete v [referenci příkazu `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/cs/cli/init.md).

- [Reference příkazu `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/cs/cli/init.md)

Pokud jste spustili `init`, instalace a nastavení níže jsou hotové: zkontrolujte vygenerované soubory a přidejte své locale do `intlayer.config.ts`.

### Instalace

Nainstalujte balíčky pomocí svého správce balíčků:

```bash packageManager="npm"
npm install intlayer fastify-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer fastify-intlayer
```

```bash packageManager="yarn"
yarn add intlayer fastify-intlayer
```

```bash packageManager="bun"
bun add intlayer fastify-intlayer
```

### Nastavení

Nakonfigurujte nastavení internacionalizace vytvořením souboru `intlayer.config.ts` v kořenovém adresáři projektu:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH_MEXICO,
      Locales.SPANISH_SPAIN,
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

### Deklarujte svůj obsah

Vytvářejte a spravujte své deklarace obsahu pro ukládání překladů:

```typescript fileName="src/index.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const indexContent = {
  key: "index",
  content: {
    exampleOfContent: t({
      en: "Example of returned content in English",
      fr: "Exemple de contenu renvoyé en français",
      "es-ES": "Ejemplo de contenido devuelto en español (España)",
      "es-MX": "Ejemplo de obsah devuelto en español (México)",
    }),
  },
} satisfies Dictionary;

export default indexContent;
```

```json fileName="src/index.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "index",
  "content": {
    "exampleOfContent": {
      "nodeType": "translation",
      "translation": {
        "en": "Example of returned content in English",
        "fr": "Exemple de contenu renvoyé en français",
        "es-ES": "Ejemplo de contenido devuelto en español (España)",
        "es-MX": "Ejemplo de obsah devuelto en español (México)"
      }
    }
  }
}
```

> Deklarace obsahu lze definovat kdekoli ve vaší aplikaci, pokud jsou zahrnuty v adresáři `contentDir` (ve výchozím nastavení `./src`). A musí odpovídat příponě souboru deklarace obsahu (ve výchozím nastavení `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}`).

> Další podrobnosti naleznete v [dokumentaci k deklaraci obsahu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/cs/dictionary/content_file.md).

- [dokumentaci k deklaraci obsahu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/cs/dictionary/content_file.md)

### Nastavení aplikace Fastify

Nastavte svou aplikaci Fastify tak, aby používala `fastify-intlayer`:

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm", "commonjs"]}
import Fastify from "fastify";
import { intlayer, t, getDictionary, getIntlayer } from "fastify-intlayer";
import dictionaryExample from "./index.content";

const fastify = Fastify({ logger: true });

// Načíst plugin pro internacionalizaci
await fastify.register(intlayer);

// Cesty
fastify.get("/t_example", async (_req, reply) => {
  return t({
    en: "Example of returned content in English",
    fr: "Exemple de contenu renvoyé en français",
    "es-ES": "Ejemplo de contenido devuelto en español (España)",
    "es-MX": "Ejemplo de obsah devuelto en español (México)",
  });
});

fastify.get("/getIntlayer_example", async (_req, reply) => {
  return getIntlayer("index").exampleOfContent;
});

fastify.get("/getDictionary_example", async (_req, reply) => {
  return getDictionary(dictionaryExample).exampleOfContent;
});

// Spustit server
const start = async () => {
  try {
    await fastify.listen({ port: 3000 });
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
```

### Kompatibilita

`fastify-intlayer` je plně kompatibilní s:

- [`react-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/packages/react-intlayer/exports.md) pro React aplikace
- [`next-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/packages/next-intlayer/exports.md) pro Next.js aplikace
- [`vite-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/packages/vite-intlayer/exports.md) pro Vite aplikace

Bezproblémově funguje také s jakýmkoli řešením internacionalizace v různých prostředích, včetně prohlížečů a požadavků API. Middleware můžete přizpůsobit tak, aby detekoval lokalizaci prostřednictvím hlaviček nebo souborů cookie:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... Další možnosti konfigurace
  routing: {
    storage: [
      { type: "header", name: "my-locale-header" },
      { type: "cookie", name: "my-locale-cookie" },
    ],
  },
};

export default config;
```

Ve výchozím nastavení bude `fastify-intlayer` interpretovat hlavičku `Accept-Language` k určení preferovaného jazyka klienta.

> Další informace o konfiguraci a pokročilých tématech naleznete v naší [dokumentaci](https://github.com/aymericzip/intlayer/blob/main/docs/docs/cs/configuration.md).

- [Konfigurace (Configuration)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/cs/configuration.md)

### Konfigurace TypeScriptu

`fastify-intlayer` využívá robustní funkce TypeScriptu ke zlepšení procesu internacionalizace. Statické typování TypeScriptu zajišťuje, že každý překladový klíč je zohledněn, což snižuje riziko chybějících překladů a zlepšuje udržovatelnost.

Ujistěte se, že automaticky generované typy (ve výchozím nastavení v ./types/intlayer.d.ts) jsou zahrnuty ve vašem souboru tsconfig.json.

```json5 fileName="tsconfig.json"
{
  // ... Vaše stávající konfigurace TypeScriptu
  "include": [
    // ... Vaše stávající konfigurace TypeScriptu
    ".intlayer/**/*.ts", // Zahrnout automaticky generované typy
  ],
}
```

### Rozšíření pro VS Code

Chcete-li zlepšit svůj zážitek z vývoje s Intlayer, můžete si nainstalovat oficiální **Intlayer VS Code Extension**.

- [Instalovat z VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

Toto rozšíření poskytuje:

- **Automatické doplňování** pro překladové klíče.
- **Detekci chyb v reálném čase** pro chybějící překlady.
- **Inline náhledy** přeloženého obsahu.
- **Rychlé akce** pro snadné vytváření a aktualizaci překladů.

Další podrobnosti o používání rozšíření naleznete v [dokumentaci k rozšíření Intlayer VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/cs/vs_code_extension.md).

- [dokumentaci k rozšíření Intlayer VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/cs/vs_code_extension.md)

### Konfigurace Gitu

Doporučuje se ignorovat soubory generované Intlayerem. To vám umožní vyhnout se jejich verzování v Gitu.

Chcete-li tak učinit, můžete do souboru `.gitignore` přidat následující pokyny:

```plaintext fileName=".gitignore"
# Ignorovat soubory generované Intlayerem
.intlayer

```
