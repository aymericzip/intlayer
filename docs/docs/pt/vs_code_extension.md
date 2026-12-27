---
createdAt: 2025-03-17
updatedAt: 2026-12-26
priority: 6
title: Extensão Oficial do VS Code
description: Aprenda a usar a extensão Intlayer no VS Code para melhorar seu fluxo de trabalho de desenvolvimento. Navegue rapidamente entre conteúdos localizados e gerencie seus dicionários de forma eficiente.
keywords:
  - Extensão VS Code
  - Intlayer
  - Localização
  - Ferramentas de Desenvolvimento
  - React
  - Next.js
  - JavaScript
  - TypeScript
slugs:
  - doc
  - vs-code-extension
history:
  - version: 10.0.0
    date: 2026-12-25
    changes: "Adicionadas as bibliotecas i18n compatíveis e o comando de renomear"
  - version: 10.0.0
    date: 2026-12-25
    changes: "Traduções em falta na aba Intlayer e busca por texto"
  - version: 10.0.0
    date: 2026-12-23
    changes: "Aviso quando a versão instalada do Intlayer não é compatível com a extensão"
  - version: 7.3.0
    date: 2025-11-25
    changes: "Adicionado o comando de extração de conteúdo"
  - version: 6.1.5
    date: 2025-09-30
    changes: "Adicionado gif de demonstração"
  - version: 6.1.0
    date: 2025-09-24
    changes: "Adicionada seção de seleção de ambiente"
  - version: 6.0.0
    date: 2025-09-22
    changes: "Aba Intlayer / Comandos Preencher & Testar"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Histórico inicial"
author: aymericzip
---

# Extensão Oficial do VS Code

## Visão Geral

[**Intlayer**](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension) é a extensão oficial do Visual Studio Code para o **Intlayer**, projetada para melhorar a experiência do desenvolvedor ao trabalhar com conteúdo localizado em seus projetos.

- [Link da extensão](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension)

![Extensão Intlayer para VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vs_code_extension_demo.webp?raw=true)

## Funcionalidades

### Extrair Conteúdo

Extraia conteúdo dos seus componentes React / Vue / Svelte / Angular, tudo de uma vez ou texto por texto com as sugestões `Extract · Ignore` no fim de cada linha.

![Extrair conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_extract_content.webp?raw=true)

### Preencher Dicionários

Traduza com IA os idiomas que faltam em um arquivo de conteúdo.

![Preencher dicionários](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_fill_active_dictionary.webp?raw=true)

### Navegação Instantânea

Passe o mouse sobre uma chave para ler suas traduções e clique nela para abrir seu arquivo de conteúdo.

![Navegar entre um componente e seu arquivo de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_navigation.webp?raw=true)

### Renomear chaves

Pressione `F2` em uma chave de dicionário para renomeá-la nos seus arquivos de conteúdo e em todos os componentes que a usam.

![Renomear uma chave de dicionário](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_rename_key.webp?raw=true)

### Gerador de Declaração de Conteúdo

Criar arquivos de conteúdo de dicionário em vários formatos (TypeScript, ESM, CommonJS, JSON, JSONC, JSON5, Markdown, YAML).

![Criar arquivo de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_create_content_file.webp?raw=true)

### Testar Dicionários

Testar dicionários para traduções ausentes.

![Testar dicionários](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_test_missing_dictionary.webp?raw=true)

### Mantenha seus dicionários atualizados

Mantenha seus dicionários atualizados com o conteúdo mais recente do seu projeto.

![Reconstruir dicionário](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_rebuild_dictionary.webp?raw=true)

### Análise do projeto

Liste os componentes cujos textos ainda estão hardcoded e os dicionários que seu código nunca usa.

![Componentes não extraídos e conteúdo não utilizado](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_not_extracted.webp?raw=true)

## Bibliotecas i18n compatíveis

Você não precisa reescrever seu código para usar a extensão. O Intlayer tem um adaptador para cada biblioteca abaixo: seus imports e chamadas de tradução continuam iguais, e o Intlayer fornece o conteúdo.

![Hover e ir para a definição em uma chave do react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_compat.webp?raw=true)

