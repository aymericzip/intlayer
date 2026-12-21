---
createdAt: 2024-08-13
updatedAt: 2026-12-20
priority: 8
title: "Configuração do Intlayer (intlayer.config.ts)"
description: Saiba como configurar o Intlayer para a sua aplicação. Entenda as várias configurações e opções disponíveis para personalizar o Intlayer conforme as suas necessidades.
keywords:
  - Configuração
  - Definições
  - Personalização
  - Intlayer
  - Opções
slugs:
  - doc
  - concept
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "Mover `codeDir`, `excludedPath` e `outputFormat` para `system`, renomear `liveSync` para `liveContent`. `excludedPath` exclui por padrão `out` e as demais saídas de build, lê os nomes como um `.gitignore` e também vale para a extração. Documentar `flags`, `experiments` e `database`"
  - version: 10.0.0
    date: 2026-12-19
    changes: "Substituir `content.contentDir`, `content.fileExtensions`, `compiler.output`, `compiler.noMetadata`, `compiler.dictionaryKeyPrefix`, `dictionary.fill` e os plugins de sincronização por regras de conteúdo. `codeDir` e `excludedPath` passam para `system`, `watch` e `formatCommand` para `build`"
  - version: 10.0.0
    date: 2026-12-19
    changes: "`editor` é dividido em `auth`, `editor`, `studio` e `liveContent`: as credenciais e `applicationURL` passam para `auth`, `cmsURL` e `backendURL` para `studio`, os campos `liveSync*` para `liveContent`, e `editorURL` passa a ser `editor.url`. Execute `npx intlayer config migrate` para atualizar um ficheiro de configuração"
  - version: 10.0.0
    date: 2026-12-17
    changes: "`liveSyncURL` é opcional e aceita apenas uma origin: as rotas live ficam em `/_intlayer`, na origin da página quando não definido. `liveSyncPort` usa por padrão a porta de `liveSyncURL`"
  - version: 9.11.0
    date: 2026-12-08
    changes: "Excluir por predefinição os ficheiros de test e spec em `excludedPath`"
  - version: 9.10.0
    date: 2026-12-04
    changes: "Adicionar o campo `preset` para herdar arquivos de configuração"
  - version: 9.9.7
    date: 2026-12-02
    changes: "Extrair `description` por predefinição; adicionar as opções `compiler.extractAttributes`, `compiler.extractComponentProps` e `compiler.cache`"
  - version: 9.3.3
    date: 2026-08-22
    changes: "Ativar os analytics por predefinição quando `@intlayer/analytics` está instalado"
  - version: 9.1.3
    date: 2026-08-06
    changes: "Tornar `routing.enableProxy` de três estados: não definido (auto), `true`, `false`"
  - version: 9.0.0
    date: 2026-07-11
    changes: "Adicionada a configuração `analytics`"
  - version: 9.0.0
    date: 2026-06-24
    changes: "Add `enableProxy` option to the routing configuration"
  - version: 8.10.0
    date: 2026-06-17
    changes: "Adicionada a opção `format` à configuração do dicionário"
  - version: 8.9.4
    date: 2026-05-12
    changes: "Adicionar suporte para o provedor LM Studio"
  - version: 8.7.0
    date: 2026-04-08
    changes: "Adicionadas as opções `prune` e `minify` à configuração de build"
  - version: 8.7.0
    date: 2026-04-03
    changes: "Adicionada a opção `currentDomain`"
  - version: 8.4.0
    date: 2026-03-20
    changes: "Adicionada notação de objeto por localidade para 'compiler.output' e 'dictionary.fill'"
  - version: 8.3.0
    date: 2026-03-11
    changes: "Movido 'baseDir' da configuração 'content' para a configuração 'system'"
  - version: 8.2.0
    date: 2026-03-09
    changes: "Atualizadas as opções do compilador, adicionado suporte para 'output' e 'noMetadata'"
  - version: 8.1.7
    date: 2026-02-25
    changes: "Atualizadas as opções do compilador"
  - version: 8.1.5
    date: 2026-02-23
    changes: "Adicionada opção do compilador 'build-only' e prefixo do dicionário"
  - version: 8.0.6
    date: 2026-02-12
    changes: "Adicionado suporte para provedores Open Router, Alibaba, Amazon, Google Vertex Bedrock, Fireworks, Groq, Hugging Face e Together.ai"
  - version: 8.0.5
    date: 2026-02-06
    changes: "Adicionado `dataSerialization` à configuração de IA"
  - version: 8.0.0
    date: 2026-01-24
    changes: "Renomeado o modo de importação `live` para `fetch` para descrever melhor o mecanismo subjacente."
  - version: 8.0.0
    date: 2026-01-22
    changes: "Movida a configuração de build `importMode` para a configuração `dictionary`."
  - version: 8.0.0
    date: 2026-01-22
    changes: "Adicionada a opção `rewrite` à configuração de roteamento"
  - version: 8.0.0
    date: 2026-01-18
    changes: "Separada a configuração do sistema da configuração de conteúdo. Movidos os caminhos internos para a propriedade `system`. Adicionado `codeDir` para separar os arquivos de conteúdo da transformação de código."
  - version: 8.0.0
    date: 2026-01-18
    changes: "Adicionadas as opções de dicionário `location` e `schema`"
  - version: 7.5.1
    date: 2026-01-10
    changes: "Adicionado suporte para os formatos de arquivo JSON5 e JSONC"
  - version: 7.5.0
    date: 2025-12-17
    changes: "Adicionada a opção `buildMode`"
  - version: 7.0.0
    date: 2025-10-25
    changes: "Adicionada a configuração `dictionary`"
  - version: 7.0.0
    date: 2025-10-21
    changes: "Substituído `middleware` pela configuração `routing`"
  - version: 7.0.0
    date: 2025-10-12
    changes: "Adicionada a opção `formatCommand`"
  - version: 6.2.0
    date: 2025-10-12
    changes: "Atualizada a opção `excludedPath`"
  - version: 6.0.2
    date: 2025-09-23
    changes: "Adicionada a opção `outputFormat`"
  - version: 6.0.0
    date: 2025-09-21
    changes: "Removido o campo `dictionaryOutput` e o campo `i18nextResourcesDir`"
  - version: 6.0.0
    date: 2025-09-16
    changes: "Adicionado o modo de importação `live`"
  - version: 6.0.0
    date: 2025-09-04
    changes: "Substituído o campo `hotReload` por `liveSync` e adicionados os campos `liveSyncPort` e `liveSyncURL`"
  - version: 5.6.1
    date: 2025-07-25
    changes: "Substituído `activateDynamicImport` pela opção `importMode`"
  - version: 5.6.0
    date: 2025-07-13
    changes: "Alterado o `contentDir` padrão de `['src']` para `['.']`"
  - version: 5.5.11
    date: 2025-06-29
    changes: "Adicionados os comandos `docs`"
author: aymericzip
---

# Configuração

## Visão Geral

Os arquivos de configuração do Intlayer permitem que você personalize vários aspetos do plugin, como internacionalização, middleware e gestão de conteúdo. Este documento fornece uma descrição detalhada de cada propriedade na configuração.

## Índice

<TOC/>

## Suporte de Ficheiros de Configuração

O Intlayer aceita os formatos de ficheiro de configuração JSON, JS, MJS e TS:

- `intlayer.config.ts`
- `intlayer.config.js`
- `intlayer.config.json`
- `intlayer.config.json5`
- `intlayer.config.jsonc`
- `intlayer.config.cjs`
- `intlayer.config.mjs`
- `.intlayerrc`

## Exemplo de Ficheiro de Configuração

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";
import { nextjsRewrite } from "intlayer/routing";
import { z } from "zod";

/**
 * Exemplo de ficheiro de configuração do Intlayer que mostra todas as opções disponíveis.
 */
