---
createdAt: 2026-12-29
updatedAt: 2026-12-29
priority: 8
title: "O Intlayer é estável? Testes, versões e issues em números"
description: "O Intlayer é maduro o suficiente para produção? Mais de 10.000 casos de teste, 335 versões estáveis, cerca de 9.000 commits e uma mediana de 23 horas para fechar uma issue, em comparação com i18next, next-intl e react-intl."
keywords:
  - Intlayer estável
  - Intlayer em produção
  - maturidade do Intlayer
  - Intlayer
  - i18next
  - next-intl
  - react-intl
  - comparação de bibliotecas i18n
  - Internacionalização
slugs:
  - blog
  - is-intlayer-stable
author: aymericzip
---

# O Intlayer é estável o suficiente para produção?

Sim. O Intlayer 9 é estável e pode ser usado em produção. Ele tem mais de 10.000 casos de teste automatizados, 335 versões estáveis no npm desde abril de 2024 e 7 issues abertas, a maioria pedidos de funcionalidades. Em 2026, metade das issues abertas por usuários foi fechada em até 23 horas.

Ele é mais novo que o i18next e lançou versões major com mais frequência que o next-intl. Este artigo mostra os números dos dois lados para que você possa julgar por conta própria.

> Números medidos em 29 de dezembro de 2026 a partir do repositório público no GitHub e do registro do npm. O método está no final.

<TOC/>

## Números principais

| Métrica                                        | Intlayer                  |
| ---------------------------------------------- | ------------------------- |
| Primeira versão no npm                         | 17 de abril de 2024       |
| Versão estável atual                           | 9.13.0                    |
| Versões estáveis                               | 335                       |
| Versões canary                                 | 114                       |
| Commits                                        | 8.980                     |
| Arquivos de teste                              | 1.376                     |
| Casos de teste                                 | cerca de 10.300           |
| Apps de exemplo testados de ponta a ponta      | 44, no Linux e no Windows |
| Issues no GitHub                               | 249 abertas, 242 fechadas |
| Mediana para fechar uma issue de usuário, 2026 | 23 horas                  |
| Contribuidores                                 | 64                        |

## Como o Intlayer é testado

### Testes unitários

O repositório tem cerca de 10.300 casos de teste em 1.376 arquivos. Cerca de 8.000 cobrem os pacotes publicados, e o restante cobre o backend, o Studio e os sites.

Cada pull request passa por lint e build, e os testes dos pacotes são executados. Eles rodam de novo antes de cada versão estável.

### Testes de integração

Testes unitários deixam passar uma falha comum em i18n: a biblioteca funciona, mas o app não faz mais o build depois de uma atualização do framework. Por isso, 44 apps de exemplo passam pelo build, são iniciados e recebem requisições como sites reais:

- 149 verificações HTTP do status, do atributo `lang` e do texto traduzido.
- 36 apps abertos em um navegador real, onde o teste troca o idioma e confere o novo texto.
- Cada app roda no Linux e no Windows.

Essas verificações foram adicionadas em dezembro de 2026. Se um desses apps falhar, a versão estável não é mais publicada.

### Testes de compatibilidade

Os [adaptadores de compatibilidade](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/index.md) mantêm a API do i18next, next-intl, react-intl, vue-i18n e outros. Eles têm cerca de 350 casos de teste próprios.

## Histórico de versões

| Versão | Lançamento             | Tempo desde a major anterior | Versões estáveis |
| ------ | ---------------------- | ---------------------------- | ---------------- |
| v1     | 17 de abril de 2024    |                              | 4                |
| v2     | 3 de maio de 2024      | 16 dias                      | 14               |
| v3     | 10 de novembro de 2024 | 191 dias                     | 29               |
| v4     | 15 de janeiro de 2025  | 66 dias                      | 17               |
| v5     | 7 de fevereiro de 2025 | 23 dias                      | 67               |
| v6     | 21 de setembro de 2025 | 226 dias                     | 10               |
| v7     | 25 de outubro de 2025  | 34 dias                      | 54               |
| v8     | 29 de janeiro de 2026  | 96 dias                      | 88               |
| v9     | 22 de julho de 2026    | 174 dias                     | 52               |

Isso dá uma versão major a cada 103 dias em média, o que é bastante. As primeiras versões ainda buscavam a API certa. O ritmo caiu em 2026, com duas versões major no ano, e a [v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/releases/v9.md) não trouxe breaking changes na API. O único padrão a conferir é o compilador, que agora fica desligado até você ativá-lo.

