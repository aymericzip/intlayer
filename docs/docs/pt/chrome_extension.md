---
createdAt: 2026-09-22
updatedAt: 2026-12-27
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
    changes: "Testar os recursos do Intlayer de um site (análise, conteúdo live, feature flags, testes A/B, banco de dados), alterar suas feature flags, conectar a um Studio auto-hospedado"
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

![Extensão do Chrome do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension.webp?raw=true)

[Link da extensão para Chrome](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc)

[Link do complemento para Firefox](https://addons.mozilla.org/en-US/firefox/addon/intlayer-i18n-scanner/)

## Funcionalidades

- **Detecção de tecnologias**: identifica o framework (Next.js, Nuxt, Astro, SvelteKit, Angular, Vue.js, Qwik, React, Gatsby, WordPress) e a biblioteca de i18n (Intlayer, i18next, Vue I18n, @nuxtjs/i18n, Angular @angular/localize, next-intl / next-i18next, Weglot, Localize, WPML, Polylang). Cada detecção mostra as evidências que a dispararam, como uma variável global, um cookie ou um marcador DOM.
- **Locales**: lista os locales encontrados no atributo `lang`, tags hreflang e `og:locale`, no prefixo de locale da URL e em cookies ou entradas de armazenamento de locale.
- **Tags de SEO i18n**: verifica `html lang`, `html dir`, o link canônico, tags hreflang, `x-default`, `og:locale` e a proporção de links internos localizados.
- **Navegação entre locales**: alterna a página atual para qualquer uma das suas versões localizadas com um clique, com base nas suas tags hreflang.
- **Pesquisa no sitemap**: pesquisa todas as páginas listadas no sitemap do site e as abre na aba atual.
- **Auditoria completa**: executa a mesma auditoria que o [Scanner de SEO i18n](https://intlayer.org/i18n-seo-scanner) e mostra uma pontuação ao vivo.
- **Recursos do Intlayer**: no seu site construído com Intlayer, testa a análise e o conteúdo live, altera as feature flags, pré-visualiza os testes A/B e lista as tabelas do banco de dados.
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

![Navegação da extensão do Chrome do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_navigation.webp?raw=true)

A seção **Navegar** lista as **Versões localizadas** da página atual, lidas das suas tags hreflang. Clique em uma locale para abrir essa versão na aba atual.

Em **Páginas do sitemap**, digite para pesquisar os URLs do sitemap do site e clique em um resultado para abri-lo.

### Executar uma auditoria completa

![Pontuação de auditoria da extensão do Chrome do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_audit_score.webp?raw=true)

Role até a seção **Auditoria completa** e clique em **Executar auditoria i18n completa**. Os resultados são exibidos conforme cada verificação é concluída, agrupados em:

- **Página**: atributos `html lang` e `dir`, locale atual, tags hreflang, `x-default`, link canônico, links internos localizados, seletor de idioma, ícones de bandeira e conteúdo de locale não utilizado enviado no bundle JavaScript.
- **Robots.txt**: presença e verificação se os caminhos de locale permanecem rastreáveis.
- **Sitemap**: presença, cada locale listado, links alternativos e `x-default`.
- **Domínio**: número de locales descobertos em todo o site.

Cada verificação é marcada como aprovada, aviso ou com falha, e a pontuação resume a integridade geral do SEO i18n da página.

### Testar os recursos do Intlayer do seu site

Quando o Intlayer é detectado na página, uma seção **Recursos do Intlayer** aparece abaixo das tecnologias detectadas.

1. Clique em **Testar recursos do Intlayer** e depois em **Entrar no Studio** se você não estiver conectado. Para um Studio auto-hospedado, [defina antes o endereço dele](#conectar-a-um-studio-auto-hospedado).
2. Volte ao painel. Ele procura seus projetos cujo `auth.applicationURL` cobre o site e lista os recursos usados pela configuração deles.
3. Escolha o projeto e o ambiente se tiver vários e teste cada recurso.

**Mostrar recursos não usados** lista os demais, com um link para a documentação. Se um recurso que você usa aparecer ali, execute `npx intlayer config push` novamente: a extensão lê a configuração armazenada no Studio.

#### Análise

Clique em **Verificar a análise**. O servidor do Intlayer visita o seu `auth.applicationURL` para ver se o SDK está presente e qual chave de acesso ele usa. A verificação pode levar até um minuto, e a visita não é contada nas suas estatísticas. O painel mostra quando o Studio recebeu a última visualização de página, ou o que precisa ser corrigido. Veja [Análise](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/analytics.md#verificar-se-esta-funcionando).

#### Conteúdo ao vivo

Clique em **Testar o servidor live**. O Studio envia um teste ao seu servidor [`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/live-sync.md), e o painel mostra se cada ligação funciona: do Studio ao `intlayer live`, entre o `intlayer live` e o seu servidor web, e depois até a página. Funciona no modo proxy e em porta própria.

Em seguida, o painel lista as feature flags que o site recebe. Altere uma flag ou um conteúdo no Studio: o nome aparece quando a mudança chega ao site.

#### Feature flags

Clique em **Testar** para listar as [flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/feature_flags.md) do ambiente e altere o valor delas como no Studio. Uma alteração vale para todos os visitantes do ambiente e pede confirmação em produção. Uma flag com regras mostra quantas se aplicam antes do valor. Sua função no projeto precisa permitir a escrita de flags, caso contrário a lista é somente leitura.

#### Testes A/B

Clique em **Testar** para listar os [experimentos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/ab_testing.md) e suas variantes, e clique em uma variante para vê-la na aba atual. Apenas essa aba muda, e essas visitas não contam nos resultados. **Parar a prévia** volta à variante atribuída a você.

#### Banco de dados

Clique em **Testar** para listar as tabelas do [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_database.md), com o número de registros e se os visitantes podem lê-las.

### Conectar a um Studio auto-hospedado

Abra o menu da conta, expanda **Instância do Studio**, informe `STUDIO_URL` e `BACKEND_URL` da sua [instância auto-hospedada](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/self_hosting.md) e clique em **Conectar**. O navegador pede acesso ao host da API. A conta e os recursos do Intlayer passam a usar a sua instância; as auditorias completas continuam em `back.intlayer.org`.

### Usar com um agente de IA (WebMCP)

A extensão suporta [WebMCP](https://webmachinelearning.github.io/webmcp/), o padrão que permite a sites e extensões expor ferramentas a agentes de IA executados no navegador. Enquanto o popup estiver aberto, um agente pode usar a extensão como você, por exemplo para:

- Explicar como o site atual lida com a internacionalização e qual guia de migração do Intlayer se aplica à sua biblioteca i18n.
- Navegar pelo site: mudar para uma versão localizada da página, ou encontrar e abrir uma página listada no sitemap.
- Executar uma auditoria completa, resumir as verificações que falharam e sugerir como corrigi-las.
- Responder a perguntas sobre o Intlayer com base na sua documentação.

## Privacidade e permissões

A extensão solicita permissões mínimas:

- **activeTab** e **scripting**: o detector é executado apenas na aba que você está visualizando e somente quando você abre o popup.
- **back.intlayer.org**: recebe a URL da página inspecionada com as tecnologias detectadas, a URL a analisar quando você executa uma auditoria completa e a origem do site quando você testa os recursos do Intlayer. Também lê a sua sessão do Studio e altera uma feature flag quando você pede. Uma instância auto-hospedada o substitui para a sessão e os recursos do Intlayer.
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