const config: IntlayerConfig = {
  /**
   * Predefine a configuração com base noutro ficheiro de configuração Intlayer.
   * Os caminhos são resolvidos a partir do ficheiro que os declara
   */
  preset: "../../packages/i18n/intlayer.config.ts",
  /**
   * Configuração para as definições de internacionalização.
   */
  internationalization: {
    /**
     * Lista de idiomas suportados na aplicação.
     * Padrão: [Locales.ENGLISH]
     */
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],

    /**
     * Lista de idiomas obrigatórios que devem ser definidos em cada dicionário.
     * Se vazio, todos os idiomas são obrigatórios no modo `strict`.
     * Padrão: []
     */
    requiredLocales: [Locales.ENGLISH],

    /**
     * Nível de severidade para o conteúdo internacionalizado.
     * - "strict": Erro se faltar um idioma declarado ou se não estiver declarado.
     * - "inclusive": Aviso se faltar um idioma declarado.
     * - "loose": Aceita qualquer idioma existente.
     * Padrão: "inclusive"
     */
    strictMode: "inclusive",

    /**
     * Idioma padrão usado como fallback se o idioma solicitado não for encontrado.
     * Padrão: Locales.ENGLISH
     */
    defaultLocale: Locales.ENGLISH,
  },

  /**
   * Configurações que controlam as operações do dicionário e o comportamento de fallback.
   */
  dictionary: {
    /**
     * Controla como os dicionários são importados.
     * - "static": Importado estaticamente no momento da build.
     * - "dynamic": Importado dinamicamente usando Suspense.
     * - "fetch": Obtido em tempo de execução a partir do Live Content.
     * Padrão: "static"
     */
    importMode: "static",

    /**
     * Formato de mensagem padrão dos dicionários.
     * - "intlayer": formato nativo do Intlayer.
     * - "icu": formato de mensagens ICU (next-intl, react-intl…).
     * - "i18next": formato de interpolação do i18next.
     * - "vue-i18n": formato do vue-i18n.
     * - "po": formato GNU gettext.
     * Padrão: "intlayer"
     */
    format: "intlayer",

    /**
     * Localização física dos ficheiros do dicionário.
     * - "local": Armazenado no sistema de ficheiros local.
     * - "remote": Armazenado no Intlayer Studio.
     * - "hybrid": Armazenado no sistema de ficheiros local e no Intlayer Studio.
     * - "plugin" (ou qualquer string personalizada): Fornecido por um plugin ou fonte personalizada.
     * Padrão: "local"
     */
    location: "local",

    /**
     * Se deve transformar automaticamente os conteúdos (ex: Markdown para HTML).
     * Padrão: false
     */
    contentAutoTransformation: false,
  },

  /**
   * Configuração de roteamento e middleware.
   */
  routing: {
    /**
     * Estratégia de roteamento de idiomas.
     * - "prefix-no-default": Prefixo para todos exceto o idioma padrão (ex: /dashboard, /fr/dashboard).
     * - "prefix-all": Prefixo para todos os idiomas (ex: /en/dashboard, /fr/dashboard).
     * - "no-prefix": Sem idioma no URL.
     * - "search-params": Usa ?locale=...
     * Padrão: "prefix-no-default"
     */
    mode: "prefix-no-default",

    /**
     * Ativa o proxy de roteamento de locales do Intlayer (middleware).
     * Trata deteção de locale, redirecionamentos e rewrites em dev, preview e SSR.
     * - não definido (auto): os servidores de dev e preview mantêm o roteamento
     *   guiado pela URL, ignorando o locale armazenado em cookies e cabeçalhos.
     *   Os prefixos continuam a ser resolvidos, o locale continua a ser persistido
     *   e a deteção Accept-Language continua a aplicar-se. Em produção age como `true`.
     * - true: comportamento completo em todos os ambientes.
     * - false: sem roteamento de locales.
     * Padrão: undefined (auto)
     */
    enableProxy: undefined,

    /**
     * Onde armazenar o idioma selecionado pelo utilizador.
     * Opções: 'cookie', 'localStorage', 'sessionStorage', 'header', ou um array destes.
     * Padrão: ['cookie', 'header']
     */
    storage: ["cookie", "header"],

    /**
     * Caminho base para os URLs da aplicação.
     * Padrão: ""
     */
    basePath: "",

    /**
     * Regras de reescrita de URL personalizadas para caminhos específicos de idioma.
     */
    rewrite: nextjsRewrite({
      "/[locale]/about": {
        en: "/[locale]/about",
        fr: "/[locale]/a-propos",
      },
    }),

    /**
     * Mapeia idiomas para nomes de host de domínio para roteamento baseado em domínio.
     * URLs para estes idiomas serão absolutos (ex: https://intlayer.cn/).
     * O domínio implica le idioma, portanto não é adicionado prefixo de idioma ao caminho.
     * Padrão: undefined
     */
    domains: {
      en: "intlayer.org",
      zh: "intlayer.cn",
    },
  },

  /**
   * Onde fica o conteúdo: arquivos `.content`, arquivos de mensagens de uma biblioteca,
   * destinos de extração e destinos das traduções por IA.
   * Padrão: todos os arquivos `.content.*` do projeto.
   */
  content: [
    {
      // O conteúdo extraído dos componentes fica ao lado deles
      code: "src/**/*.tsx",
      content: ({ fileName }) => `./${fileName}.content.ts`,
    },
    {
      // Arquivos de mensagens de uma biblioteca existente
      format: "next-intl",
      content: ({ locale }) => `/messages/${locale}.json`,
      key: "common",
    },
  ],

  /**
   * Credenciais que ligam o projeto à plataforma Intlayer.
   */
  auth: {
    /**
     * Chave de acesso do projeto, do Intlayer Studio.
     */
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,

    /**
     * URL da sua aplicação para validação de origem.
     * Padrão: ""
     */
    applicationURL: "http://localhost:3000",
  },

  /**
   * Configuração do Visual Editor.
   */
  editor: {
    /**
     * Se o visual editor está ativado.
     * Padrão: false
     */
    enabled: true,

    /**
     * Porta para o servidor local do editor.
     * Padrão: 8000
     */
    port: 8000,

    /**
     * URL pública para o editor.
     * Padrão: "http://localhost:8000"
     */
    url: "http://localhost:8000",
  },

  /**
   * Configuração do Intlayer Studio.
   */
  studio: {
    /**
     * Carrega os dicionários do Intlayer Studio durante o build.
     * Padrão: true
     */
    enabled: true,

    /**
     * URL do Intlayer Studio.
     * Padrão: "https://studio.intlayer.org"
     */
    url: "https://studio.intlayer.org",

    /**
     * URL da API do backend.
     * Padrão: "https://back.intlayer.org"
     */
    backendURL: "https://back.intlayer.org",

    /**
     * Qual lado vence quando um dicionário existe localmente e no Studio.
     * Padrão: "local_first"
     */
    dictionaryPriorityStrategy: "local_first",
  },

  /**
   * Configuração do Live Content.
   *
   * Atualize o conteúdo da sua aplicação em produção
   * sem reconstruí-la nem reimplantá-la.
   */
  liveContent: {
    /**
     * Indica se as atualizações de conteúdo em tempo de execução estão ativadas.
     * Padrão: false
     */
    enabled: true,
  },

  /**
   * Configuração de analytics.
   */
  analytics: {
    /**
     * Se a recolha de analytics está ativada (visualizações de página, exposições de conteúdo, eventos A/B).
     * Requer que `@intlayer/analytics` esteja instalado e que `auth.clientId` esteja definido para a atribuição.
     * Padrão: true
     */
    enabled: true,

    /**
     * Milissegundos entre os envios automáticos em lote para o backend.
     * Padrão: 20000
     */
    flushInterval: 20000,

    /**
     * Fração de sessões a registar, de 0 (nenhuma) a 1 (todas).
     * Padrão: 1
     */
    sampleRate: 1,
  },

  /**
   * Definições de tradução e geração assistida por IA.
   */
  ai: {
    /**
     * Provedor de IA a utilizar.
     * Opções: 'openai', 'anthropic', 'mistral', 'deepseek', 'gemini', 'ollama', 'openrouter', 'alibaba', 'fireworks', 'groq', 'huggingface', 'bedrock', 'googlevertex', 'togetherai', 'lmstudio', 'moonshotai'
     * Padrão: 'openai'
     */
    provider: "openai",

    /**
     * Modelo a utilizar do provedor selecionado.
     */
    model: "gpt-5.6-terra",

    /**
     * Chave da API do provedor.
     */
    apiKey: process.env.OPENAI_API_KEY,

    /**
     * Contexto global para guiar a IA na geração de traduções.
     */
    applicationContext: "Esta é uma aplicação de reserva de viagens.",

    /**
     * URL base para a API de IA.
     */
    baseURL: "http://localhost:3000",

    /**
     * Serialização de dados
     *
     * Opções:
     * - "json": Padrão, fiável; consome mais tokens.
     * - "toon": Menos tokens, menos consistente que JSON.
     *
     * Padrão: "json"
     */
    dataSerialization: "json",
  },

  /**
   * Configurações de build e otimização.
   */
  build: {
    /**
     * Modo de execução da build.
     * - "auto": Build automática durante a build da app.
     * - "manual": Requer um comando de build explícito.
     * Padrão: "auto"
     */
    mode: "auto",

    /**
     * Se deve monitorizar alterações e regenerar dicionários durante o desenvolvimento.
     * Padrão: true em desenvolvimento
     */
    watch: true,

    /**
     * Comando para formatar os arquivos de conteúdo que o Intlayer escreve.
     */
    formatCommand: 'npx prettier --write "{{file}}"',

    /**
     * Se deve otimizar o bundle final removendo dicionários não utilizados.
     * Padrão: true em produção
     */
    optimize: true,

    /**
     * Minifica os dicionários para reduzir o tamanho do bundle.
     * Padrão: false
     *
     * Nota:
     * - Esta opção será ignorada se `optimize` estiver desativada.
     * - Esta opção será ignorada se `editor.enabled` for true.
     */
    minify: true,

    /**
     * Purga as chaves não utilizadas nos dicionários.
     * Padrão: false
     *
     * Nota:
     * - Esta opção será ignorada se `optimize` estiver desativada.
     */
    purge: true,

    /**
     * Agrupar os chunks de dicionário por idioma de acordo com o limite de
     * code-splitting que os utiliza, para que uma página carregada de forma
     * preguiçosa obtenha seu conteúdo em uma única requisição.
     * Padrão: true
     *
     * Nota:
     * - Aplica-se apenas a dicionários que usam `importMode: 'dynamic'`.
     */
    chunkGrouping: true,

    /**
     * Carregar um dicionário junto com o chunk que o utiliza, em vez de buscá-lo
     * depois que esse chunk renderiza. Os leitores renderizam de forma síncrona em
     * vez de suspender, então navegar não exibe mais um piscar de carregamento.
     * Padrão: true
     *
     * Nota:
     * - Apenas o idioma resolvido é aguardado, portanto a página baixa somente o
     *   idioma que exibe.
     */
    dictionariesPreload: true,

    /**
     * Indica se a build deve verificar os tipos TypeScript.
     * Padrão: false
     */
    checkTypes: false,
  },

  /**
   * Configuração do Logger.
   */
  log: {
    /**
     * Nível de registo.
     * - "default": Registo padrão.
     * - "verbose": Registo de depuração detalhado.
     * - "disabled": Sem registo.
     * Padrão: "default"
     */
    mode: "default",

    /**
     * Prefixo para todas as mensagens de registo.
     * Padrão: "[intlayer]"
     */
    prefix: "[intlayer]",
  },

  /**
   * Configuração do Sistema (Casos de uso avançados)
   */
  system: {
    /**
     * Diretórios do código a otimizar e de onde extrair conteúdo.
     * Adicione as pastas de código fora do projeto, como um design system.
     * Padrão: ["."]
     */
    codeDir: ["src", "../../packages/design-system/src"],

    /**
     * Padrões excluídos da busca de conteúdo e da extração.
     * Defini-lo substitui a lista padrão.
     * Padrão: ["**/node_modules/**", "**/dist/**", "**/.next/**", …]
     */
    excludedPath: ["**/node_modules/**", "**/dist/**", "**/*.stories.*"],

    /**
     * Formatos dos pontos de entrada de dicionários gerados.
     * Padrão: ["esm", "cjs"]
     */
    outputFormat: ["esm", "cjs"],

    /**
     * Diretório para armazenar dicionários localizados.
     */
    dictionariesDir: ".intlayer/dictionary",

    /**
     * Diretório para a "module augmentation".
     */
    moduleAugmentationDir: ".intlayer/types",

    /**
     * Diretório para armazenar dicionários não fundidos.
     */
    unmergedDictionariesDir: ".intlayer/unmerged_dictionary",

    /**
     * Diretório para armazenar tipos de dicionário.
     */
    typesDir: ".intlayer/types",

    /**
     * Diretório onde os ficheiros principais da aplicação estão armazenados.
     */
    mainDir: ".intlayer/main",

    /**
     * Diretório onde os ficheiros de configuração estão armazenados.
     */
    configDir: ".intlayer/config",

    /**
     * Diretório onde os ficheiros de cache estão armazenados.
     */
    cacheDir: ".intlayer/cache",
  },

  /**
   * Configuração do Compilador (Casos de uso avançados)
   */
  compiler: {
    /**
     * Indica se o compilador deve estar ativado.
     *
     * - false: Desativar compilador.
     * - true: Ativar compilador.
     * - "build-only": Ignorar o compilador durante o desenvolvimento para acelerar o arranque.
     *
     * Padrão: false
     */
    enabled: true,

    /**
     * Se deve guardar as componentes após serem transformadas.
     *
     * - Se `true`, o compilador reescreverá o arquivo do componente no disco. Portanto, a transformação será permanente, e o compilador pulará a transformação para o próximo processo. Dessa forma, o compilador pode transformar o app, e então pode ser removido.
     *
     * - Se `false`, o compilador injetará a chamada da função `useIntlayer()` no código apenas na saída da build, e manterá a base de código original intacta. A transformação será feita apenas em memória.
     */
    saveComponents: false,
  },

  /**
   * Schemas Zod, por nome.
   * - Validam o conteúdo de um dicionário (seu campo `schema`).
   * - Definem as tabelas do Intlayer Database (veja `database`).
   */
  schemas: {
    "my-schema": z.object({
      title: z.string(),
    }),
    product: z.object({
      name: z.string(),
      price: z.number(),
    }),
  },

  /**
   * Intlayer Database: os schemas que viram tabelas e suas opções.
   */
  database: {
    tables: {
      product: { indexes: [["price"]], autoFill: true, publicRead: true },
    },
  },

  /**
   * Feature flags, por chave. Leia-as com `useFlag` ou `getFlag`.
   */
  flags: {
    "new-checkout": { type: "boolean", default: false },
    "cta-copy": { type: "string", values: ["default", "urgent"] },
  },

  /**
   * Experimentos sobre os flags: quem recebe qual valor,
   * e os dicionários e tabelas que seguem o flag.
   */
  experiments: {
    "cta-copy": {
      flag: "cta-copy",
      dictionaries: ["cta"],
      rules: [
        {
          kind: "experiment",
          arms: [{ value: "default" }, { value: "urgent" }],
        },
      ],
    },
  },
};

