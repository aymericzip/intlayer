---
createdAt: 2026-04-02
updatedAt: 2026-12-26
priority: 8
title: "Domínios personalizados: um domínio por locale"
description: Aprenda como configurar o roteamento de locale baseado em domínio no Intlayer para servir diferentes locales a partir de hostnames dedicados.
keywords:
  - Domínios personalizados
  - Roteamento por domínio
  - Roteamento
  - Internacionalização
  - i18n
slugs:
  - doc
  - concept
  - custom_domains
history:
  - version: 9.4.0
    date: 2026-08-22
    changes: "O tipo de retorno de getLocalizedUrl e getLocalizedPath é restringido a partir de routing.domains, e o sitemap emite alternates por domínio."
  - version: 8.7.0
    date: 2026-04-03
    changes: "Adição de roteamento de locale baseado em domínio via configuração routing.domains."
author: aymericzip
---

# Domínios personalizados

O Intlayer suporta roteamento de locale baseado em domínio, permitindo que você sirva locales específicos a partir de hostnames dedicados. Por exemplo, os visitantes chineses podem ser direcionados para `intlayer.cn` em vez de `intlayer.org/zh`.

## Como funciona

O mapa `domains` em `routing` associa cada locale a um hostname. O Intlayer usa esse mapa em dois lugares:

1. **Geração de URL** (`getLocalizedUrl`): quando o locale de destino vive em um domínio _diferente_ da página atual, uma URL absoluta é retornada (ex: `https://intlayer.cn/about`). Quando ambos os domínios coincidem, uma URL relativa é retornada (ex: `/fr/about`).
2. **Proxy do servidor** (Next.js & Vite): as solicitações recebidas são redirecionadas ou rescritas com base no domínio em que chegam.

### Domínios exclusivos vs. compartilhados

- **Domínio exclusivo** - apenas um locale mapeia para esse hostname (ex: `zh → intlayer.cn`). O próprio domínio identifica o locale, portanto, nenhum prefixo de locale é adicionado ao caminho. `https://intlayer.cn/about` serve conteúdo em chinês.
- **Domínio compartilhado** - vários locales mapeiam para o mesmo hostname (ex: tanto `en` quanto `fr` mapeiam para `intlayer.org`). O roteamento padrão baseado em prefixo se aplica. `intlayer.org/fr/about` serve conteúdo em francês.

## Configuração

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.CHINESE],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
    domains: {
      // Domínio compartilhado - en e fr usam roteamento de prefixo em intlayer.org
      en: "intlayer.org",
      // Domínio exclusivo - zh tem seu próprio hostname, nenhum prefixo /zh/ é necessário
      zh: "intlayer.cn",
    },
  },
};

export default config;
```

Locales que não estão listados em `domains` continuam a usar o roteamento de prefixo padrão sem qualquer substituição de domínio.

## Geração de URL

### Locale no mesmo domínio (URL relativa)

```ts
// Página atual: intlayer.org/about
getLocalizedUrl("/about", "fr", { currentDomain: "intlayer.org" });
// → "/fr/about"

getLocalizedUrl("/about", "en", { currentDomain: "intlayer.org" });
// → "/about"  (locale padrão, sem prefixo)
```

### Locale em um domínio diferente (URL absoluta)

```ts
// Página atual: intlayer.org/about
getLocalizedUrl("/about", "zh", { currentDomain: "intlayer.org" });
// → "https://intlayer.cn/about"  (domínio exclusivo, sem prefixo /zh/)
```

### Servindo a partir do domínio do próprio locale

```ts
// Página atual: intlayer.cn/about
getLocalizedUrl("/about", "zh", { currentDomain: "intlayer.cn" });
// → "/about"  (já está no domínio correto - URL relativa)

getLocalizedUrl("/about", "fr", { currentDomain: "intlayer.cn" });
// → "https://intlayer.org/fr/about"  (link entre domínios de volta para intlayer.org)
```

### Detecção automática do domínio atual

`currentDomain` é opcional. Quando omitido, `getLocalizedUrl` o resolve nesta ordem:

1. O hostname de uma URL de entrada absoluta (ex: `https://intlayer.org/about` → `intlayer.org`).
2. `window.location.hostname` em ambientes de navegador.
3. Se nenhum estiver disponível (SSR, geração estática), é retornada a URL absoluta no domínio do locale: é o fallback seguro. Uma URL relativa não seria confiável: o prefixo de um locale com domínio exclusivo já foi removido, então ela resolveria para o locale errado no domínio que estiver servindo a página.