Nessas chamadas, você tem os textos no fim da linha, as prévias ao passar o mouse, o acesso à definição, a lista **Active File** e a detecção de conteúdo não utilizado.

| Biblioteca                                                                                                  | Adaptador                 | Chamadas que a extensão entende                                                                       |
| ----------------------------------------------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------- |
| [i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/i18next.md)                  | `@intlayer/i18next`       | `i18next.t('key')`, `i18next.getFixedT(lng, 'ns')`                                                    |
| [react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/react-i18next.md)      | `@intlayer/react-i18next` | `useTranslation('ns')`, `t('key')`, `<Trans i18nKey="key" />`                                         |
| [next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/next-i18next.md)        | `@intlayer/next-i18next`  | `useTranslation('ns')`, `t('key')`, `<Trans i18nKey="key" />`                                         |
| [next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/next-intl.md)              | `@intlayer/next-intl`     | `useTranslations('ns')`, `await getTranslations('ns')`, `t('key')`                                    |
| [use-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/next-intl.md)               | `@intlayer/use-intl`      | `useTranslations('ns')`, `createTranslator({ namespace })`, `t('key')`                                |
| [react-intl (FormatJS)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/react-intl.md) | `@intlayer/react-intl`    | `intl.formatMessage({ id })`, `<FormattedMessage id="key" />`                                         |
| [vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/vue-i18n.md)                | `@intlayer/vue-i18n`      | `useI18n()`, `t('key')`, `$t('key')`, também nos templates                                            |
| [@nuxtjs/i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/nuxtjs-i18n.md)         | `@intlayer/nuxtjs-i18n`   | `useI18n()`, `t('key')`                                                                               |
| [svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/svelte-i18n.md)          | `@intlayer/svelte-i18n`   | `$_('key')`, `$t('key')`, `$_({ id: 'key' })`                                                         |
| [ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/ngx-translate.md)      | `@intlayer/ngx-translate` | `translate.instant('key')`, `translate.get('key')`, `{{ 'key' \| translate }}`, `[translate]="'key'"` |
| [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/lingui.md)                    | `@intlayer/lingui`        | `useLingui()`, `` t`…` ``, `i18n._('id')`, `<Trans id="key" />`                                       |

Quando você abre um projeto que usa uma dessas bibliotecas sem o Intlayer, a extensão oferece configurar o adaptador. Escolha **Set up Intlayer** para executar `intlayer init`.

## Uso

### Navegação Rápida