export default config;
```

## Referência de Configuração

As secções seguintes descrevem as várias definições de configuração disponíveis para o Intlayer.

### Configuração de Internacionalização

Define as definições relacionadas com a internacionalização, incluindo os idiomas disponíveis e o idioma padrão para a aplicação.

| Campo             | Descrição                                                                           | Tipo       | Padrão              | Exemplo              | Nota                                                                                                                                                                                                                                                                                                |
| ----------------- | ----------------------------------------------------------------------------------- | ---------- | ------------------- | -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `locales`         | A lista de idiomas suportados na aplicação.                                         | `string[]` | `[Locales.ENGLISH]` | `['en', 'fr', 'es']` |                                                                                                                                                                                                                                                                                                     |
| `requiredLocales` | A lista de idiomas obrigatórios na aplicação.                                       | `string[]` | `[]`                | `[]`                 | • Se vazio, todos os idiomas são obrigatórios no modo `strict`.<br/>• Certifique-se de que os idiomas obrigatórios também estão definidos no campo `locales`.                                                                                                                                       |
| `strictMode`      | Garante implementações robustas de conteúdos internacionalizados usando TypeScript. | `string`   | `'inclusive'`       |                      | • Se `"strict"`: a função `t` exige que cada idioma declarado esteja definido - lança um erro se faltar algum ou se não estiver declarado.<br/>• Se `"inclusive"`: avisa sobre idiomas em falta mas aceita idiomas existentes não declarados.<br/>• Se `"loose"`: aceita qualquer idioma existente. |
| `defaultLocale`   | O idioma padrão usado como fallback se o idioma solicitado não for encontrado.      | `string`   | `Locales.ENGLISH`   | `'en'`               | Usado para determinar o idioma quando nenhum é especificado no URL, cookie ou cabeçalho.                                                                                                                                                                                                            |

### Configuração de autenticação

Define as credenciais que conectam o projeto à plataforma Intlayer (Studio, Live Content, Intlayer Database, feature flags, analytics) e a URL da aplicação.

| Campo            | Descrição                                                                                                                                                           | Tipo                              | Padrão      | Exemplo                                                                                         | Nota                                                                                                                                                |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ----------- | ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `clientId`       | Permite que pacotes intlayer se autentiquem com o backend usando oAuth2. Para obter um token de acesso, vá [Intlayer Studio](https://studio.intlayer.org/projects). | `string` &#124; <br/> `undefined` | `undefined` |                                                                                                 | Para ser mantido secreto; armazenar em variáveis de ambiente.                                                                                       |
| `clientSecret`   | Permite que pacotes intlayer se autentiquem com o backend usando oAuth2. Para obter um token de acesso, vá [Intlayer Studio](https://studio.intlayer.org/projects). | `string` &#124; <br/> `undefined` | `undefined` |                                                                                                 | Para ser mantido secreto; armazenar em variáveis de ambiente.                                                                                       |
| `applicationURL` | O URL da aplicação.                                                                                                                                                 | `string`                          | `undefined` | `'http://localhost:3000'` <br/> `'https://example.com'` <br/> `process.env.INTLAYER_EDITOR_URL` | • Usado para restringir a origem do editor por razões de segurança.<br/>• Se definido para `'*'`, o editor é acessível a partir de qualquer origem. |

### Configuração do Editor

Define as definições para o editor visual integrado, incluindo a porta do servidor e o estado de ativação.

| Campo     | Descrição                                     | Tipo      | Padrão                    | Exemplo                                                                                         | Nota                                                                                                                                                                                                                                  |
| --------- | --------------------------------------------- | --------- | ------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled` | Se a aplicação interage com o editor visual.  | `boolean` | `false`                   | `process.env.NODE_ENV !== 'production'`                                                         | • Se `false`, o editor não pode interagir com a aplicação.<br/>• Desativar para ambientes específicos aumenta a segurança.                                                                                                            |
| `port`    | A porta usada pelo servidor do editor visual. | `number`  | `8000`                    |                                                                                                 |                                                                                                                                                                                                                                       |
| `url`     | O URL do servidor do editor.                  | `string`  | `'http://localhost:8000'` | `'http://localhost:3000'` <br/> `'https://example.com'` <br/> `process.env.INTLAYER_EDITOR_URL` | • Usado para restringir as origens que podem interagir com a aplicação.<br/>• Se definido para `'*'`, acessível de qualquer origem.<br/>• Deve ser definido se a porta for alterada ou se o editor for alojado num domínio diferente. |

### Configuração do Studio

Define onde o Intlayer Studio é executado e como os seus dicionários são combinados com os locais.

| Campo                        | Descrição                                                                               | Tipo      | Padrão                          | Exemplo                         | Nota                                                                                                                              |
| ---------------------------- | --------------------------------------------------------------------------------------- | --------- | ------------------------------- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`                    | Carrega os dicionários do Studio durante o build.                                       | `boolean` | `true`                          | `false`                         | Requer `auth.clientId` e `auth.clientSecret`.                                                                                     |
| `url`                        | O URL do Intlayer Studio.                                                               | `string`  | `'https://studio.intlayer.org'` | `'https://studio.intlayer.org'` |                                                                                                                                   |
| `backendURL`                 | O URL do servidor backend.                                                              | `string`  | `https://back.intlayer.org`     | `http://localhost:4000`         |                                                                                                                                   |
| `dictionaryPriorityStrategy` | Estratégia para priorizar dicionários quando tanto locais como remotos estão presentes. | `string`  | `'local_first'`                 | `'distant_first'`               | • `'distant_first'`: dá prioridade aos remotos sobre os locais.<br/>• `'local_first'`: dá prioridade aos locais sobre os remotos. |

### Configuração do Live Content

O Live Content atualiza o conteúdo de uma aplicação em execução, também em produção, sem reconstruí-la nem reimplantá-la. As edições feitas no Intlayer Studio ou no editor visual chegam às páginas abertas. Veja [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/live-sync.md).

