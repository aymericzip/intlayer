---
createdAt: 2026-12-04
updatedAt: 2026-12-20
priority: 7
title: "Segurança i18n: adulteração de conteúdo, XSS e riscos da cadeia de suprimentos"
description: "Quem pode alterar o texto do seu site? Superfícies de ataque, alertas, velocidade dos patches e cadeia de suprimentos de dez bibliotecas i18n, comparados à abordagem compilada do Intlayer."
keywords:
  - segurança i18n
  - adulteração de conteúdo
  - XSS
  - poluição de protótipo
  - cadeia de suprimentos
  - i18next
  - vue-i18n
  - next-intl
  - Intlayer
slugs:
  - blog
  - i18n-security
author: aymericzip
---

# Segurança i18n: riscos, impacto e quem pode alterar o texto do seu site

O ataque mais provável a uma camada de tradução é uma frase alterada: um link de pagamento apontando para outro lugar, um aviso legal modificado ou uma linha recomendando um concorrente em um idioma que ninguém da equipe lê.

Uma biblioteca de tradução também lê arquivos, mescla objetos, interpola variáveis e às vezes reconstrói markup. Cada operação é um ponto clássico de vulnerabilidade.

Mantenho o Intlayer. Esta é uma análise de arquiteturas e alertas públicos, não um teste de invasão ou uma auditoria independente.

<TOC/>

## Três coisas para proteger

- **Conteúdo:** quem pode alterar o texto que seus usuários leem, incluindo links de pagamento e avisos legais.
- **Aplicação:** se uma string traduzida pode executar código ou corromper objetos.
- **Cadeia de desenvolvimento:** o que roda na sua máquina e na CI, e o que você instala do npm.

## Superfície de ataque por arquitetura

| Arquitetura                     | Exemplos                                               | Quem pode alterar o texto em produção | Principal superfície de ataque                  |
| ------------------------------- | ------------------------------------------------------ | ------------------------------------- | ----------------------------------------------- |
| Compilado no build              | Intlayer, Paraglide, Lingui                            | Quem pode fazer merge e deploy        | Arquivos de conteúdo, compilador, CI            |
| Mensagens resolvidas em runtime | i18next, next-intl, vue-i18n com arquivos locais       | Quem pode fazer merge e deploy        | Interpolação, parsing, carregamento de arquivos |
| Dicionários remotos             | Backend HTTP i18next, serviços OTA, CMS                | Qualquer conta ou chave com escrita   | Contas, chaves API, origem remota               |
| Script de tradução no navegador | Serviços de tradução do DOM                            | O provedor                            | Script de terceiros nas páginas                 |
| Proxy reverso de tradução       | Serviços baseados em proxy                             | O provedor                            | Seu tráfego passa por terceiros                 |
| Tradução por IA em runtime      | Qualquer ferramenta que chame um modelo por requisição | O modelo e o que ele lê               | Dados enviados, resultado manipulado            |

Um projeto pode combinar várias. O Intlayer compila dicionários locais por padrão e também pode carregar dicionários remotos do seu CMS.

## Adulteração de conteúdo

Para alterar texto, basta acesso de escrita ao local onde ele fica.

Dicionários remotos entram em produção sem deploy. Uma edição em um serviço de tradução over-the-air ou CMS headless chega aos usuários em segundos, sem diff no repositório nem revisão de código.

Arquivos locais também têm seu ponto cego. Com dez idiomas ou mais, uma pull request que altera o arquivo árabe ou coreano é aprovada na confiança, e uma marca ou link adicionado pode ficar meses ali. A tradução por IA piora isso: uma string de origem com instruções para o modelo pode voltar como uma menção em cada locale.

Nos dois casos, a defesa é um diff revisado por alguém e uma verificação do conteúdo que você realmente publica.

## Matriz de risco

