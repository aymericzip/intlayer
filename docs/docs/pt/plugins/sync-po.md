---
createdAt: 2026-05-10
updatedAt: 2026-12-26
priority: 6
title: "Plugin Sync PO: arquivos Gettext com o Intlayer"
description: Sincronize os dicionários Intlayer com arquivos Gettext PO. Mantenha seu i18n existente enquanto usa o Intlayer para gerenciar, traduzir e testar suas mensagens.
keywords:
  - Intlayer
  - Sync PO
  - Gettext
  - i18n
  - traduções
slugs:
  - doc
  - plugin
  - sync-po
youtubeVideo: https://www.youtube.com/watch?v=MpGMxniDHNg
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "Tornar o plugin obsoleto em favor das regras de conteúdo"
  - version: 8.9.4
    date: 2026-05-10
    changes: "Documentação inicial do plugin Sync PO"
author: aymericzip
---

# Sync PO (pontes i18n) - Sincronizar arquivos Gettext PO com o Intlayer

> **Obsoleto na v10, removido em uma versão futura.** Os plugins continuam sendo o jeito de conectar o Intlayer a um sistema externo, mas os arquivos de mensagens não precisam mais de um. Declare seus arquivos PO com uma [regra de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md): sem pacote extra, os mesmos arquivos. `npx intlayer config migrate` converte seus plugins.
>
> ```ts
> // v9
> plugins: [syncPO({ source: ({ locale }) => `./locales/${locale}.po` })],
>
> // v10
> content: { content: ({ locale }) => `/locales/${locale}.po` }, // format: "lingui" para um projeto Lingui
> ```
>
> `loadPO` vira uma regra com `readOnly: true`, e a opção `location` vira `name`.
>
> O plugin continua funcionando na v10 como descrito abaixo, com um aviso. Mantenha-o por enquanto se sua aplicação lê os arquivos PO por conta própria e precisa das chaves declaradas apenas em arquivos `.content`: uma regra de conteúdo não as copia.

Use o Intlayer como um complemento à sua stack de i18n existente. Este plugin mantém suas mensagens Gettext PO em sincronia com os dicionários Intlayer para que você possa:

- Manter seu fluxo de trabalho de tradução baseado em PO existente.
- Gerenciar e traduzir suas mensagens com o Intlayer (CLI, CI, provedores de IA, Intlayer Studio), sem precisar refatorar seu aplicativo.

## Quando usar este plugin

Somente quando seu aplicativo lê os arquivos PO por conta própria e precisa que as chaves declaradas nos arquivos `.content` sejam copiadas para eles. Caso contrário, uma [regra de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md) lê e grava os mesmos arquivos sem plugin.

## Instalação

```bash
pnpm add -D @intlayer/sync-po-plugin
# ou
npm i -D @intlayer/sync-po-plugin
```

## Plugins

Este pacote fornece dois plugins:

- `loadPO`: Carrega arquivos PO nos dicionários Intlayer.
  - Este plugin é usado para carregar arquivos PO de uma fonte e eles serão carregados nos dicionários Intlayer. Ele pode escanear toda a base de código e procurar por arquivos PO específicos.
    Este plugin pode ser usado:
    - se você usa uma biblioteca i18n que impõe um local específico para que seus arquivos PO sejam carregados, mas você deseja colocar sua declaração de conteúdo onde preferir em sua base de código.
    - Também pode ser usado se você desejar buscar suas mensagens de uma fonte remota (ex: Intlayer Studio, uma API, etc.) e armazenar suas mensagens em arquivos PO.

  > Por baixo dos panos, este plugin escaneará toda a base de código e procurará por arquivos PO específicos e os carregará nos dicionários Intlayer.
  > Observe que este plugin não gravará a saída e as traduções de volta nos arquivos PO.

- `syncPO`: Sincroniza arquivos PO com dicionários Intlayer.
  - Este plugin é usado para sincronizar arquivos PO com dicionários Intlayer. Ele pode escanear o local fornecido e carregar o PO que corresponde ao padrão para arquivos PO específicos. Este plugin é útil se você deseja obter os benefícios do Intlayer enquanto usa outra biblioteca i18n.