| Campo     | Descrição                                                                                     | Tipo      | Padrão                         | Exemplo                   | Nota                                                                                                                                                  |
| --------- | --------------------------------------------------------------------------------------------- | --------- | ------------------------------ | ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled` | Atualiza as páginas abertas quando o conteúdo muda no Studio, no editor visual ou no backend. | `boolean` | `false`                        | `true`                    | • Um build sem Live Content remove seu código do bundle.<br/>• As páginas leem o conteúdo de `intlayer live`: hospede-o perto da aplicação.           |
| `port`    | A porta em que `intlayer live` escuta quando iniciado sem portas (sem proxy).                 | `number`  | porta de `url`, senão `4000`   | `4000`                    |                                                                                                                                                       |
| `url`     | Origin de `intlayer live`, sem caminho. As rotas live ficam sempre em `/_intlayer`.           | `string`  | `undefined` (origin da página) | `'http://localhost:4000'` | • Deixe sem definir com o modo proxy (`intlayer live 3000:4143`).<br/>• Defina quando `intlayer live` roda em sua própria porta, e para React Native. |

### Configuração de Analytics

Define as definições relacionadas com os analytics do Intlayer: a recolha do conteúdo que é efetivamente mostrado aos utilizadores (visualizações de página, exposições de conteúdo) e o suporte a testes A/B de conteúdo.

Os analytics são de exclusão (opt-out): estão ativados por predefinição e começam a recolher assim que o pacote [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/analytics.md) estiver instalado **e** uma chave de projeto (`auth.clientId`) estiver configurada para a atribuição. Defina `analytics.enabled` como `false`, ou não instale o pacote, e toda a integração de analytics é eliminada do bundle da sua aplicação (dead-code elimination).

- [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/analytics.md)

| Campo           | Descrição                                                                                    | Tipo      | Padrão  | Exemplo | Nota                                                                                                                                                                                            |
| --------------- | -------------------------------------------------------------------------------------------- | --------- | ------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`       | Ativa a recolha de analytics (visualizações de página, exposições de conteúdo, eventos A/B). | `boolean` | `true`  | `false` | Requer que `@intlayer/analytics` esteja instalado e que `auth.clientId` esteja definido para a atribuição; caso contrário, os analytics permanecem desativados mesmo que `enabled` seja `true`. |
| `flushInterval` | Milissegundos entre os envios automáticos em lote para o backend.                            | `number`  | `20000` | `10000` |                                                                                                                                                                                                 |
| `sampleRate`    | Fração de sessões a registar, de `0` (nenhuma) a `1` (todas).                                | `number`  | `1`     | `0.5`   | A amostragem é determinística por sessão, pelo que uma sessão registada reporta todos os seus eventos (sem funis parciais).                                                                     |

### Configuração de Roteamento

Definições que controlam o comportamento do roteamento, incluindo estrutura de URL, armazenamento de idiomas e gestão de middleware.

| Campo         | Descrição                                                                                                                                                                                                               | Tipo                                                                                                                                                                                                         | Padrão                 | Exemplo                                                                                                                                                                                     | Nota                                                                                                                                                                                                                                                                                                                                                                                                              |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mode`        | Modo de roteamento de URL para a gestão de idiomas.                                                                                                                                                                     | `'prefix-no-default'` &#124; <br/> `'prefix-all'` &#124; <br/> `'no-prefix'` &#124; <br/> `'search-params'`                                                                                                  | `'prefix-no-default'`  | `'prefix-no-default'`: `/dashboard` (en) ou `/fr/dashboard` (fr). `'prefix-all'`: `/en/dashboard`. `'no-prefix'`: idioma gerido por outros meios. `'search-params'`: `/dashboard?locale=fr` | Não afeta a gestão de cookies ou armazenamento de idiomas.                                                                                                                                                                                                                                                                                                                                                        |
| `enableProxy` | Ativa o proxy de roteamento de locales do Intlayer (middleware).                                                                                                                                                        | `boolean` &#124; <br/> `undefined`                                                                                                                                                                           | `undefined` (auto)     | `true`                                                                                                                                                                                      | • Não definido (auto): os servidores de dev e preview ignoram o locale armazenado em cookies/cabeçalhos como fonte de redirecionamento; prefixos, persistência e deteção `Accept-Language` continuam a aplicar-se. Em produção age como `true`.<br/>• `true`: comportamento completo em todo o lado.<br/>• `false`: sem roteamento de locales. No Next.js, o middleware `intlayerProxy` passa a ser transparente. |
| `storage`     | Configuração para o armazenamento do idioma no cliente.                                                                                                                                                                 | `false` &#124; <br/> `'cookie'` &#124; <br/> `'localStorage'` &#124; <br/> `'sessionStorage'` &#124; <br/> `'header'` &#124; <br/> `CookiesAttributes` &#124; <br/> `StorageAttributes` &#124; <br/> `Array` | `['cookie', 'header']` | `'localStorage'` <br/> `[{ type: 'cookie', name: 'custom-locale', secure: true }]`                                                                                                          | Veja a tabela de Opções de Armazenamento abaixo.                                                                                                                                                                                                                                                                                                                                                                  |
| `basePath`    | O caminho base para os URLs da aplicação.                                                                                                                                                                               | `string`                                                                                                                                                                                                     | `''`                   | `'/my-app'`                                                                                                                                                                                 | Se a app está em `https://example.com/my-app`, basePath é `'/my-app'` e os URLs tornam-se `https://example.com/my-app/en`.                                                                                                                                                                                                                                                                                        |
| `rewrite`     | Regras de reescrita de URL personalizadas que anulam o modo de roteamento padrão para caminhos específicos. Suporta parâmetros dinâmicos `[param]`.                                                                     | `Record<string, StrictModeLocaleMap<string>>`                                                                                                                                                                | `undefined`            | Veja o exemplo abaixo                                                                                                                                                                       | • Regras de reescrita têm precedência sobre `mode`.<br/>• Funciona com Next.js e Vite.<br/>• `getLocalizedUrl()` aplica as regras correspondentes automaticamente.<br/>• Veja [Reescritas de URL Personalizadas](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/custom_url_rewrites.md).                                                                                                           |
| `domains`     | Mapeia idiomas para nomes de host de domínio para roteamento baseado em domínio. Quando definido, as URLs para um idioma usam esse domínio como base (URL absoluta) e nenhum prefixo de idioma é adicionado ao caminho. | `Partial<Record<Locale, string>>`                                                                                                                                                                            | `undefined`            | `{ zh: 'intlayer.zh', fr: 'intlayer.org' }`                                                                                                                                                 | • O protocolo padrão é `https://` quando não incluído no nome do host.<br/>• O próprio domínio identifica o idioma, portanto nenhum prefixo `/zh/` é adicionado.<br/>• `getLocalizedUrl('/', 'zh')` retorna `https://intlayer.zh/`.                                                                                                                                                                               |

**Exemplo de `rewrite`**:

```typescript
routing: {
  mode: "prefix-no-default", // Estratégia de fallback
  rewrite: nextjsRewrite({
    "/about": {
      en: "/about",
      fr: "/a-propos",
    },
    "/product/[slug]": {
      en: "/product/[slug]",
      fr: "/produit/[slug]",
    },
    "/blog/[category]/[id]": {
      en: "/blog/[category]/[id]",
      fr: "/journal/[category]/[id]",
    },
  }),
}
```

#### Opções de Armazenamento

| Valor              | Nota                                                                                                                                                                                                             | Descrição                                                                     |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `'cookie'`         | • Para conformidade com o RGPD, assegure-se do consentimento adequado do utilizador.<br/>• Personalizável via `CookiesAttributes` (`{ type: 'cookie', name: 'custom-locale', secure: true, httpOnly: false }`).  | Armazena o idioma em cookies - acessível tanto no cliente como no servidor.   |
| `'localStorage'`   | • Sem expiração a menos que seja explicitamente limpo.<br/>• O proxy do Intlayer não consegue aceder a isto.<br/>• Personalizzabile via `StorageAttributes` (`{ type: 'localStorage', name: 'custom-locale' }`). | Armazena o idioma no browser sem expiração - apenas lado do cliente.          |
| `'sessionStorage'` | • Limpo quando o separador/janela é fechado.<br/>• O proxy do Intlayer não consegue aceder a isto.<br/>• Personalizzabile via `StorageAttributes` (`{ type: 'sessionStorage', name: 'custom-locale' }`).         | Armazena o idioma pela duração da sessão da página - apenas lado do cliente.  |
| `'header'`         | • Útil para chamadas de API.<br/>• Lado do cliente não consegue aceder.<br/>• Personalizzabile via `StorageAttributes` (`{ type: 'header', name: 'custom-locale' }`).                                            | Armazena ou transmite o idioma via cabeçalhos HTTP - apenas lado do servidor. |

#### Atributos de Cookies

Ao usar armazenamento por cookies, pode configurar atributos adicionais:

| Campo      | Descrição                                                                                                                         | Tipo                                                  |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| `name`     | Nome do cookie. Padrão: `'INTLAYER_LOCALE'`                                                                                       | `string`                                              |
| `domain`   | Domínio do cookie. Padrão: `undefined`                                                                                            | `string`                                              |
| `path`     | Caminho do cookie. Padrão: `undefined`                                                                                            | `string`                                              |
| `secure`   | Requer HTTPS. Padrão: `undefined`                                                                                                 | `boolean`                                             |
| `httpOnly` | Flag HTTP-only. Padrão: `undefined`                                                                                               | `boolean`                                             |
| `sameSite` | Política SameSite.                                                                                                                | `'strict'` &#124; <br/> `'lax'` &#124; <br/> `'none'` |
| `expires`  | Um número representa dias desde a criação; uma data (ou string de data ISO) é uma data de expiração absoluta. Padrão: `undefined` | `Date` &#124; <br/> `number` &#124; <br/> `string`    |
| `maxAge`   | Tempo de vida em segundos a partir da criação. Tem precedência sobre `expires`. Padrão: `undefined`                               | `number`                                              |

#### Atributos de Armazenamento Local

Ao usar localStorage ou sessionStorage:

| Campo  | Descrição                                                   | Tipo                                             |
| ------ | ----------------------------------------------------------- | ------------------------------------------------ |
| `type` | Tipo de armazenamento.                                      | `'localStorage'` &#124; <br/> `'sessionStorage'` |
| `name` | Nome da chave de armazenamento. Padrão: `'INTLAYER_LOCALE'` | `string`                                         |

#### Exemplos de Configuração

Aqui estão alguns exemplos de configuração comuns para a nova estrutura de roteamento v7:

**Configuração Básica (Padrão)**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
    storage: "localStorage",
    basePath: "",
  },
};

export default config;
```

**Configuração em Conformidade com o RGPD**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
    storage: [
      {
        type: "localStorage",
        name: "user-locale",
      },
      {
        type: "cookie",
        name: "user-locale",
        secure: true,
        sameSite: "strict",
        httpOnly: false,
      },
    ],
    basePath: "",
  },
};

export default config;
```

**Modo de Parâmetros de Pesquisa**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "search-params",
    storage: "localStorage",
    basePath: "",
  },
};