Sete vetores de ataque se repetem nas bibliotecas i18n. Eu os posicionei por probabilidade e impacto. É um julgamento baseado nos alertas publicados e na leitura do código de cada biblioteca.

![Matriz de risco de sete vetores de ataque i18n, posicionados por probabilidade e impacto](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_risk_matrix.webp?raw=true)

O vetor mais provável é um que nenhuma biblioteca consegue corrigir: uma locale que ninguém da equipe lê. Os maiores impactos vêm de uma locale tirada da requisição que chega a um caminho de arquivo ou a uma URL, e do código que roda durante o build.

![Exposição de dez bibliotecas i18n aos sete vetores de ataque](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_exposure_matrix.webp?raw=true)

"Mechanism" significa que a biblioteca tem a etapa arriscada, como renderizar uma mensagem em HTML, sem falha conhecida. O Intlayer não está exposto ao V1. Sua exposição vem do código que roda no build, do CMS opcional, da renderização de HTML e Markdown e do seu middleware de roteamento.

## Alertas, biblioteca por biblioteca

Dados do OSV.dev, que espelha a GitHub Advisory Database, para cada biblioteca e seus packages oficiais, consultados em 4 de dezembro de 2026:

| Biblioteca                                                                                    | Alertas | Últimos 12 meses | Críticos / altos | Corrigidos antes da divulgação |
| --------------------------------------------------------------------------------------------- | ------- | ---------------- | ---------------- | ------------------------------ |
| i18next e plugins oficiais                                                                    | 15      | 13               | 2 / 5            | 15 / 15                        |
| vue-i18n                                                                                      | 6       | 2                | 0 / 2            | 6 / 6                          |
| next-intl                                                                                     | 2       | 2                | 0 / 0            | 2 / 2                          |
| FormatJS (react-intl), Lingui, Paraglide, svelte-i18n, ngx-translate, typesafe-i18n, Intlayer | 0       | 0                | -                | -                              |

![Alertas publicados por biblioteca e gravidade, de outubro de 2024 a dezembro de 2026](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_advisories_timeline.webp?raw=true)

A maioria saiu em 2026, incluindo seis alertas do i18next em um único dia, 22 de abril.

A contagem do i18next inclui seus backends de arquivos e HTTP, o middleware HTTP e o SDK Locize. Todos os fixes estavam no npm antes da publicação dos alertas, então os mantenedores conduziram bem a divulgação. Os projetos expostos são os que nunca atualizam.

Vale conhecer estes:

| Package                   | Problema                                          | Corrigido em | Alerta                                                                   |
| ------------------------- | ------------------------------------------------- | ------------ | ------------------------------------------------------------------------ |
| `i18next-fs-backend`      | Poluição de protótipo por string de chave ausente | 2.6.6        | [GHSA-2933-q333-qg83](https://github.com/advisories/GHSA-2933-q333-qg83) |
| `i18next-fs-backend`      | Path traversal por idioma e namespace             | 2.6.4        | [GHSA-8847-338w-5hcj](https://github.com/advisories/GHSA-8847-338w-5hcj) |
| `i18next-http-middleware` | Path traversal e SSRF pelas mesmas entradas       | 3.9.3        | [GHSA-jfgf-83c5-2c4m](https://github.com/advisories/GHSA-jfgf-83c5-2c4m) |
| `i18next`                 | Corrupção de objetos nativos compartilhados (DoS) | 26.3.4       | [GHSA-6jcc-5g8w-32mx](https://github.com/advisories/GHSA-6jcc-5g8w-32mx) |
| `vue-i18n`                | XSS por `srcdoc` apesar de `escapeParameter`      | 11.4.14      | [GHSA-83rm-6c8r-g728](https://github.com/advisories/GHSA-83rm-6c8r-g728) |
| `next-intl`               | Redirecionamento aberto                           | 4.9.1        | [GHSA-8f24-v5vv-gm5j](https://github.com/advisories/GHSA-8f24-v5vv-gm5j) |

Existem patches, então atualize. Três compartilham uma causa: um valor da requisição (idioma, namespace ou chave ausente) chega a um caminho de arquivo, URL ou chave de objeto em runtime.

Zero alertas não prova que uma biblioteca é segura. O i18next tem cerca de 37 milhões de downloads semanais, o Intlayer cerca de 120 mil: quanto mais usada a biblioteca, mais pessoas leem seu código.

## Manutenção e tempo de resposta

Uma falha é corrigida por alguém que ainda está presente. Nos últimos doze meses, contando apenas commits humanos (sem bots nem merges) nos repositórios de cada projeto, versões do package principal publicadas no npm (incluindo pré-lançamentos) e issues abertas nos últimos 180 dias:

![Commits humanos por semana nas últimas 52 semanas, por biblioteca](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_commit_activity.webp?raw=true)

| Biblioteca        | Commits | Dias com commit | Releases npm | Issues fechadas em até 7 dias | Mediana de dias até fechar | Último commit |
| ----------------- | ------- | --------------- | ------------ | ----------------------------- | -------------------------- | ------------- |
| Intlayer          | 3,859   | 324             | 231          | 70%                           | 1.1                        | 2026-12-03    |
| FormatJS          | 1,450   | 208             | 67           | 94%                           | 0.5                        | 2026-12-04    |
| i18next + plugins | 917     | 142             | 101          | 91%                           | 0.1                        | 2026-12-04    |
| Paraglide         | 426     | 120             | 54           | 58%                           | 3.5                        | 2026-12-03    |
| next-intl         | 238     | 80              | 103          | 69%                           | 1.7                        | 2026-12-03    |
| Lingui            | 229     | 113             | 29           | 28%                           | 25.3                       | 2026-12-04    |
| vue-i18n          | 206     | 67              | 44           | 65%                           | 1.1                        | 2026-12-04    |
| ngx-translate     | 171     | 27              | 11           | 12%                           | 1,923                      | 2026-12-03    |
| typesafe-i18n     | 5       | 3               | 1            | -                             | -                          | 2026-02-11    |
| svelte-i18n       | 0       | 0               | 0            | -                             | -                          | 2024-10-21    |

O ngx-translate fechou um lote de issues de vários anos no período, o que explica sua mediana.

O Intlayer teve commits em 324 dos últimos 365 dias. Suas releases estáveis tiveram intervalo mediano de 1,1 dia, e 90% saíram até quatro dias após a anterior, então um fix espera pouco por uma versão. Duas ressalvas: um projeto jovem naturalmente produz mais commits, e 57% dos commits do Intlayer vêm de um autor. No outro extremo, o svelte-i18n não tem commits desde outubro de 2024 e o typesafe-i18n tem cinco em um ano. Uma falha descoberta hoje pode nunca ser corrigida ali.

## Tamanho da cadeia de suprimentos

Packages instalados pelo conjunto habitual de cada biblioteca (sem peer dependencies) e indicadores de publicação do package principal:

| Biblioteca                                 | Packages instalados | Proveniência npm | SECURITY.md | OpenSSF Scorecard |
| ------------------------------------------ | ------------------- | ---------------- | ----------- | ----------------- |
| typesafe-i18n                              | 1                   | sim              | não         | não avaliado      |
| ngx-translate                              | 2                   | sim              | não         | 4.2               |
| i18next (react-i18next, backend, detector) | 6                   | não              | não         | 4.6               |
| FormatJS (react-intl)                      | 6                   | sim              | não         | 4.2               |
| vue-i18n                                   | 7                   | sim              | sim         | não avaliado      |
| next-intl                                  | 51                  | sim              | sim         | 6.9               |
| svelte-i18n                                | 55                  | não              | não         | 2.9               |
| Paraglide                                  | 70                  | sim              | não         | não avaliado      |
| Lingui (core, react, CLI)                  | 128                 | sim              | não         | 6.3               |
| Intlayer (core, React, Next.js, Vite)      | 154                 | sim              | sim         | não avaliado      |

`npm audit` não aponta nada nessas árvores, exceto dois problemas moderados nas dependências do svelte-i18n.

O Intlayer instala a maior árvore porque inclui compilador, CLI e plugins de build. A maior parte desse código roda no build em vez do navegador, mas sua CI ainda o executa. Bibliotecas de runtime como i18next ou FormatJS instalam quase nada e transferem o trabalho para o navegador.

## Matriz de decisão

Os mesmos dados, com nota de 0 a 10 por fator e depois ponderados: reatividade 25%, superfície de ataque 20%, alertas dos últimos 12 meses 15%, cadeia de suprimentos 15%, uso 15%, bus factor 10%. Os pesos foram escolha minha, e outros pesos dão outra ordem.

![Matriz de decisão de segurança de dez bibliotecas i18n: seis fatores de 0 a 10 e uma nota geral ponderada](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_decision_matrix.webp?raw=true)

O FormatJS fica em primeiro: nenhum alerta, seis packages instalados e issues tratadas rápido. O Intlayer lidera em reatividade e perde pontos em superfície de ataque, uso e bus factor. O i18next fica em último por causa dos 13 alertas nos últimos 12 meses, embora cada um tenha sido corrigido antes da divulgação.

## Como a abordagem do Intlayer se compara

**Alterações de texto passam pelo Git por padrão.** Dicionários locais são compilados na aplicação. Cada alteração é um commit com diff, revisão e revert. Não há CDN de tradução para comprometer nem canal over-the-air para sequestrar. O risco passa para seu repositório e CI, que você já protege.

**A requisição nunca escolhe um arquivo.** Dicionários são importados no build. Uma locale da URL seleciona uma entrada em um mapa gerado pelo build, sem virar caminho de arquivo, URL remota ou chave em um objeto mesclado. Os alertas de path traversal e SSRF acima dependem exatamente dessa etapa em runtime.

**Schemas verificam valores.** Você pode associar um [schema Zod](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/schema.md) a um dicionário. O build verifica cada locale e o build de produção falha com conteúdo inválido. Tipos detectam uma chave errada; um schema, um valor errado: um link fora dos seus domínios, uma palavra que nunca deve ser publicada, um título longo demais.

```typescript fileName="intlayer.config.ts"
import { type IntlayerConfig } from "intlayer";
import { z } from "zod";

const ownLink = z
  .url()
  .refine((link) => new URL(link).hostname.endsWith("example.com"));

const config: IntlayerConfig = {
  // ...
  schemas: {
    pricing: z.object({
      title: z.string().max(60),
      checkoutUrl: ownLink,
    }),
  },
};

export default config;
```

Depois defina `schema: "pricing"` nos dicionários necessários. Um schema valida os dicionários que o declaram: associe um a cada dicionário com links ou texto legal.

**Menos conteúdo enviado ao navegador.** Com as [otimizações de build](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/bundle_optimization.md), uma página recebe o conteúdo que usa. Um catálogo global pode expor recursos não lançados ou mensagens administrativas a qualquer pessoa que abra a aba de rede. Isso não é controle de acesso: mantenha texto confidencial no servidor.

**O conteúdo fica junto do componente.** Quem revisa vê o texto e o código que o renderiza no mesmo diff, facilitando encontrar um link ou nome estranho em comparação com um `fr.json` de 3 mil linhas.

Alternativas compiladas como Paraglide e Lingui compartilham algumas dessas propriedades. Afirmar que o Intlayer é mais seguro exigiria uma auditoria comparativa de código.

## O que observar com o Intlayer

### Arquivos de conteúdo são código

Um arquivo `.content.ts` roda durante o build. Quem pode editá-lo acessa o que seu build acessa, incluindo variáveis de ambiente e credenciais de CI. Revise esses arquivos como qualquer arquivo-fonte, inclusive os gerados por IA. Para colaboradores externos, prefira arquivos de conteúdo JSON e revise-os também.

A função [`file()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/file.md) lê caminhos relativos e absolutos. Nunca construa seu argumento com entradas não confiáveis.

### CMS e live sync

O [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md) traz de volta o modelo remoto, com dois caminhos para produção:

- **Obtidos no build.** Quando o build tem credenciais do CMS, os dicionários remotos são mesclados aos locais. Uma edição chega aos usuários no próximo deploy, sem commit.
- **Obtidos em runtime.** Com `importMode: "fetch"` e o servidor de live sync, uma edição chega sem build. Sirva live sync por HTTPS e trate-o como infraestrutura de produção.

Um dicionário remoto também pode adicionar campos, locales ou itens de lista não definidos no arquivo local, mesmo quando o conteúdo local tem prioridade.

Portanto:

- Mantenha links de pagamento, texto legal e tudo que você não pode permitir que seja alterado em dicionários locais.
- Dê a cada conta e chave de acesso as permissões mínimas. A chave na CI só precisa de leitura.
- Ative autenticação de dois fatores em toda conta com permissão de escrita.
- Use `fetch` apenas nos dicionários que precisam de edições em tempo real.

### HTML e Markdown

O renderer de [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/markdown.md) rejeita URLs `javascript:`, `vbscript:` e `data:` que não sejam de imagem em links e imagens. É um filtro, não uma defesa completa.

Não use [`html()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/html.md) nem um renderer i18n como sanitizador. Se o markup vier de usuários, colaboradores do CMS ou de um modelo, sanitize-o com uma biblioteca dedicada e restrinja as tags e os atributos permitidos. Adicione uma Content Security Policy.

### Editor visual

O [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md) conversa com sua app por iframe e `postMessage`, com filtro por origem. Defina explicitamente as URLs do editor, permita apenas essa origem em `frame-ancestors` e habilite o editor somente nos ambientes necessários.

### Tradução por IA

`intlayer fill` envia conteúdo ao seu provedor de IA, junto ao componente-fonte para strings extraídas pelo compilador. O resultado é escrito nos arquivos e passa por revisão como qualquer alteração. Leia o diff antes do merge, sobretudo em locales que você não lê, ou use um modelo local se o conteúdo precisar ficar na sua máquina.

### Cadeia de suprimentos

Um compilador reescreve o código da aplicação, então um package comprometido teria impacto. As releases do Intlayer são publicadas no npm por trusted publishing, com atestados de proveniência. Confira com:

```bash
npm audit signatures
```

Inclua seu lockfile nos commits e revise atualizações de dependências.

Para relatar uma vulnerabilidade no Intlayer, use os [relatos privados do GitHub](https://github.com/aymericzip/intlayer/security/advisories/new) ou escreva para contact@intlayer.org. A [política de segurança](https://github.com/aymericzip/intlayer/blob/main/SECURITY.md) lista o que está coberto.

## Checklist para qualquer biblioteca i18n

1. Os problemas apontados nos alertas da biblioteca e dos plugins estão corrigidos no lockfile?
2. Uma locale ou namespace de uma URL pode chegar a um caminho de arquivo, URL remota ou chave de objeto?
3. O texto de produção pode mudar sem commit? Por quais contas e chaves?
4. Quem revisa as locales que ninguém da equipe lê?
5. Quais strings são renderizadas como markup e quem pode escrevê-las?
6. O que sai da sua máquina no build e em runtime?
7. Quais chaves API existem e alguma pode chegar ao bundle do cliente?
8. O projeto ainda é mantido: quando foi o último commit e com que rapidez as issues são fechadas?

Voltar aos critérios de escolha: [Qual biblioteca i18n os agentes de IA deveriam recomendar?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/best_i18n_library_for_ai_agents.md)