## Usando ambos os plugins

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadPO, syncPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  // Mantenha seus arquivos PO atuais em sincronia com os dicionários Intlayer
  plugins: [
    /**
     * Carregará todos os arquivos PO no src que correspondem ao padrão {key}.i18n.po
     */
    loadPO({
      source: ({ key }) => `./src/**/${key}.i18n.po`,
      locale: Locales.ENGLISH,
      priority: 1, // Garante que esses arquivos PO tenham precedência sobre os arquivos em `./locales/en/${key}.po`
    }),
    /**
     * Carregará e gravará a saída e as traduções de volta nos arquivos PO no diretório locales
     */
    syncPO({
      source: ({ key, locale }) => `./locales/${locale}/${key}.po`,
      priority: 0,
    }),
  ],
};

export default config;
```

## Plugin `syncPO`

### Início rápido

Adicione o plugin ao seu `intlayer.config.ts` e aponte-o para sua estrutura PO existente.

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  // Mantenha seus arquivos PO atuais em sincronia com os dicionários Intlayer
  plugins: [
    syncPO({
      // Layout por idioma, por namespace
      source: ({ key, locale }) => `./locales/${locale}/${key}.po`,
    }),
  ],
};

export default config;
```

Alternativa: arquivo único por idioma:

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  plugins: [
    syncPO({
      source: ({ locale }) => `./locales/${locale}.po`,
    }),
  ],
};

export default config;
```

#### Como funciona

- Leitura: o plugin descobre arquivos PO a partir do seu construtor `source` e os carrega como dicionários Intlayer.
- Gravação: após compilações e preenchimentos, ele grava o PO localizado de volta nos mesmos caminhos (com cabeçalhos Gettext apropriados).
- Preenchimento automático: Executar `intlayer fill` atualiza apenas as traduções ausentes em seus arquivos PO por padrão.

API:

```ts
syncPO({
  source: ({ key, locale }) => string, // obrigatório
  location?: string, // 'local' | 'hybrid' | 'remote' (padrão: `dictionary.location` da configuração), ou um nome livre para a fonte
  priority?: number, // prioridade opcional para resolução de conflitos, padrão: 0
});
```

### Múltiplas fontes PO e prioridade

Você pode adicionar vários plugins `syncPO` para sincronizar diferentes fontes PO. Isso é útil quando você tem várias fontes de tradução ou estruturas PO diferentes em seu projeto.

#### Sistema de prioridade

Quando vários plugins visam a mesma chave de dicionário, o parâmetro `priority` determina qual plugin tem precedência:

- Números de prioridade mais altos vencem os mais baixos
- A prioridade padrão dos arquivos `.content` é `0`
- A prioridade padrão dos plugins é `0`
- Plugins com a mesma prioridade são processados na ordem em que aparecem na configuração

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },

  plugins: [
    // Fonte PO primária (maior prioridade)
    syncPO({
      source: ({ key, locale }) => `./locales/${locale}/${key}.po`,
      location: "main-translations",
      priority: 10,
    }),

    // Fonte PO de fallback (prioridade mais baixa)
    syncPO({
      source: ({ locale }) => `./fallback-locales/${locale}.po`,
      location: "fallback-translations",
      priority: 5,
    }),

    // Fonte PO legada (prioridade mínima)
    syncPO({
      source: ({ locale }) => `/my/other/app/legacy/${locale}/messages.po`,
      location: "legacy-translations",
      priority: 1,
    }),
  ],
};

export default config;
```

## Plugin Load PO

### Início rápido

Adicione o plugin ao seu `intlayer.config.ts` para ingerir arquivos PO existentes como dicionários Intlayer. Este plugin é apenas para leitura (sem gravações no disco):

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  plugins: [
    // Ingerir mensagens PO localizadas em qualquer lugar em sua árvore de fontes
    loadPO({
      source: ({ key }) => `./src/**/${key}.i18n.po`,
      // Carregar um único idioma por instância de plugin (o padrão é o defaultLocale da configuração)
      locale: Locales.ENGLISH,
      priority: 0,
    }),
  ],
};

export default config;
```

Alternativa: layout por idioma, ainda apenas leitura (apenas o idioma selecionado é carregado):

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  plugins: [
    loadPO({
      // Apenas arquivos para Locales.FRENCH serão carregados a partir deste padrão
      source: ({ key, locale }) => `./locales/${locale}/${key}.po`,
      locale: Locales.FRENCH,
    }),
  ],
};

export default config;
```

### Como funciona

