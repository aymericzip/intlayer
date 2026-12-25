---
createdAt: 2026-06-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer scan: auditar i18n e SEO de um site"
description: Saiba como usar o comando scan do CLI Intlayer para medir o tamanho da página e auditar a saúde de i18n/SEO de qualquer website.
keywords:
  - Scan
  - SEO
  - i18n
  - Auditoria
  - CLI
  - Intlayer
  - Tamanho de página
  - Bundle
slugs:
  - doc
  - concept
  - cli
  - scan
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "Adicionar verificações de indexabilidade e de título / descrição traduzidos"
  - version: 9.5.11
    date: 2026-09-26
    changes: "Detetar a estratégia de roteamento e a stack i18n (bibliotecas, TMS); adicionar verificações de reciprocidade hreflang, og:locale e seletor de idioma; seguir sitemaps de robots.txt, índices de sitemaps e sitemaps comprimidos com gzip"
  - version: 9.5.2
    date: 2026-09-12
    changes: "Adicionar o flag `--ci`"
  - version: 9.0.0
    date: 2026-06-11
    changes: "Adicionar comando scan"
author: aymericzip
---

# Escanear Website

O comando `scan` obtém um URL público, mede o tamanho total da página e pontua de 0 a 100 a sua saúde de i18n e SEO. Verifica os atributos HTML, os links canónicos, as tags hreflang e os respetivos links de retorno, o robots.txt, os sitemaps, os links internos localizados e o peso das locales nos bundles JavaScript.