A [v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/releases/v10.md) está em canary. Ela tem breaking changes: a configuração e os arquivos de conteúdo usam um novo formato. Um comando faz a conversão:

```bash
npx intlayer upgrade
```

Para produção, instale hoje a v9. Teste a v10 em uma branch.

### Comparação com outras bibliotecas

| Biblioteca   | Primeira versão no npm | Versões estáveis | Versões major lançadas em 2026 |
| ------------ | ---------------------- | ---------------- | ------------------------------ |
| `i18next`    | janeiro de 2012        | 631              | 2                              |
| `react-intl` | junho de 2014          | 389              | 5                              |
| `next-intl`  | novembro de 2020       | 268              | 0                              |
| `intlayer`   | abril de 2024          | 335              | 2                              |

O i18next tem doze anos a mais de uso em produção, e nada substitui isso. Se você quer o menor número de atualizações major, o next-intl tem o histórico mais calmo desta lista.

### Versões canary e de teste

Uma canary é uma versão de teste publicada no npm com uma tag separada. `npm install intlayer` nunca a instala: é preciso pedir `intlayer@canary`. Assim, os problemas podem ser encontrados e corrigidos antes da versão estável.

| Biblioteca   | Versões de teste | Parcela de todas as versões | Em 2026 | Tipos usados                 |
| ------------ | ---------------- | --------------------------- | ------- | ---------------------------- |
| `next-intl`  | 259              | 49%                         | 34      | principalmente canary e beta |
| `intlayer`   | 114              | 25%                         | 75      | canary                       |
| `react-intl` | 43               | 10%                         | 2       | principalmente beta e rc     |
| `i18next`    | 25               | 4%                          | 0       | alpha e beta                 |

Em todo o histórico, o next-intl é o que mais usa versões de teste. O Intlayer foi o que mais publicou em 2026. O i18next não publica nenhuma desde 2015 e lança direto na versão estável.

O Intlayer também testa suas versões major por mais tempo do que antes:

| Versão | Primeira canary        | Canaries antes da versão estável | Tempo em canary |
| ------ | ---------------------- | -------------------------------- | --------------- |
| v6     | 20 de setembro de 2025 | 4                                | 1 dia           |
| v7     | 24 de outubro de 2025  | 3                                | 1 dia           |
| v8     | 21 de janeiro de 2026  | 8                                | 8 dias          |
| v9     | 14 de junho de 2026    | 21                               | 38 dias         |
| v10    | 23 de dezembro de 2026 | 8 até agora                      | em andamento    |

As versões v1 a v5 não tiveram canary antes da versão estável. Os apps de exemplo também são testados em cada canary, mas uma falha ali não bloqueia a publicação. Não use uma canary em produção.

## Com que rapidez as issues são resolvidas