- Descoberta: constrói um glob a partir do seu construtor `source` e coleta arquivos PO correspondentes.
- Ingestão: carrega cada arquivo PO como um dicionário Intlayer com o `locale` fornecido.
- Apenas leitura: não grava nem formata arquivos de saída; use `syncPO` se precisar de sincronização de ida e volta.
- Preenchimento automático: nenhum. Os arquivos são somente leitura, então `intlayer fill` reporta um erro para eles. Use `syncPO` para preenchê-los.

### API

```ts
loadPO({
  // Construir caminhos para seus POs. `locale` é opcional se sua estrutura não tiver segmento de idioma
  source: ({ key, locale }) => string,

  // Idioma de destino para os dicionários carregados por esta instância de plugin
  // O padrão é configuration.internationalization.defaultLocale
  locale?: Locale,

  // Rótulo opcional para identificar a fonte
  location?: string, // 'local' | 'hybrid' | 'remote' (padrão: `dictionary.location` da configuração), ou um nome livre para a fonte

  // Prioridade usada para resolução de conflitos com outras fontes
  priority?: number, // padrão: 0
});
```

### Comportamento e convenções

- Se sua máscara `source` incluir um marcador de posição de idioma, apenas arquivos para o `locale` selecionado serão ingeridos.
- Se não houver um segmento `{key}` em sua máscara, a chave do dicionário será "index".
- As chaves são derivadas dos caminhos dos arquivos substituindo o marcador de posição `{key}` em seu construtor `source`.
- O plugin usa apenas arquivos descobertos e não fabrica idiomas ou chaves ausentes.
- O plugin não define nenhum caminho `fill`: `intlayer fill` não escreve nesses arquivos.

## Resolução de conflitos

Quando a mesma chave de tradução existe em várias fontes PO:

1. O plugin com a maior prioridade determina o valor final
2. Fontes de menor prioridade são usadas como fallback para chaves ausentes
3. Isso permite que você mantenha traduções legadas enquanto migra gradualmente para novas estruturas

## CLI

Os arquivos PO sincronizados serão considerados como outros arquivos `.content`. Isso significa que todos os comandos do intlayer estarão disponíveis para os arquivos PO sincronizados. Incluindo:

- `intlayer content test` para testar se há traduções ausentes
- `intlayer content list` para listar os arquivos PO sincronizados
- `intlayer fill` para preencher as traduções ausentes
- `intlayer push` para enviar os arquivos PO sincronizados
- `intlayer pull` para baixar os arquivos PO sincronizados

Consulte o [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md) para mais detalhes.

- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md)

## Limitações (atuais)

- Sem suporte para inserções ou plurais/ICU ao visar bibliotecas de terceiros.
- O editor visual ainda não está disponível para tempos de execução que não sejam Intlayer.
- Sincronização PO apenas; formatos de catálogo não-PO não são suportados.

## Por que isso importa

- Seu app mantém a biblioteca de i18n atual: nenhum componente para reescrever.
- As mensagens que faltam nos seus arquivos PO são traduzidas com a CLI do Intlayer, na CI ou com o seu próprio provedor de IA.
- Você pode declarar conteúdo novo em arquivos `.content` ao lado dos seus arquivos PO e migrar para o Intlayer aos poucos.

## Perguntas Frequentes

<FAQ>

<Question title="O Intlayer suporta formas plurais e msgctxt em arquivos PO?">

Mensagens com `msgctxt` são suportadas: o contexto faz parte da chave do dicionário, então o mesmo `msgid` pode ter traduções diferentes. Mensagens plurais (`msgid_plural`) ainda não são mapeadas para dicionários. Elas permanecem no seu arquivo PO com suas próprias formas `msgstr[n]` quando o Intlayer o grava de volta, então continue traduzindo-as com suas ferramentas Gettext.

</Question>

<Question title="O que acontece com entradas fuzzy em um arquivo PO sincronizado com o Intlayer?">

O Intlayer trata um `msgstr` fuzzy ou vazio como não traduzido, como o Gettext faz. No locale padrão, a entrada é lida como o seu `msgid`. Em outros locales, ela fica fora do dicionário, para que o `intlayer fill` possa traduzi-la quando o arquivo é sincronizado com `syncPO`. Uma nova tradução substitui o `msgstr` e remove a flag `fuzzy`.

</Question>

</FAQ>