```ts
// Navegador - window.location.hostname === 'intlayer.org'
getLocalizedUrl("/about", "zh");
// → "https://intlayer.cn/about"  (detectado automaticamente a partir de window)

// A partir de uma URL absoluta - domínio detectado automaticamente
getLocalizedUrl("https://intlayer.org/about", "zh");
// → "https://intlayer.cn/about"
```

### `getMultilingualUrls` com domínios

`getMultilingualUrls` chama `getLocalizedUrl` para cada locale, por o que produz uma mistura de URLs relativas e absolutas dependendo do domínio do chamador:

```ts
// currentDomain: 'intlayer.org'
getMultilingualUrls("/about", { currentDomain: "intlayer.org" });
// {
//   en: "/about",
//   fr: "/fr/about",
//   es: "/es/about",
//   zh: "https://intlayer.cn/about",
// }
```

Essas URLs absolutas estão prontas para usar em tags `<link rel="alternate" hreflang="...">` para SEO.

## Inferência de Tipos

`routing.domains` é serializado na augmentação de módulo gerada, então
`getLocalizedUrl` e `getLocalizedPath` reduzem seu tipo de retorno para a URL exata
que um locale roteado por domínio resolve, incluindo a supressão de prefixo.

```ts
// routing: { mode: 'prefix-no-default', domains: { en: 'intlayer.org', zh: 'intlayer.cn' } }

getLocalizedUrl("/about", "zh");
//     ^? "https://intlayer.cn/about" | "/about"

getLocalizedPath("/about", "zh");
//     ^? "/about"   (nunca uma origem, e sem prefixo /zh/)
```

O tipo de URL é a **union** dos dois valores que a função pode retornar: a
URL absoluta no domínio do locale e a relativa que retorna quando a
página sendo renderizada já está nesse domínio. `getLocalizedPath` não tem tal
ambiguidade - nunca emite uma origem - então permanece um literal único.

Locales que compartilham um domínio mantêm seu prefixo normal no tipo também:

```ts
getLocalizedUrl("/about", "fr");
//     ^? "https://intlayer.org/fr/about" | "/fr/about"
```

> Regenere os tipos (`npx intlayer build`, ou qualquer execução do dev server) após
> alterar `routing.domains` - a redução vem do
> `__RoutingRegistry` gerado, não do arquivo de configuração em si.

## Comportamento do Proxy

### Next.js

O middleware `intlayerProxy` lida com o roteamento de domínio automaticamente. Adicione-o ao seu `middleware.ts`:

```typescript fileName="middleware.ts"
export { intlayerProxy as default } from "next-intlayer/proxy";

export const config = {
  matcher: "/((?!api|static|assets|robots|sitemap|.*\\..*|_next).*)",
};
```

**Redirecionamento** - a solicitação chega no domínio errado para um determinado prefixo de locale:

```
GET intlayer.org/zh/about
→ 307 https://intlayer.cn/about
```

**Reescrita** - a solicitação chega no domínio exclusivo do locale sem um prefixo:

```
GET intlayer.cn/about
→ reescrita para /zh/about  (apenas roteamento interno do Next.js, a URL permanece limpa)
```

### Vite

O plugin Vite `intlayerProxy` aplica a mesma lógica durante o desenvolvimento:

> Desde Intlayer v9, `intlayerProxy()` é empacotado diretamente no plugin `intlayer()` e ativado por padrão através da opção `routing.enableProxy` (`true` por padrão). Registrá-lo separadamente como mostrado abaixo agora é opcional, é mantido para compatibilidade com versões anteriores e para setups que precisam controlar a ordem dos plugins. Defina `routing.enableProxy: false` para desativar.

- [notas de lançamento da v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/releases/v9.md)

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
  ],
});
```

> **Nota**: no desenvolvimento local você está normalmente no `localhost`, então redirecionamentos entre domínios apontarão para os domínios reais em vez de outra porta local. Use uma substituição no arquivo hosts (ex: `127.0.0.1 intlayer.cn`) or um proxy reverso se precisar testar o roteamento multidomínio localmente.

## Seletor de locale (Locale Switcher)

O hook `useLocale` do `next-intlayer` lida com a navegação consciente do domínio automaticamente. Quando um usuário muda para um locale em um domínio diferente, o hook realiza uma navegação de página completa (`window.location.href`) em vez de um push do roteador no lado do cliente, porque o roteador do Next.js não pode cruzar origens.

```tsx fileName="components/LocaleSwitcher.tsx"
"use client";