1. Abra um projeto que use o Intlayer ou uma [biblioteca i18n compatível](#bibliotecas-i18n-compativeis).
2. Localize uma chamada para `useIntlayer()`, como:

   ```tsx
   const content = useIntlayer("app");
   ```

3. **Clique com comando** (`⌘+Clique` no macOS) ou **Ctrl+Clique** (no Windows/Linux) na chave (por exemplo, `"app"`).
4. O VS Code abrirá automaticamente o arquivo de dicionário correspondente, por exemplo, `src/app.content.ts`.

### Aba Intlayer (Barra de Atividades)

Veja quais dicionários têm traduções em falta, preencha-os e busque seu conteúdo por chave ou por texto em uma aba lateral dedicada.

![Aba Intlayer (Barra de Atividades)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_search_dictionary.webp?raw=true)

Use a aba lateral para navegar e gerenciar dicionários:

- Abra o ícone do Intlayer na Barra de Atividades. Seu badge conta os dicionários com traduções em falta.
- **Actions** começa com sua conta do Studio: clique nela para entrar, abrir o Studio ou sair. Abaixo ficam todos os comandos do Intlayer: conteúdo (Fill, Review, Test, Build, Extract), Studio (Pull, Push), ferramentas e configuração (provedor de IA, servidor MCP, agent skills, language server, regras de lint, CI…).
- **Active File** lista os dicionários usados ou declarados pelo arquivo aberto, com o texto de cada campo. Clique em um campo para abrir sua declaração. Quando o arquivo tem textos hardcoded, extraia-os por ali.
- **Missing Translations** lista os dicionários incompletos e os idiomas que faltam. Um idioma em falta é um aviso, ou um erro quando está nos seus `requiredLocales`.
- **All Dictionaries** lista todos os dicionários com seu estado. Passe o mouse sobre uma linha para ver uma prévia das traduções e clique nela para abrir o arquivo de conteúdo. O arquivo de conteúdo aberto no editor fica selecionado.
- **Not Extracted** lista os componentes cujos textos ainda estão hardcoded. Expanda a seção para analisar o projeto e extraia um componente pela sua linha.
- **Unused Content** lista os dicionários que seu código nunca usa. Expanda a seção para analisar o projeto.
- Use a lupa de **All Dictionaries** (**Intlayer: Search Dictionaries**) para encontrar um dicionário pela chave, ou um campo pelo texto que seu app exibe.
- Use a varinha de uma linha para preencher suas traduções em falta. Clique com o botão direito em uma linha para fazer pull ou push.

### Acessando os comandos

Construir, enviar, puxar, preencher e testar dicionários de conteúdo com facilidade.

![Listar comandos](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_list_commands.webp?raw=true)

Você pode acessar os comandos a partir da **Paleta de Comandos**.

```sh
Cmd + Shift + P (macOS) / Ctrl + Shift + P (Windows/Linux)
```

- **Construir Dicionários**
- **Enviar Dicionários**
- **Puxar Dicionários**
- **Preencher Dicionários**
- **Testar Dicionários**
- **Criar Arquivo de Dicionário**

### Compatibilidade de versões

A extensão acompanha a versão principal do Intlayer. Quando seu projeto usa uma versão principal mais antiga (por exemplo, Intlayer v9 com a extensão v10), o formato dos arquivos de conteúdo, a configuração e o language server são diferentes, então a extensão mostra um aviso com duas ações:

- **Run intlayer upgrade**: Executa em um terminal o [comando `upgrade`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/upgrade.md) da nova versão. Ele atualiza os pacotes e depois migra a configuração e os arquivos de conteúdo.
- **Migration guide**: Abre as notas de versão de cada versão principal pela qual é preciso passar.

O comando migra apenas arquivos da versão principal anterior. A partir de uma versão mais antiga, como a v6, siga os guias de migração em ordem. A extensão também os indica quando a atualização não é concluída.

### Carregando Variáveis de Ambiente

Guarde suas chaves de API de IA, o ID de cliente e o segredo do Intlayer em variáveis de ambiente.

Quando `intlayer.config` lê `process.env`, a extensão carrega o primeiro arquivo env encontrado no seu projeto para executar os comandos do Intlayer.

- **Ordem de carregamento (por prioridade)**: `.env.<env>.local` → `.env.<env>` → `.env.local` → `.env`
- **Não destrutivo**: valores existentes em `process.env` não são sobrescritos.
- **Escopo**: os arquivos são lidos do diretório do projeto Intlayer. Em um monorepo, cada projeto usa seus próprios arquivos.

#### Selecionando o ambiente ativo

Abra a Paleta de Comandos e execute `Intlayer: Select Environment`, depois escolha o ambiente (por exemplo, `development`, `staging`, `production`). O padrão é `development`.

## Perguntas Frequentes

<FAQ>

<Question title="Como encontrar traduções faltando no VS Code?">

Abra o ícone do Intlayer na Activity Bar. O badge conta os dicionários incompletos, e **Missing Translations** lista cada um com os locales que faltam. Os locales listados em `requiredLocales` aparecem como erros, os demais como avisos. A varinha em uma linha preenche as lacunas com IA.

</Question>

<Question title="Como extrair strings hardcoded para arquivos de tradução no VS Code?">

Abra um componente React, Vue, Svelte ou Angular e use a dica `Extract · Ignore` no fim de uma linha para tratar um texto, ou execute a ação de extração para mover todos de uma vez para um arquivo de conteúdo. Para encontrar os componentes que ainda faltam, expanda **Not Extracted** na aba do Intlayer.

</Question>

<Question title="Preciso instalar o Intlayer LSP separadamente da extensão do VS Code?">

Não. O [language server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/lsp.md) vem embutido na extensão e inicia sozinho, então ir para a definição, pré-visualizações em hover e autocompletar de chaves funcionam sem configuração extra. Instale o `@intlayer/lsp` você mesmo apenas para outros editores ou agentes, como Neovim, Helix ou Claude Code.

</Question>

</FAQ>