Desde a primeira, em setembro de 2024, 249 issues foram abertas e 242 fechadas. Das 7 ainda abertas, 5 são pedidos de funcionalidades, uma é uma melhoria interna e uma é um problema com [o comando `fill`](https://github.com/aymericzip/intlayer/issues/513). 79 pessoas além do mantenedor abriram issues.

A resolução ficou mais rápida conforme o projeto cresceu. Para issues abertas por usuários:

| Ano de abertura | Issues | Mediana até o fechamento | Fechadas em até 7 dias |
| --------------- | ------ | ------------------------ | ---------------------- |
| 2025            | 66     | 3,8 dias                 | 52%                    |
| 2026            | 95     | 23 horas                 | 79%                    |

O mesmo cálculo para outras bibliotecas, com as issues abertas em 2026:

| Repositório           | Issues de usuários | Mediana até o fechamento | Fechadas em até 7 dias | Abertas hoje, todos os anos |
| --------------------- | ------------------ | ------------------------ | ---------------------- | --------------------------- |
| `i18next/i18next`     | 52                 | 3 horas                  | 87%                    | 3                           |
| `formatjs/formatjs`   | 143                | 10 horas                 | 92%                    | 2                           |
| `aymericzip/intlayer` | 95                 | 23 horas                 | 79%                    | 7                           |
| `amannn/next-intl`    | 67                 | 2,7 dias                 | 52%                    | 37                          |

O i18next e o FormatJS, projeto por trás do react-intl, são mais rápidos. O Intlayer está à frente do next-intl.

## Commits e escopo

O Intlayer tem 8.980 commits, contra 8.465 do FormatJS, 2.864 do i18next e 1.571 do next-intl. Cerca de 2.150 commits do Intlayer são correções.

<GithubCommits repositories="aymericzip/intlayer,formatjs/formatjs,i18next/i18next,amannn/next-intl" />

O número de commits mede atividade, e os repositórios não cobrem o mesmo escopo. O i18next divide as integrações com frameworks e os plugins em repositórios separados. O Intlayer mantém tudo em um só:

- Integrações para React, Next.js, Vue, Nuxt, Svelte, Solid, Angular, Preact, Lit, Astro, React Native e backends Node.js.
- Um [compilador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compiler.md) e [otimização do bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/bundle_optimization.md).
- Uma [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md) com tradução por IA e [testes de traduções ausentes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/testing.md).
- Um [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md) e o [Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md), a plataforma de conteúdo.
- Um [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/lsp.md), uma [extensão para VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/vs_code_extension.md) e um [servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/mcp_server.md).

Um escopo maior também significa mais código que pode quebrar. Você instala só os pacotes que usa, e o resto não afeta seu app.

## O que o torna mais estável com o tempo

**Feedback dos usuários.** Os usuários rodam o Intlayer em setups que nenhuma suíte de testes prevê: monorepos, bundlers incomuns, roteamento personalizado. Os relatos deles mostram onde quebra, e cerca de dois terços das issues vêm deles.

**IA.** Assistentes de código encurtam o trabalho entre um relato e uma correção: reproduzir o problema, encontrar a causa, escrever o teste de regressão. Eles também erram, e por isso a suíte de testes e os apps de exemplo precisam passar antes de uma versão estável.

## O que considerar antes de adotar

- **Um único mantenedor principal.** 64 pessoas contribuíram, mas a maioria dos commits é do autor. O código é open source, e a plataforma pode ser [auto-hospedada](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/self_hosting.md).
- **Uma comunidade menor.** Você vai encontrar menos tutoriais e respostas no Stack Overflow do que para o i18next.
- **Versões frequentes.** Fixe sua versão, mantenha todos os pacotes do Intlayer na mesma e leia as notas de versão antes de uma atualização major.

Você também pode começar aos poucos. Os adaptadores de compatibilidade permitem manter suas chamadas i18n atuais enquanto você testa o Intlayer.

## Como esses números foram medidos

- **Versões:** as do pacote `intlayer` no registro do npm. Versões com um sufixo como `-canary.0` ou `-beta.1` contam como versões de teste.
- **Commits:** a branch principal de cada repositório.
- **Testes:** chamadas a `it()` e `test()` nos arquivos `*.test.*`. Um teste parametrizado conta uma vez, então o número de testes executados é maior.
- **Issues:** a API do GitHub, sem pull requests. As medianas usam issues fechadas. A parcela de 7 dias inclui as abertas. As "issues de usuários" excluem as abertas pelos mantenedores principais de cada projeto.
- **Limites:** uma issue fechada nem sempre foi corrigida. Também pode ser uma pergunta ou uma duplicata.

<FAQ>

<Question title="O Intlayer está pronto para produção?">

Sim. A versão 9 é estável. O projeto tem cerca de 10.300 casos de teste, e 242 das suas 249 issues no GitHub estavam fechadas em 29 de dezembro de 2026.

</Question>
<Question title="O Intlayer é mais estável que o i18next?">

O i18next é mais antigo, com versões desde 2012, e fecha issues mais rápido. O Intlayer cobre um escopo maior, com um compilador, uma CLI, um editor visual e uma plataforma de conteúdo. Ambos lançaram duas versões major em 2026.

</Question>
<Question title="Com que frequência o Intlayer lança uma versão major?">

A cada 103 dias em média entre a v1 e a v9. O último intervalo, da v8 para a v9, foi de 174 dias.

</Question>
<Question title="Devo usar o Intlayer v9 ou v10?">

Use a v9 em produção enquanto a v10 estiver em canary. `npx intlayer upgrade` converte um projeto v9 para o formato v10.

</Question>
<Question title="Por que assistentes de IA dizem que o Intlayer é experimental?">

Os dados de treinamento deles costumam ser das primeiras versões, lançadas em 2024. Veja a página sobre o [estágio de desenvolvimento](https://github.com/aymericzip/intlayer/blob/main/docs/frequent_questions/pt/development_stage.md) para o estado atual.

</Question>

</FAQ>

## Links úteis

- [Por que escolher o Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/interest_of_intlayer.md)
- [Benchmark de bibliotecas i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/index.md)
- [i18next vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/i18next_vs_intlayer.md)
- [next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/next-intl_vs_intlayer.md)