export default config;
```

**Modo Sem Prefixo com Armazenamento Personalizado**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "no-prefix",
    storage: {
      type: "sessionStorage",
      name: "app-locale",
    },
    basePath: "/my-app",
  },
};

export default config;
```

**Reescrita de URL Personalizada com Caminhos Dinâmicos**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { nextjsRewrite } from "intlayer/routing";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default", // Fallback para caminhos não reescritos
    storage: "cookie",
    rewrite: nextjsRewrite({
      "/about": {
        en: "/about",
        fr: "/a-propos",
      },
      "/product/[slug]": {
        en: "/product/[slug]",
        fr: "/produit/[slug]",
      },
      "/blog/[category]/[id]": {
        en: "/blog/[category]/[id]",
        fr: "/journal/[category]/[id]",
      },
    }),
  },
};

export default config;
```

### Configuração de Conteúdo

`content` lista as regras de conteúdo: onde ficam seus arquivos `.content` e arquivos de mensagens, onde o compilador escreve o conteúdo extraído e para onde vão as traduções por IA. Sem ele, todos os arquivos `.content.*` do projeto são lidos.

```ts
content: [
  { code: "src/**/*.tsx", content: ({ fileName }) => `./${fileName}.content.ts` },
  { format: "next-intl" },
],
```

Veja as [regras de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md) para todos os campos, as variáveis de caminho, os formatos e receitas.

### Configuração do Sistema

Caminhos que o Intlayer lê e grava. Defina `codeDir` quando parte do seu código estiver fora do projeto e `excludedPath` para excluir pastas; os demais campos são internos e raramente alterados.

| Campo                     | Descrição                                                                                      | Tipo                     | Padrão                                                                                                                                                                                                                       | Exemplo                                    | Nota                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ------------------------- | ---------------------------------------------------------------------------------------------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `baseDir`                 | O diretório base para o projeto.                                                               | `string`                 | `process.cwd()`                                                                                                                                                                                                              | `'/path/to/project'`                       | Usado para resolver todos os diretórios relacionados ao Intlayer.                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `dictionariesDir`         | O caminho do diretório para armazenar dicionários de localização.                              | `string`                 | `'.intlayer/dictionary'`                                                                                                                                                                                                     |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `moduleAugmentationDir`   | Diretório para aumento de módulo, permitindo melhores sugestões de IDE e verificação de tipos. | `string`                 | `'.intlayer/types'`                                                                                                                                                                                                          | `'intlayer-types'`                         | Certifique-se de incluir isso em `tsconfig.json`.                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `unmergedDictionariesDir` | O diretório para armazenar dicionários não mesclados.                                          | `string`                 | `'.intlayer/unmerged_dictionary'`                                                                                                                                                                                            |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `typesDir`                | O diretório para armazenar tipos de dicionário.                                                | `string`                 | `'.intlayer/types'`                                                                                                                                                                                                          |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `mainDir`                 | O diretório onde os arquivos principais da aplicação são armazenados.                          | `string`                 | `'.intlayer/main'`                                                                                                                                                                                                           |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `configDir`               | O diretório onde os arquivos de configuração são armazenados.                                  | `string`                 | `'.intlayer/config'`                                                                                                                                                                                                         |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `cacheDir`                | O diretório onde os arquivos de cache são armazenados.                                         | `string`                 | `'.intlayer/cache'`                                                                                                                                                                                                          |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `remoteDictionariesDir`   | O diretório onde ficam os dicionários carregados do Studio.                                    | `string`                 | `'.intlayer/remote_dictionary'`                                                                                                                                                                                              |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `dynamicDictionariesDir`  | O diretório dos dicionários por locale de `importMode: 'dynamic'`.                             | `string`                 | `'.intlayer/dynamic_dictionary'`                                                                                                                                                                                             |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `fetchDictionariesDir`    | O diretório dos dicionários de `importMode: 'fetch'`.                                          | `string`                 | `'.intlayer/fetch_dictionary'`                                                                                                                                                                                               |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `tempDir`                 | O diretório dos arquivos temporários.                                                          | `string`                 | `'.intlayer/tmp'`                                                                                                                                                                                                            |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `flagsDir`                | O diretório dos valores atuais dos feature flags (`flags.json`).                               | `string`                 | `'.intlayer/flag'`                                                                                                                                                                                                           |                                            | Mantido por um build limpo: `flags.json` é editável.                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `codeDir`                 | Diretórios do código a otimizar e de onde extrair conteúdo.                                    | `string[]`               | `['.']`                                                                                                                                                                                                                      | `['src', '../../ui-library']`              | • Adicione as pastas de código fora do projeto, como um design system.<br/>• Quais componentes são extraídos, e onde, é definido pelo `code` das regras de conteúdo.                                                                                                                                                                                                                                                                                                                   |
| `excludedPath`            | Padrões glob excluídos da procura de conteúdo e da análise do código.                          | `string[]`               | `['**/node_modules/**', '**/dist/**', '**/build/**', '**/out/**', '**/.intlayer/**', '**/.next/**', '**/.nuxt/**', '**/.output/**', '**/.svelte-kit/**', '**/.angular/**', '**/.astro/**', …, '**/*.test.*', '**/*.spec.*']` | `['**/node_modules/**', '**/*.stories.*']` | • Os arquivos correspondentes não são lidos como conteúdo, e o compilador, o `intlayer extract` e a extensão do VS Code não extraem conteúdo deles.<br/>• Como em um `.gitignore`, um nome (`generated`) ou `**/generated/**` se aplica em qualquer profundidade, e um caminho (`src/legacy/**`) a partir da raiz do projeto.<br/>• Uma pasta indicada por uma regra de conteúdo ou por `codeDir` é lida mesmo dentro de uma pasta excluída.<br/>• Defini-lo substitui a lista padrão. |
| `outputFormat`            | Formatos dos pontos de entrada de dicionários gerados.                                         | `('esm' &#124; 'cjs')[]` | `['esm', 'cjs']`                                                                                                                                                                                                             | `['esm']`                                  | Mantenha só o formato que seu bundler lê para gravar menos arquivos.                                                                                                                                                                                                                                                                                                                                                                                                                   |

### Configuração do Dicionário

Configurações que controlam as operações dos dicionários e a geração de conteúdo. Os destinos das traduções por IA são definidos pelo campo `fill` das [regras de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md).

Esta configuração de dicionário serve dois propósitos principais:

1. **Valores Padrão**: Defina valores padrão ao criar arquivos de declaração de conteúdo
2. **Comportamento de Fallback**: Forneça valores de fallback quando campos específicos não forem definidos, permitindo que você defina o comportamento da operação de dicionário globalmente

Para mais informações sobre os arquivos de declaração de conteúdo e como os valores de configuração são aplicados, consulte a [Documentação de Arquivos de Conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/content_file.md).

- [Documentação de Arquivos de Conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/content_file.md)

| Campo                       | Descrição                                                                                                                                              | Tipo                                                                                                     | Padrão       | Exemplo                  | Nota                                                                                                                                                                                                                                                                                                                                                                                                                               |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- | ------------ | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `description`               | Ajuda o editor e o Studio a compreender o propósito do dicionário. Também usado como contexto para a geração de traduções assistida por IA.            | `string`                                                                                                 | `undefined`  | `'User profile section'` |                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `locale`                    | Transforma o dicionário num formato por idioma. Cada campo declarado torna-se um nó de tradução. Se ausente, o dicionário é tratado como multi-idioma. | `LocalesValues`                                                                                          | `undefined`  | `'en'`                   | Use isto quando o dicionário for específico de um único idioma em vez de conter traduções para vários.                                                                                                                                                                                                                                                                                                                             |
| `contentAutoTransformation` | Transforma automaticamente as strings de conteúdo em nós tipados (markdown, HTML ou inserção).                                                         | `boolean` &#124; <br/> `{ markdown?: boolean; html?: boolean; insertion?: boolean }`                     | `false`      | `true`                   | • Markdown : `### Title` → `md('### Title')`.<br/>• HTML : `<div>Title</div>` → `html('<div>Title</div>')`.<br/>• Inserção : `Olá {{name}}` → `insert('Olá {{name}}')`.                                                                                                                                                                                                                                                            |
| `location`                  | Indica onde os ficheiros do dicionário estão armazenados e como são sincronizados com o Studio.                                                        | `'local'` &#124; <br/> `'remote'` &#124; <br/> `'hybrid'` &#124; <br/> `'plugin'` &#124; <br/> `string`  | `'hybrid'`   | `'local'`                | • `'local'`: gerido apenas localmente.<br/>• `'remote'`: gerido apenas remotamente (Studio).<br/>• `'hybrid'`: gerido local e remotamente.<br/>• `'plugin'` ou string personalizada: gerido por um plugin ou fonte personalizada.                                                                                                                                                                                                  |
| `importMode`                | Controla como os dicionários são importados.                                                                                                           | `'static'` &#124; <br/> `'dynamic'` &#124; <br/> `'fetch'`                                               | `'static'`   | `'dynamic'`              | • `'static'`: importado estaticamente.<br/>• `'dynamic'`: importado dinamicamente usando Suspense.<br/>• `'fetch'`: obtido em tempo de execução a partir do Live Content; recorre a `'dynamic'` em caso de falha.<br/>• Requer plugins `@intlayer/babel` e `@intlayer/swc`.<br/>• Chaves devem ser declaradas estaticamente.<br/>• Ignorado se `optimize` estiver desativado.<br/>• Não afeta `getIntlayer`, `getDictionary`, etc. |
| `format`                    | O formato de mensagem padrão para todos os dicionários no projeto.                                                                                     | `'intlayer'` &#124; <br/> `'icu'` &#124; <br/> `'i18next'` &#124; <br/> `'vue-i18n'` &#124; <br/> `'po'` | `'intlayer'` | `'icu'`                  | • `'intlayer'`: Formato nativo intlayer.<br/>• `'icu'`: Formato de mensagem ICU.<br/>• `'i18next'`: Formato i18next.<br/>• `'vue-i18n'`: Formato Vue I18n.<br/>• `'po'`: Formato GNU Gettext PO.                                                                                                                                                                                                                                   |
| `priority`                  | Prioridade do dicionário. Valores mais altos vencem valores mais baixos na resolução de conflitos entre dicionários.                                   | `number`                                                                                                 | `undefined`  | `1`                      |                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `title`                     | Ajuda a identificar o dicionário no editor e Studio.                                                                                                   | `string`                                                                                                 | `undefined`  | `'User Profile'`         |                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `tags`                      | Categoriza dicionários e fornece contexto ou instruções para o editor e IA.                                                                            | `string[]`                                                                                               | `undefined`  | `['user', 'profile']`    |                                                                                                                                                                                                                                                                                                                                                                                                                                    |

### Configuração do Logger

Definições para personalizar a saída de logs do Intlayer.

| Campo    | Descrição                               | Tipo                                                           | Padrão          | Exemplo            | Nota                                                                                                         |
| -------- | --------------------------------------- | -------------------------------------------------------------- | --------------- | ------------------ | ------------------------------------------------------------------------------------------------------------ |
| `mode`   | Indica o modo do logger.                | `'default'` &#124; <br/> `'verbose'` &#124; <br/> `'disabled'` | `'default'`     | `'verbose'`        | • `'verbose'`: regista mais informações para depuração.<br/>• `'disabled'`: desativa o logger completamente. |
| `prefix` | O prefixo para as mensagens de registo. | `string`                                                       | `'[intlayer] '` | `'[meu prefixo] '` |                                                                                                              |

### Configuração de IA

Configurações que controlam as funcionalidades de IA do Intlayer, incluindo provedor, modelo e chave de API.

Esta configuração é opcional se estiver registado no [Intlayer Studio](https://studio.intlayer.org/projects) com uma chave de acesso. O Intlayer gerirá automaticamente a solução de IA mais eficiente e económica para as suas necessidades. O uso das opções padrão garante uma melhor manutenibilidade a longo prazo, uma vez que o Intlayer é continuamente atualizado para utilizar os modelos mais relevantes.

Se preferir utilizar a sua própria chave de API ou um modelo específico, pode definir a sua configuração de IA personalizada.
Esta configuração de IA será utilizada globalmente no seu ambiente Intlayer. Os comandos da CLI utilizarão estas definições por defeito para comandos como `fill`, assim como o SDK, o Visual Editor e o Studio. Pode substituir estes valores predefinidos para casos de uso específicos através de parâmetros de comando.

O Intlayer suporta múltiplos provedores de IA para máxima flexibilidade. Os provedores atualmente suportados são:

- **OpenAI** (Padrão)
- **Anthropic Claude**
- **Mistral AI**
- **DeepSeek**
- **Google Gemini**
- **Google AI Studio**
- **Google Vertex**
- **Meta Llama**
- **Ollama**
- **OpenRouter**
- **Alibaba Cloud**
- **Fireworks**
- **Hugging Face**
- **Groq**
- **Amazon Bedrock**
- **Together.ai**
- **LM Studio**

| Campo                | Descrição                                                                                                                             | Tipo                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Padrão      | Exemplo                                                       | Nota                                                                                                                                                                                                  |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `provider`           | O provedor a utilizar para as funcionalidades de IA do Intlayer.                                                                      | `'openai'` &#124; <br/> `'anthropic'` &#124; <br/> `'mistral'` &#124; <br/> `'deepseek'` &#124; <br/> `'gemini'` &#124; <br/> `'ollama'` &#124; <br/> `'openrouter'` &#124; <br/> `'alibaba'` &#124; <br/> `'fireworks'` &#124; <br/> `'groq'` &#124; <br/> `'huggingface'` &#124; <br/> `'bedrock'` &#124; <br/> `'googleaistudio'` &#124; <br/> `'googlevertex'` &#124; <br/> `'togetherai'` &#124; <br/> `'lmstudio'` &#124; <br/> `'moonshotai'` | `undefined` | `'anthropic'`                                                 | Diferentes provedores requerem diferentes chaves de API e têm preços diferentes.                                                                                                                      |
| `model`              | O modelo a utilizar para as funcionalidades de IA.                                                                                    | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Nenhum      | `'gpt-5.6-terra'`                                             | O modelo específico varia de acordo com o provedor.                                                                                                                                                   |
| `temperature`        | Controla a aleatoriedade das respostas da IA.                                                                                         | `number`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Nenhum      | `0.1`                                                         | Temperatura mais alta = mais criativo e menos previsível.                                                                                                                                             |
| `apiKey`             | A sua chave de API para o provedor selecionado.                                                                                       | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Nenhum      | `process.env.OPENAI_API_KEY`                                  | Para ser mantido secreto; armazenar em variáveis de ambiente.                                                                                                                                         |
| `applicationContext` | Contexto adicional sobre a sua aplicação para ajudar a IA a gerar traduções mais precisas (domínio, público-alvo, tom, terminologia). | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Nenhum      | `'O meu contexto de aplicação'`                               | Pode ser usado para adicionar regras (ex: `"Não deves transformar os URLs"`).                                                                                                                         |
| `baseURL`            | O URL base para a API de IA.                                                                                                          | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Nenhum      | `'https://api.openai.com/v1'` <br/> `'http://localhost:5000'` | Pode apontar para um endpoint de API de IA local ou personalizado.                                                                                                                                    |
| `dataSerialization`  | Formato de serialização de dados para as funcionalidades de IA.                                                                       | `'json'` &#124; <br/> `'toon'`                                                                                                                                                                                                                                                                                                                                                                                                                       | `undefined` | `'toon'`                                                      | • `'json'`: padrão, fiável; consome mais tokens.<br/>• `'toon'`: menos tokens, menos consistente.<br/>• Parâmetros adicionais são passados para o modelo como contexto (esforço de raciocínio, etc.). |

### Configuração de Build

Parâmetros que controlam como o Intlayer otimiza e compila a internacionalização da sua aplicação.

As opções de build aplicam-se aos plugins `@intlayer/babel` e `@intlayer/swc`.

> No modo de desenvolvimento, o Intlayer utiliza importações estáticas para os dicionários para simplificar a experiência de desenvolvimento.

> Durante a otimização, o Intlayer substituirá as chamadas aos dicionários para otimizar o chunking, de forma a que o bundle final importe apenas os dicionários efetivamente utilizados.

| Campo                 | Descrição                                                                                                                          | Tipo                             | Padrão                                                                                                                                                                            | Exemplo                                                                                                                                                                                                                                                | Nota                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mode`                | Controla o modo de build.                                                                                                          | `'auto'` &#124; <br/> `'manual'` | `'auto'`                                                                                                                                                                          | `'manual'`                                                                                                                                                                                                                                             | • `'auto'`: build acionada automaticamente durante a build da app.<br/>• `'manual'`: executada apenas quando o comando de build é explicitamente chamado.<br/>• Pode ser usado para desativar builds de dicionários (ex: para evitar a execução em ambientes Node.js).                                                                                                                                                                                                                                                                                                                            |
| `optimize`            | Controla se a build deve ser otimizada.                                                                                            | `boolean`                        | `undefined`                                                                                                                                                                       | `process.env.NODE_ENV === 'production'`                                                                                                                                                                                                                | • Se não definido, a otimização é acionada na build da framework (Vite/Next.js).<br/>• `true` força a otimização mesmo no modo dev.<br/>• `false` desativa-a.<br/>• Se ativo, substitui chamadas a dicionários para otimizar o chunking.<br/>• Requer plugins `@intlayer/babel` e `@intlayer/swc`.                                                                                                                                                                                                                                                                                                |
| `minify`              | Minifica os dicionários para reduzir o tamanho do bundle.                                                                          | `boolean`                        | `false`                                                                                                                                                                           |                                                                                                                                                                                                                                                        | • Indica se o bundle deve ser minificado.<br/>• Padrão: `true` em produção.<br/>• Esta opção será ignorada se `optimize` estiver desativada.<br/>• Esta opção será ignorada se `editor.enabled` for true.                                                                                                                                                                                                                                                                                                                                                                                         |
| `purge`               | Purga as chaves não utilizadas nos dicionários.                                                                                    | `boolean`                        | `false`                                                                                                                                                                           |                                                                                                                                                                                                                                                        | • Indica se o bundle deve ser limpo.<br/>• Padrão: `true` em produção.<br/>• Esta opção será ignorada se `optimize` estiver desativada.                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `cache`               | Mantém o cache de build em disco (`.intlayer/cache`) entre execuções.                                                              | `boolean`                        | `true`                                                                                                                                                                            | `false`                                                                                                                                                                                                                                                |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `checkTypes`          | Indica se a build deve verificar os tipos TypeScript e registar erros.                                                             | `boolean`                        | `false`                                                                                                                                                                           |                                                                                                                                                                                                                                                        | Pode tornar o processo de build mais lento.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `chunkGrouping`       | Indica se os chunks de dicionário por idioma devem ser agrupados de acordo com o limite de code-splitting que os utiliza.          | `boolean`                        | `true`                                                                                                                                                                            |                                                                                                                                                                                                                                                        | • Sem agrupamento, uma página composta por muitos componentes emite uma requisição por dicionário.<br/>• Dicionários alcançados a partir de vários limites vão para um chunk compartilhado, então nenhuma página entrega o conteúdo de outra.<br/>• Aplica-se apenas a dicionários que usam `importMode: 'dynamic'`.<br/>• Aplica-se apenas à build do cliente, e somente ao empacotar (não em desenvolvimento).                                                                                                                                                                                  |
| `dictionariesPreload` | Indica se um dicionário deve ser carregado junto com o chunk que o utiliza, em vez de ser buscado depois que esse chunk renderiza. | `boolean`                        | `true`                                                                                                                                                                            |                                                                                                                                                                                                                                                        | • O ponto de entrada gerado aguarda o idioma de navegação no nível superior, então uma rota carregada de forma preguiçosa não é considerada carregada até que seu conteúdo esteja disponível.<br/>• Os leitores renderizam de forma síncrona em vez de suspender, então navegar não exibe mais um piscar de carregamento.<br/>• Apenas o idioma resolvido é aguardado, portanto a página baixa somente o idioma que exibe.<br/>• Aplica-se apenas a dicionários que usam `importMode: 'dynamic'`, na build do cliente.<br/>• Requer um empacotador com suporte a top-level await (Vite, esbuild). |
| `traversePattern`     | Padrões que definem quais ficheiros percorrer durante a otimização.                                                                | `string[]`                       | `['**/*.{tsx,ts,js,mjs,cjs,jsx,vue,svelte,svte}', '!**/node_modules/**', '!**/dist/**', '!**/.intlayer/**', '!**/*.config.*', '!**/*.test.*', '!**/*.spec.*', '!**/*.stories.*']` | `['src/**/*.{ts,tsx}', '../ui-library/**/*.{ts,tsx}', '!**/node_modules/**']`                                                                                                                                                                          | • Limite a otimização a ficheiros relevantes para melhorar o desempenho da build.<br/>• Ignorado se `optimize` estiver desativado.<br/>• Utiliza padrões glob.                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `watch`               | Indica se o Intlayer deve monitorizar alterações nos ficheiros de declaração de conteúdo para regenerar dicionários.               | `boolean`                        | `true`                                                                                                                                                                            |                                                                                                                                                                                                                                                        |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `formatCommand`       | Comando para formatar ficheiros de conteúdo quando o Intlayer os escreve localmente.                                               | `string`                         | `undefined`                                                                                                                                                                       | `'npx oxfmt "{{file}}"'` (oxfmt), `'vp fmt "{{file}}"'` (Vite+), `'npx prettier --write "{{file}}" --log-level silent'` (Prettier), `'npx biome format "{{file}}" --write --log-level none'` (Biome), `'npx eslint --fix "{{file}}" --quiet'` (ESLint) | • `{{file}}` é substituído pelo caminho do ficheiro.<br/>• Se não definido, o Intlayer deteta automaticamente (testa prettier, biome, eslint).                                                                                                                                                                                                                                                                                                                                                                                                                                                    |

### Configuração do Compilador

Configurações que controlam o compilador do Intlayer, que extrai dicionários diretamente das suas componentes.
Onde o conteúdo extraído é escrito é definido pelas [regras de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md) (`code` e `content`), e a chave do dicionário pelo campo `key` delas.

| Campo                   | Descrição                                                                                                                                                          | Tipo                                  | Padrão      | Exemplo                   | Nota                                                                                                                                                                                                                                                                                                     |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------- | ----------- | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`               | Indica se o compilador deve estar ativado para a extração de dicionários.                                                                                          | `boolean` &#124; <br/> `'build-only'` | `false`     | `'build-only'`            | `'build-only'` ignora o compilador durante o desenvolvimento para acelerar as builds; executado apenas nos comandos de build.                                                                                                                                                                            |
| `saveComponents`        | Indica se os componentes devem ser salvos após serem transformados.                                                                                                | `boolean`                             | `false`     |                           | • Se `true`, o compilador reescreverá o arquivo do componente no disco. A transformação será permanente, e o compilador poderá ser removido.<br/>• Se `false`, o compilador injetará a chamada da função `useIntlayer()` no código apenas na saída da build, mantendo a base de código original intacta. |
| `extractAttributes`     | Atributos extraídos em todos os elementos, além de `title`, `description`, `placeholder`, `alt`, `aria-label` e `label`.                                           | `string[]`                            | `undefined` | `['subtitle', 'tooltip']` | • Aplica-se a componentes React, Vue e Svelte.                                                                                                                                                                                                                                                           |
| `extractComponentProps` | Extrai também as props de string dos componentes que contêm texto corrido (`<SettingsRow hint="Shown in the sidebar" />`).                                         | `boolean`                             | `false`     | `true`                    | • Apenas em elementos com inicial maiúscula, para valores de duas palavras ou mais.<br/>• As props de identificador e de estilo nunca são extraídas: `className`, `variant`, `href`, `*Id`, `data-*`, `on*`…                                                                                             |
| `cache`                 | Reutiliza a extração de um componente quando nem o código-fonte, nem a configuração do compilador, nem a declaração de conteúdo dele mudaram desde o último build. | `boolean`                             | `true`      | `false`                   | • Os resultados são armazenados em `.intlayer/cache/compiler`.<br/>• Editar um componente ou o arquivo de conteúdo dele extrai novamente apenas esse componente.                                                                                                                                         |

### Esquemas Personalizados

| Campo     | Descrizione                                                                                                                                                               | Tipo                        |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| `schemas` | Schemas Zod nomeados. Associe um a um dicionário com seu campo `schema` para validar o conteúdo de cada locale, ou liste-o em `database.tables` para torná-lo uma tabela. | `Record<string, ZodSchema>` |

O mesmo schema valida os dicionários e define os campos de uma tabela do Intlayer Database, de modo que conteúdo e registros compartilham uma única fonte de verdade. Veja [Validar dicionários com schemas](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/schema.md) e [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_database.md).

### Configuração do banco de dados

`database` transforma schemas em tabelas do [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_database.md): registros multilíngues gerenciados no Studio, lidos e gravados com `@intlayer/db`. Cada chave de `database.tables` é o nome de um schema de `schemas`. Execute `npx intlayer config push` para criar ou atualizar as tabelas.

```ts
schemas: {
  product: z.object({ name: z.string(), price: z.number() }),
},
database: {
  tables: {
    product: { indexes: [["price"]], autoFill: true, publicRead: true },
  },
},
```

| Campo           | Descrição                                                                                                  | Tipo                                  | Padrão              | Nota                                                                                        |
| --------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------- | ------------------- | ------------------------------------------------------------------------------------------- |
| `tables`        | Tabelas a criar, indexadas pelo nome do seu schema em `schemas`.                                           | `Record<string, DatabaseTableConfig>` | `undefined`         | Veja as opções de tabela abaixo.                                                            |
| `auth`          | Emissor dos tokens dos usuários finais (`{ jwt: { jwksURL, issuer, audience } }`), para as regras `owner`. | `DatabaseAuthConfig`                  | `undefined`         | Vários emissores em um array durante a troca de provedor de autenticação.                   |
| `migrationsDir` | Diretório dos arquivos de migração, relativo à raiz do projeto.                                            | `string`                              | `'./db/migrations'` |                                                                                             |
| `functions`     | Módulo que exporta as funções `query` e `mutation`, relativo à raiz do projeto.                            | `string`                              | `undefined`         | Chamadas com `functions.<name>()` de `@intlayer/db`, tanto no servidor quanto no navegador. |

Opções de tabela (`database.tables.<name>`):

| Campo        | Descrição                                                                                                    | Tipo                                                           | Padrão      |
| ------------ | ------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------- | ----------- |
| `indexes`    | Índices da tabela.                                                                                           | `(string[] &#124; { fields: string[] })[]`                     | `undefined` |
| `autoFill`   | Traduz os campos multilíngues com IA após cada gravação.                                                     | `boolean` &#124; <br/> `{ locales?, mode?, overwriteManual? }` | `false`     |
| `publicRead` | Permite que o navegador leia a tabela com o token público. A forma de objeto restringe registros e campos.   | `boolean` &#124; <br/> `{ where?, fields? }`                   | `false`     |
| `owner`      | Permite que os usuários finais leiam e gravem seus próprios registros (`{ field, allow, writableFields? }`). | `DatabaseOwnerConfig`                                          | `undefined` |
| `relations`  | Relações nomeadas que `include` pode carregar.                                                               | `Record<string, { table?, field }>`                            | `undefined` |
| `variants`   | Variantes de registro (testes A/B, campanhas, substituições por tenant).                                     | `boolean` &#124; <br/> `{ names?, objects? }`                  | `false`     |
| `tags`       | Tags que agrupam a tabela no Studio.                                                                         | `string[]`                                                     | `undefined` |

### Configuração dos feature flags

`flags` declara os [feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/feature_flags.md) do projeto, por chave. Leia-os com `useFlag` (`react-intlayer/flags`, …) ou `getFlag` (`intlayer/flags`) e alterne-os pelo Studio sem rebuild quando o Live Content está ativo. Os valores atuais ficam em `.intlayer/flag/flags.json`.

```ts
flags: {
  "new-checkout": { type: "boolean", default: false },
  "pricing-layout": { type: "string", values: ["grid", "list"] },
},
```

| Campo         | Descrição                                     | Tipo                          | Padrão                             |
| ------------- | --------------------------------------------- | ----------------------------- | ---------------------------------- |
| `type`        | Tipo do valor.                                | `'boolean'` &#124; `'string'` |                                    |
| `values`      | Valores permitidos de um flag do tipo string. | `string[]`                    | Obrigatório para `type: 'string'`  |
| `default`     | Valor servido quando nada mais define um.     | `boolean` &#124; `string`     | `false`, ou o primeiro de `values` |
| `description` | Finalidade do flag, exibida no Studio.        | `string`                      | `undefined`                        |

### Configuração dos experimentos

`experiments` decide, por visitante, qual valor de um flag é servido e qual conteúdo o acompanha: segmentação, rollouts progressivos e [testes A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/ab_testing.md). As regras são testadas em ordem; vence a primeira que se aplica.

```ts
experiments: {
  "cta-copy": {
    flag: "cta-copy",
    dictionaries: ["cta"],
    rules: [
      { kind: "target", when: { countries: ["FR"] }, value: "urgent" },
      { kind: "experiment", arms: [{ value: "default" }, { value: "urgent" }] },
    ],
  },
},
```

| Campo          | Descrição                                                                                                                                                                  | Tipo       |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| `flag`         | Chave do flag (`flags.<key>`) definido pelo experimento.                                                                                                                   | `string`   |
| `dictionaries` | Dicionários cuja variante acompanha o flag. Um flag string serve a variante com o mesmo nome do seu valor, um flag booleano a variante com o nome do flag quando é `true`. | `string[]` |
| `database`     | Tabelas do banco de dados cuja variante de registro acompanha o flag.                                                                                                      | `string[]` |
| `rules`        | Regras por visitante: `target` (um público), `rollout` (uma fatia estável dos visitantes) ou `experiment` (variantes comparadas nos analytics).                            | `Rule[]`   |
| `description`  | Finalidade do experimento.                                                                                                                                                 | `string`   |

Um público (`when`) pode corresponder a `locales`, `countries`, `urlPatterns` (`/blog/*`) e `devices`. Uma regra `experiment` recebe `arms` (`{ value, weight? }`, o primeiro é o controle) e uma `allocation` de 0 a 100.

### Plugins

| Campo     | Descrição                                                                                                  | Tipo               |
| --------- | ---------------------------------------------------------------------------------------------------------- | ------------------ |
| `plugins` | Plugins que trazem dicionários de outra fonte, ou os gravam em outro lugar, em torno do build do Intlayer. | `IntlayerPlugin[]` |

Um plugin conecta o Intlayer a um sistema externo, como uma plataforma de tradução. Para ler ou gravar os arquivos de mensagens de uma biblioteca (JSON, PO, catálogos Lingui…), use as [regras de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md): `content: { format: "next-intl" }` é tudo de que um projeto precisa. Os plugins [`syncJSON`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/plugins/sync-json.md) e [`syncPO`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/plugins/sync-po.md) continuam funcionando e mantêm o comportamento da v9.

## Perguntas Frequentes

<FAQ>

<Question title="Onde deve ficar o arquivo intlayer.config.ts?">

Na raiz do seu projeto, ao lado do `package.json`. O Intlayer também aceita `intlayer.config.js`, `intlayer.config.mjs`, `intlayer.config.cjs` e JSON, adaptando-se a qualquer sistema de módulos que seu projeto utilize.

</Question>
<Question title="Vários apps de um monorepo podem compartilhar a mesma configuração?">

Sim. Coloque as configurações comuns (locales, provedor de IA…) em um arquivo e aponte o campo `preset` de cada app para ele: `preset: "../../packages/i18n/intlayer.config.ts"`. Cada app declara apenas o que muda, e seus valores têm prioridade.

</Question>
<Question title="Quanto a i18n adiciona ao tamanho do bundle?">

Muito menos do que uma configuração baseada em namespaces, porque uma página nunca baixa um catálogo que não renderiza. O markup renderizado no servidor resolve seu conteúdo no próprio servidor, e o compilador em tempo de build substitui as chamadas `useIntlayer` pelas entradas exatas que o componente utiliza, descartando chaves e idiomas não utilizados. Os [dicionários dinâmicos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dynamic_dictionaries/index.md) dividem o restante por locale. Comparado às alternativas habituais, o Intlayer reduz o tamanho do bundle e da página em até 50%. Consulte [otimização de bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/bundle_optimization.md) e o [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/index.md).

- [dicionários dinâmicos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dynamic_dictionaries/index.md)
- [otimização de bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/index.md)

</Question>
<Question title="Posso migrar do i18next, next-intl ou react-i18next sem reescrever meus componentes?">

Sim, e existem dois caminhos. Você pode migrar o conteúdo progressivamente com o [guia de migração do i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_i18next_to_intlayer.md) ou o [guia de migração do next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_next-intl_to_intlayer.md). Ou você pode manter sua API atual integralmente: os [adaptadores de compatibilidade (compat adapters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/index.md) expõem exatamente a mesma interface de `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` e `Lingui`, porém alimentados pelos dicionários do Intlayer, permitindo que apenas os imports mudem enquanto o código dos componentes permanece idêntico.

- [guia de migração do i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_i18next_to_intlayer.md)
- [guia de migração do next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_next-intl_to_intlayer.md)
- [adaptadores de compatibilidade (compat adapters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/index.md)

</Question>
<Question title="Posso manter meus arquivos de tradução JSON existentes?">

Sim. Uma [regra de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md) os lê onde estão: `content: { format: "next-intl" }` para `/messages/{locale}.json`, e o mesmo para os catálogos de `i18next`, `react-intl`, `vue-i18n` ou `lingui` (JSON e PO). Os arquivos continuam sendo a fonte de verdade: o conteúdo extraído pelo compilador e as traduções por IA do `fill` são gravados de volta neles. Os [arquivos por locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/per_locale_file.md) também permitem dividir os arquivos `.content` por idioma.

- [regras de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md)
- [arquivos por locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/per_locale_file.md)

</Question>
<Question title="Preciso mover meu conteúdo chave por chave?">

Não. Execute `npx intlayer extract` e o Intlayer lê seus arquivos fonte, extrai as strings voltadas para o usuário e escreve um arquivo `.content` ao lado de cada um, para que você revise um diff em vez de copiar strings para um catálogo uma a uma. Consulte o [comando extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/extract.md).

- [comando extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/extract.md)

Para um fluxo de trabalho totalmente automatizado, o [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compiler.md) faz o mesmo em tempo de build em código JSX, TSX, Vue e Svelte, gerando os dicionários a cada alteração para que não haja necessidade de manter chaves manualmente. Como opera por análise estática, strings criadas exclusivamente em tempo de execução ficam fora de alcance, necessitando de algumas anotações para diferenciar texto do usuário de lógica interna da aplicação.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compiler.md)

</Question>
<Question title="Quais ferramentas de editor e agentes de IA estão disponíveis?">

Cinco ferramentas, todas opcionais:

- **[Extensão VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/vs_code_extension.md)**: navegue de uma chave `useIntlayer` diretamente para o arquivo de conteúdo que a declara, extraia conteúdo de um componente e execute build, fill, test, push e pull pela paleta de comandos ou pela aba dedicada do Intlayer.
- **[Servidor LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/lsp.md)**: a mesma inteligência em qualquer editor compatível com LSP, com ir para definição, localizar referências, pré-visualizações de valores traduzidos ao passar o mouse, autocompletar e alertas para chaves não declaradas. Também resolve chamadas de `i18next`, `react-i18next`, `next-intl` e `use-intl`, facilitando a migração.
- **[Servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/mcp_server.md)**: expõe a documentação e a CLI do Intlayer para Cursor, VS Code, Claude Desktop, Claude Code e ChatGPT, permitindo que os assistentes respondam com base na documentação atualizada e executem comandos como `intlayer fill`.
- **[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/agent_skills.md)**: habilidades focadas como `intlayer-config`, `intlayer-cli` e `intlayer-content`, além de uma por framework, ensinando ao agente suas regras de roteamento e tipos de nós.
- **[Plugin ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/eslint.md)**: a regra `no-raw-text` identifica strings hardcoded, com regras adicionais para chaves estáticas e conteúdo não utilizado.

</Question>
<Question title="Como adiciono um novo idioma à minha aplicação?">

Adicione o locale em `internationalization.locales` e depois execute `npx intlayer fill` para traduzir o conteúdo existente para ele. Os tipos gerados são atualizados imediatamente, de forma que qualquer arquivo de conteúdo que ainda não tenha o novo locale resultará em erro de tipagem em vez de recorrer silenciosamente a um fallback.

</Question>
<Question title="Como removo o prefixo de locale das minhas URLs?">

Configure `routing.mode`. O padrão `"prefix-no-default"` produz `/about` para o idioma padrão e `/pt/about` para os demais. `"prefix-all"` adiciona o prefixo a todos os idiomas. `"no-prefix"` retira o locale do caminho por completo, resolvendo-o a partir de cookies, cabeçalhos ou domínios. `"search-params"` o coloca como parâmetro de consulta (`/about?locale=pt`).

</Question>
<Question title="Posso servir cada idioma em seu próprio domínio?">

Sim. `routing.domains` mapeia cada locale para um hostname específico, por exemplo `{ pt: 'exemplo.com.br', en: 'exemplo.com' }`. O domínio identifica o idioma ativo, dispensando prefixos no caminho, e `getLocalizedUrl` gera URLs absolutas no domínio correto.

</Question>
<Question title="Como o idioma do usuário é detectado?">

Por meio de `routing.storage`, que enumera as fontes a consultar em ordem: tipicamente a URL, depois cookies, depois o cabeçalho `Accept-Language`. A preferência escolhida ativamente pelo usuário é persistida para prevalecer nas visitas subsequentes.

</Question>
<Question title="O que faz routing.enableProxy?">

Controla o proxy de roteamento de locales, o middleware responsável por resolver prefixos e redirecionamentos. Se não for definido, o proxy roda normalmente, mas servidores de desenvolvimento e preview ignoram o locale persistido como fonte de redirecionamento (evitando que você seja jogado para um idioma indesejado enquanto testa); em produção ele se comporta como `true`. Defina como `false` se preferir gerenciar o roteamento de locales manualmente.

</Question>
<Question title="Qual a diferença entre os modos de importação static, dynamic e fetch?">

`"static"`, o padrão, importa os dicionários de forma estática para que sejam incluídos no bundle e lidos de forma síncrona. `"dynamic"` os importa via Suspense, de modo que um locale só é baixado quando um componente o renderiza, o que é ideal para grandes conjuntos de conteúdo. `"fetch"` os obtém em tempo de execução a partir do Live Content e recorre a `"dynamic"` em caso de falha. Veja a [otimização do bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/bundle_optimization.md) e os [dicionários dinâmicos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dynamic_dictionaries/index.md).

- [otimização de bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/bundle_optimization.md)
- [dicionários dinâmicos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dynamic_dictionaries/index.md)

</Question>
<Question title="Onde configuro o provedor de IA e a chave de API para tradução automática?">

Tanto no arquivo de configuração quanto na linha de comando com `--provider`, `--model` e `--api-key`. A chave permanece sua: as chamadas de tradução saem da sua máquina ou do seu executor de CI direto para a API do provedor escolhido, sem intermediários. Consulte o [comando fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/fill.md).

- [comando fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/fill.md)

</Question>
<Question title="Preciso reiniciar o servidor de desenvolvimento após alterar a configuração?">

Normalmente não. O observador do Intlayer monitora o próprio `intlayer.config.ts`: ao salvar, ele recarrega a configuração e reconstrói os dicionários, detectando novos locales ou alterações de roteamento exatamente como alterações de conteúdo. No entanto, certas partes da configuração podem ser armazenadas em cache pelo sistema; se notar inconsistências, reiniciar o servidor da aplicação é uma boa solução.

</Question>

</FAQ>