O relatório mostra também como o site codifica a locale nos seus URLs (estratégia de roteamento) e que framework, biblioteca i18n, sistema de gestão de traduções (TMS) ou proxy de tradução utiliza. O [scanner SEO i18n online](https://intlayer.org/i18n-seo-scanner) e a extensão do Chrome do Intlayer executam as mesmas verificações.

Não são necessárias dependências adicionais. Com o [puppeteer](https://pptr.dev/) instalado, o scan captura também os chunks de JavaScript lazy-loaded para uma análise de bundle mais precisa. Sem ele, apenas são inspecionados os scripts de carregamento imediato declarados no HTML.

## Utilização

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

### Exemplo

```bash packageManager="npm"
npx intlayer scan https://example.com/fr
```

Exemplo de saída:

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

## Opções

### `<url>` (obrigatório)

O URL a escanear (por exemplo, `https://example.com`). Um domínio simples também funciona: `https://` é assumido.

### `--no-deep`

Ignora o scan baseado em renderização.

Por padrão, o [puppeteer](https://pptr.dev/) renderiza a página num navegador headless, captura os chunks de JavaScript lazy-loaded e mede o tamanho de cada resposta carregada. Sem o puppeteer, o comando recorre ao modo básico.

`--no-deep` força o modo básico mesmo quando o puppeteer está instalado.

> Exemplo: `npx intlayer scan https://example.com --no-deep`

### `--json`

Apresenta o resultado completo como um objeto JSON em vez do relatório formatado, para scripts e pipelines de CI.

> Exemplo: `npx intlayer scan https://example.com --json`

### Opções de configuração padrão

- **`--base-dir`**: Diretório base utilizado para localizar o ficheiro `intlayer.config.*`.
- **`-e, --env`**: Ambiente de destino (por exemplo, `development`, `production`).
- **`--env-file`**: Caminho para um ficheiro `.env` personalizado.
- **`--no-cache`**: Desativar cache de configuração.
- **`--ci`**: Executa o comando em cada projeto Intlayer do monorepo (ou apenas no atual quando executado de dentro de um diretório de projeto). Credenciais por projeto podem ser injetadas via `INTLAYER_PROJECT_CREDENTIALS`, um objeto JSON que associa cada caminho de projeto a `{ "clientId", "clientSecret" }`.
- **`--verbose`**: Ativar logs detalhados (padrão no modo CLI).
- **`--prefix`**: Prefixo de log personalizado.

## Estratégia de roteamento

O padrão partilhado pelos alternativos hreflang da página revela a estratégia de roteamento. Com menos de dois alternativos, apenas o URL analisado é utilizado (baixo nível de confiança).

| Estratégia          | Exemplo                               |
| ------------------- | ------------------------------------- |
| `prefix-all`        | `/en/about`, `/fr/about`              |
| `prefix-no-default` | `/about` (locale padrão), `/fr/about` |
| `search-params`     | `/about?lang=fr`                      |
| `subdomain`         | `fr.example.com`                      |
| `domain`            | `example.fr`, `example.de`            |
| `no-prefix`         | Um URL para cada locale (cookie)      |

As verificações de links, links canónicos e sitemaps leem cada URL através desta estratégia. Por exemplo, um link sem prefixo está correto na locale padrão de um site `prefix-no-default`, enquanto um link sem `?lang=` abandona a locale num site `search-params`.

## Stack detetada

Frameworks, bibliotecas i18n (Intlayer, i18next, react-i18next, next-i18next, next-intl, use-intl, react-intl, vue-i18n, @nuxtjs/i18n, Lingui, svelte-i18n, Paraglide, ngx-translate, Transloco, Polylang, WPML…), sistemas de gestão de traduções (Crowdin, Phrase, Lokalise, locize, Transifex, Tolgee, Localazy, SimpleLocalize, Localizely, Smartling, Intlayer Studio) e proxies de tradução (Weglot, Localize, GTranslate…) são identificados a partir do HTML, dos recursos carregados e dos bundles JavaScript. O modo profundo também lê variáveis globais do window e cookies.

## O que é verificado

| Verificação                        | Descrição                                                                                               | Peso da pontuação |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------- | ----------------- |
| `html lang`                        | `<html lang>` está presente e é uma tag BCP 47 válida                                                   | 9                 |
| `html dir`                         | `dir="rtl"` está definido para idiomas lidos da direita para a esquerda (`ltr` é o padrão)              | 3                 |
| `locale signals consistent`        | `<html lang>`, a locale do URL e a entrada hreflang própria coincidem                                   | 5                 |
| `og:locale`                        | `og:locale` está definido e corresponde a `<html lang>`                                                 | 3                 |
| `page open to indexing`            | Nenhuma diretiva `noindex` ou `none` nas tags meta `robots` e `googlebot`                               | 10                |
| `title and description translated` | O título e a descrição diferem dos das outras línguas (ignorado sem alternativos)                       | 6                 |
| `canonical`                        | Existe um link canónico e não aponta para outra versão de idioma                                        | 10                |
| `hreflang`                         | As tags hreflang existem, com códigos válidos, URLs absolutos, sem duplicados e com uma auto-referência | 9                 |
| `x-default hreflang`               | Existe uma alternativa hreflang `x-default`                                                             | 7                 |
| `hreflang alternates link back`    | Os alternativos respondem com 200, não são redirecionados, referenciam de volta e declaram o idioma     | 8                 |
| `localized links`                  | Os links internos apontam para a locale da página                                                       | 8                 |
| `all links keep the locale`        | Nenhum link interno muda ou perde a locale                                                              | 6                 |
| `language switcher`                | Existem links `<a href>` rastreáveis para as outras versões de idioma                                   | 6                 |
| `robots.txt present`               | `/robots.txt` devolve uma resposta 200                                                                  | 10                |
| `robots.txt localized URLs`        | Nem o site nem os seus URLs localizados estão bloqueados para o Googlebot                               | 8                 |
| `sitemap present`                  | É encontrado um sitemap (diretivas `Sitemap:` no robots.txt, `/sitemap.xml`, `/sitemap_index.xml`)      | 10                |
| `sitemap locale coverage`          | Cada locale está listada, e entradas com alternativos listam-se a si próprias                           | 9                 |
| `sitemap alternates`               | O sitemap contém links alternativos `hreflang`                                                          | 8                 |
| `sitemap x-default`                | O sitemap contém um hreflang `x-default`                                                                | 7                 |
| `unused bundle content`            | O bundle JS principal não inclui traduções de outras locales                                            | 8                 |

Um aviso concede metade do peso. A pontuação é a soma ponderada das verificações executadas, em percentagem (0–100). Os avisos e os erros mostram os seus primeiros problemas; utilize `--json` para todos os detalhes.

## Utilização programática da função de scan

A função `scan` também é exportada a partir de `@intlayer/cli` para que possa ser chamada nos seus próprios scripts:

```ts
import { scan } from "@intlayer/cli";

await scan("https://example.com", {
  deep: false,
  json: false,
});
```

Para acesso de nível inferior, `scanWebsite` de `@intlayer/engine/scan` devolve um objeto `ScanResult` estruturado:

```ts
import { scanWebsite } from "@intlayer/engine/scan";

const result = await scanWebsite("https://example.com", { deep: false });
console.log(result.score, result.totalPageSize, result.events);
```
