---
createdAt: 2026-09-22
updatedAt: 2026-12-24
priority: 6
title: Extensão do Chrome e Firefox, Scanner i18n & SEO
description: Inspecione a configuração de i18n de qualquer site com a extensão do Chrome do Intlayer. Detecte o framework, a biblioteca de i18n, idiomas, tags hreflang e SEO, e execute uma auditoria de SEO i18n completa.
keywords:
  - Extensão do Chrome
  - Scanner i18n
  - Verificador de hreflang
  - SEO Multilíngue
  - Intlayer
  - Localização
  - Ferramentas de Desenvolvimento
slugs:
  - doc
  - chrome-extension
history:
  - version: 10.0.0
    date: 2026-12-24
    changes: "Verificar a análise de um site, conectar a um Studio auto-hospedado, testar o servidor live"
  - version: 9.5.13
    date: 2026-09-30
    changes: "Adicionar suporte a WebMCP para agentes de IA do navegador"
  - version: 9.5.6
    date: 2026-09-22
    changes: "Histórico inicial"
author: aymericzip
---

# Extensão do Chrome e Firefox: Scanner i18n & SEO

## Visão Geral

[**Intlayer i18n Scanner**](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc) é a extensão oficial do Chrome para o **Intlayer**. Abra-a em qualquer site para ver como o site lida com a internacionalização: qual framework e biblioteca de i18n ele usa, quais locales ele expõe e se suas tags de SEO multilíngue estão configuradas corretamente.

Funciona em qualquer site, usando ou não o Intlayer.

![Extensão do Chrome do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension.png?raw=true)

[Link da extensão para Chrome](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc)