import { useLocale } from "next-intlayer";

export const LocaleSwitcher = () => {
  const { availableLocales, locale, setLocale } = useLocale();

  return (
    <ul>
      {availableLocales.map((localeEl) => (
        <li key={localeEl}>
          <button
            onClick={() => setLocale(localeEl)}
            aria-current={localeEl === locale ? "true" : undefined}
          >
            {l.toUpperCase()}
          </button>
        </li>
      ))}
    </ul>
  );
};
```

Nenhuma configuração extra é necessária - `useLocale` detecta `window.location.hostname` internamente e decide entre `router.replace` (mesmo domínio) e `window.location.href` (cross-domain).

## SEO: Links alternativos `hreflang`

O roteamento baseado em domínio é comumente usado junto com `hreflang` para informar aos mecanismos de pesquisa qual URL indexar para cada idioma. Use `getMultilingualUrls` para gerar o conjunto completo de URLs alternativas:

```tsx fileName="app/[locale]/layout.tsx"
import { getMultilingualUrls } from "intlayer";
import type { Metadata } from "next";

export const generateMetadata = (): Metadata => {
  const alternates = getMultilingualUrls("/", {
    currentDomain: process.env.NEXT_PUBLIC_DOMAIN, // ex: "intlayer.org"
  });

  return {
    alternates: {
      languages: alternates,
    },
  };
};
```

Isso produz:

```html
<link rel="alternate" hreflang="en" href="https://intlayer.org/" />
<link rel="alternate" hreflang="fr" href="https://intlayer.org/fr/" />
<link rel="alternate" hreflang="es" href="https://intlayer.org/es/" />
<link rel="alternate" hreflang="zh" href="https://intlayer.cn/" />
```

## Utilitários principais

| Utilitário                                        | Descrição                                                                                             |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `getLocalizedUrl(url, locale, { currentDomain })` | Retorna uma URL relativa ou absoluta dependendo se o locale de destino está no domínio atual ou não.  |
| `getMultilingualUrls(url, { currentDomain })`     | Retorna um mapa de URLs localizadas por locale, misturando relativas e absolutas conforme necessário. |
| `getPrefix(locale, { domains })`                  | Retorna um prefixo vazio para locales de domínio exclusivo, caso contrário, o prefixo normal.         |
| `getLocalizedPath(path, locale, { domains })`     | Retorna o caminho servido no domínio do locale, sem o prefixo, nunca uma origem.                      |
| `generateSitemap(entries, { domains })`           | Emite alternates `hreflang` apontando para o domínio próprio de cada locale.                          |

## Perguntas Frequentes

<FAQ>

<Question title="Posso usar subdomínios como fr.example.com para cada idioma no Intlayer?">

Sim. Cada valor de `routing.domains` é um hostname, então um subdomínio funciona como um domínio separado. Com `{ en: "example.com", fr: "fr.example.com" }`, as páginas em francês são servidas em `fr.example.com` sem o prefixo `/fr`, porque esse hostname pertence a um único locale. Aponte cada subdomínio para a mesma aplicação, e o proxy do Intlayer lê o locale a partir do hostname da requisição.

</Question>

<Question title="Devo usar domínios separados, subdomínios ou subpastas para um site multilíngue?">

O Intlayer suporta os três. Subpastas (`/fr/about`) são o padrão e precisam de um único hostname. Subdomínios (`fr.example.com`) e domínios de país (`example.fr`) passam por `routing.domains` e exigem configuração de DNS e hospedagem para cada hostname. Os mecanismos de busca aceitam qualquer layout quando as páginas declaram alternativas `hreflang`. Você também pode combiná-los: dê a um locale seu próprio domínio e mantenha os outros com prefixos. Consulte [configuração de roteamento](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md).

</Question>

<Question title="O idioma escolhido pelo usuário é mantido entre domínios de locale?">

Com roteamento por prefixo, um domínio mapeado para um único locale decide por si só: `intlayer.cn/about` serve chinês, seja qual for o locale armazenado antes. Os navegadores também limitam cookies e `localStorage` ao host, então uma escolha salva em `intlayer.org` não pode ser lida em `intlayer.cn`. Use um seletor de idioma que aponte para o domínio de destino, o que o `useLocale` de `next-intlayer` faz por você.

</Question>

</FAQ>