[Link do complemento para Firefox](https://addons.mozilla.org/en-US/firefox/addon/intlayer-i18n-scanner/)

## Funcionalidades

- **Detecção de tecnologias**: identifica o framework (Next.js, Nuxt, Astro, SvelteKit, Angular, Vue.js, Qwik, React, Gatsby, WordPress) e a biblioteca de i18n (Intlayer, i18next, Vue I18n, @nuxtjs/i18n, Angular @angular/localize, next-intl / next-i18next, Weglot, Localize, WPML, Polylang). Cada detecção mostra as evidências que a dispararam, como uma variável global, um cookie ou um marcador DOM.
- **Locales**: lista os locales encontrados no atributo `lang`, tags hreflang e `og:locale`, no prefixo de locale da URL e em cookies ou entradas de armazenamento de locale.
- **Tags de SEO i18n**: verifica `html lang`, `html dir`, o link canônico, tags hreflang, `x-default`, `og:locale` e a proporção de links internos localizados.
- **Navegação entre locales**: alterna a página atual para qualquer uma das suas versões localizadas com um clique, com base nas suas tags hreflang.
- **Pesquisa no sitemap**: pesquisa todas as páginas listadas no sitemap do site e as abre na aba atual.
- **Auditoria completa**: executa a mesma auditoria que o [Scanner de SEO i18n](https://intlayer.org/i18n-seo-scanner) e mostra uma pontuação ao vivo.
- **Verificação da análise**: em um site feito com Intlayer, verifica se a análise chega ao seu projeto no Studio.
- **Teste do servidor live**: em um site feito com Intlayer, mostra as feature flags enviadas pelo servidor live e cada alteração feita no Studio assim que chega.
- **Ferramentas para agentes de IA (WebMCP)**: permite que um agente de IA executado no navegador inspecione, navegue e audite o site atual por você.

## Instalação

<Tabs group="browser">
  <Tab label="Chrome" value="chrome">

Instale o [**Intlayer i18n Scanner**](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc) da Chrome Web Store e fixe-o na sua barra de ferramentas.

A extensão funciona no Chrome e em qualquer navegador baseado em Chromium que suporte extensões da Chrome Web Store (Edge, Brave, Arc, Opera).

  </Tab>
  <Tab label="Firefox" value="firefox">

Instale o [**Intlayer i18n Scanner**](https://addons.mozilla.org/en-US/firefox/addon/intlayer-i18n-scanner/) a partir dos Complementos do Firefox e fixe-o na sua barra de ferramentas.

  </Tab>
</Tabs>

## Uso

### Inspecionar uma página

1. Abra o site que você deseja inspecionar.
2. Clique no ícone do **Intlayer i18n Scanner** na barra de ferramentas.
3. O popup mostra as seções **Tecnologias detectadas**, **Locales** e **Tags de SEO i18n** para a página atual.

A detecção é executada localmente no seu navegador, apenas na aba atual.

### Navegar entre locales

![Navegação da extensão do Chrome do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_navigation.png?raw=true)

A seção **Navegar** lista as **Versões localizadas** da página atual, lidas das suas tags hreflang. Clique em uma locale para abrir essa versão na aba atual.

Em **Páginas do sitemap**, digite para pesquisar os URLs do sitemap do site e clique em um resultado para abri-lo.

### Executar uma auditoria completa

![Pontuação de auditoria da extensão do Chrome do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_audit_score.png?raw=true)

Role até a seção **Auditoria completa** e clique em **Executar auditoria i18n completa**. Os resultados são exibidos conforme cada verificação é concluída, agrupados em:

- **Página**: atributos `html lang` e `dir`, locale atual, tags hreflang, `x-default`, link canônico, links internos localizados, seletor de idioma, ícones de bandeira e conteúdo de locale não utilizado enviado no bundle JavaScript.
- **Robots.txt**: presença e verificação se os caminhos de locale permanecem rastreáveis.
- **Sitemap**: presença, cada locale listado, links alternativos e `x-default`.
- **Domínio**: número de locales descobertos em todo o site.

Cada verificação é marcada como aprovada, aviso ou com falha, e a pontuação resume a integridade geral do SEO i18n da página.

### Verificar a análise do seu site

1. Abra o seu site. Quando o Intlayer é detectado, uma linha **Análise** aparece nas tecnologias detectadas.
2. Clique em **Entrar no Studio** se não estiver conectado e volte ao painel.
3. Clique em **Verificar a análise**. Pode levar até um minuto.

O Intlayer procura entre seus projetos aquele cujo `auth.applicationURL` cobre o site e visita essa URL a partir do servidor para ver qual chave de acesso é usada. O painel mostra quando o Studio recebeu a última visualização, ou o que corrigir. A visita não é contada nas suas estatísticas.

### Testar o servidor live

Clique em **Testar o servidor live** na linha **Conteúdo live**, exibida quando o Intlayer é detectado. Não é preciso entrar. O painel lista as feature flags que o site recebe do [`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/live-sync.md). Altere uma flag ou um conteúdo no Studio: o nome aparece no painel quando a alteração chega ao site. Se o teste falhar, o painel indica se o servidor live está ausente ou se o fluxo de eventos está bloqueado, por exemplo por um proxy que armazena as respostas em buffer.

### Conectar a um Studio auto-hospedado

Abra o menu da conta, expanda **Instância do Studio**, informe `STUDIO_URL` e `BACKEND_URL` da sua [instância auto-hospedada](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/self_hosting.md) e clique em **Conectar**. O navegador pede acesso ao host da API. A conta e a verificação da análise passam a usar a sua instância; as auditorias completas continuam em `back.intlayer.org`.

### Usar com um agente de IA (WebMCP)

A extensão suporta [WebMCP](https://webmachinelearning.github.io/webmcp/), o padrão que permite a sites e extensões expor ferramentas a agentes de IA executados no navegador. Enquanto o popup estiver aberto, um agente pode usar a extensão como você, por exemplo para:

- Explicar como o site atual lida com a internacionalização e qual guia de migração do Intlayer se aplica à sua biblioteca i18n.
- Navegar pelo site: mudar para uma versão localizada da página, ou encontrar e abrir uma página listada no sitemap.
- Executar uma auditoria completa, resumir as verificações que falharam e sugerir como corrigi-las.
- Responder a perguntas sobre o Intlayer com base na sua documentação.

## Privacidade e permissões

A extensão solicita permissões mínimas:

- **activeTab** e **scripting**: o detector é executado apenas na aba que você está visualizando e somente quando você abre o popup.
- **back.intlayer.org**: recebe a URL da página inspecionada com as tecnologias detectadas, a URL a analisar quando você executa uma auditoria completa e a origem do site quando você verifica a análise. Também lê a sua sessão do Studio. Uma instância auto-hospedada o substitui para a sessão e a verificação da análise.
- **mcp.intlayer.org**: contatado apenas quando um agente de navegador WebMCP está disponível, para carregar as ferramentas de documentação do Intlayer.

Nenhum histórico de navegação é coletado e nada é executado em segundo plano.

## Perguntas frequentes

<FAQ>

<Question title="O site precisa usar o Intlayer?">

Não. A extensão inspeciona qualquer site, independentemente do framework ou da biblioteca de i18n utilizada.

</Question>
<Question title="Por que uma tecnologia não é detectada?">

A detecção depende do que a página expõe no navegador: variáveis globais, cookies, meta tags e marcadores DOM. Algumas builds de produção removem esses marcadores, portanto uma biblioteca pode estar em uso sem deixar rastros visíveis.

</Question>
<Question title="Como corrijo os problemas encontrados pela auditoria?">

A maioria das verificações corresponde a uma configuração de roteamento ou de metadados. Com o Intlayer, hreflang, canônico, `x-default`, links localizados, sitemap e robots.txt são gerados a partir da sua [configuração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md). Consulte o guia de integração para o seu framework, por exemplo [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_nextjs_16.md), [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_nuxt.md) ou [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_tanstack.md).

- [configuração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md)
- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_nextjs_16.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_nuxt.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_tanstack.md)

</Question>

</FAQ>

## Ferramentas relacionadas

- [Extensão do VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/vs_code_extension.md)
- [Servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/mcp_server.md)
- [Servidor LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/lsp.md)
